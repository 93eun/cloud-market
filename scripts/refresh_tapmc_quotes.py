#!/usr/bin/env python3
"""Fetch finalized trades from TAPMC market 2. No login or packages needed."""
import argparse
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, date, timedelta
from html.parser import HTMLParser
from http.cookiejar import CookieJar
import json
from pathlib import Path
import re
from urllib.parse import urlencode
from urllib.request import build_opener, HTTPCookieProcessor, Request
from zoneinfo import ZoneInfo

SOURCE = "https://www.tapmc.com.tw/Pages/Trans/Price1"
ORIGIN = "https://www.tapmc.com.tw"
P = "ctl00$ContentPlaceHolder1$"
OUT = "ContentPlaceHolder1_"
CATEGORIES = {"V": "蔬菜", "F": "水果"}
HEADERS = {"Referer": SOURCE, "Origin": ORIGIN, "User-Agent": "Mozilla/5.0 (Cloud Market; public daily summary)"}

class Page(HTMLParser):
    def __init__(self, html):
        super().__init__(convert_charrefs=True)
        self.fields, self.labels, self.rows = {}, {}, []
        self.label, self.cell, self.row = None, None, None
        self.in_body = False
        self.feed(html)

    def handle_starttag(self, tag, attributes):
        d = dict(attributes)
        if tag == "input" and d.get("type") == "hidden" and d.get("name", "").startswith("__"):
            self.fields[d["name"]] = d.get("value", "")
        if tag == "span" and d.get("id", "").startswith(OUT + "LB_Q"):
            self.label = d["id"][len(OUT):]
            self.labels[self.label] = ""
        if tag == "tbody":
            self.in_body = True
        if self.in_body and tag == "tr":
            self.row = []
        if tag == "td" and self.row is not None:
            self.cell = []

    def handle_data(self, text):
        if self.label is not None:
            self.labels[self.label] += text.strip()
        if self.cell is not None:
            self.cell.append(text)

    def handle_endtag(self, tag):
        if tag == "span":
            self.label = None
        if tag == "td" and self.cell is not None:
            self.row.append("".join(self.cell).strip())
            self.cell = None
        if tag == "tr" and self.row is not None:
            self.rows.append(self.row)
            self.row = None
        if tag == "tbody":
            self.in_body = False

def roc(day):
    return f"{day.year-1911:03d}/{day.month:02d}/{day.day:02d}"

def records(page, day, group):
    if not page.rows:
        return []
    expected = {"LB_QDate2": roc(day), "LB_QCate2": "2.全場交易行情",
                "LB_QFVCode2": CATEGORIES[group], "LB_QMarket2": "第二市場"}
    if any(page.labels.get(k) != v for k, v in expected.items()):
        raise ValueError(f"Unexpected market, category, or date: {page.labels}")
    items = {}
    for row in page.rows:
        if len(row) != 8:
            continue
        code, product, variety, price, quantity = row[:5]
        label = product + ("-" + variety if variety and variety != product else "")
        if not re.fullmatch(r"[A-Z0-9]{2,6}", code) or not product:
            continue
        if re.search("進口|外國|國外", label) or product == "其他":
            continue
        # Exclude mushrooms and processed produce, matching the website's original coverage.
        if group == "V" and not code.startswith(("F", "L", "S")):
            continue
        try:
            price, quantity = float(price.replace(",", "")), float(quantity.replace(",", ""))
        except ValueError:
            continue
        if not (0 < price < 100000 and 0 < quantity < 10000000):
            continue
        unit = "盒" if re.search("草莓|枇杷|石蓮花|盒裝|[（(]盒[）)]", label) else "公斤"
        item = {"code": code, "name": label, "baseName": product, "category": CATEGORIES[group],
                "price": price, "unit": unit, "quantity": quantity, "originCategory": "domestic"}
        if code in items and (items[code]["price"], items[code]["quantity"]) != (price, quantity):
            raise ValueError(f"Inconsistent duplicated code: {code}")
        items.setdefault(code, item)
    return list(items.values())

def request(day, group):
    opener = build_opener(HTTPCookieProcessor(CookieJar()))
    with opener.open(Request(SOURCE, headers=HEADERS), timeout=20) as response:
        page = Page(response.read().decode("utf-8"))
    if "__VIEWSTATE" not in page.fields:
        raise ValueError("TAPMC query form is unavailable")
    params = {**page.fields, "__EVENTTARGET": P + "btnQuery", "__EVENTARGUMENT": "",
              P + "txtDate": roc(day), P + "DDL_Category": "2", P + "DDL_FV_Code": group,
              P + "DDL_Market": "2"}
    with opener.open(Request(SOURCE, data=urlencode(params).encode(), headers=HEADERS), timeout=25) as response:
        page = Page(response.read().decode("utf-8"))
    return records(page, day, group)

def get_snapshot(today, days):
    with ThreadPoolExecutor(max_workers=2) as pool:
        for delta in range(days):
            day = today - timedelta(days=delta)
            futures = [pool.submit(request, day, group) for group in CATEGORIES]
            vegetable, fruit = (f.result() for f in futures)
            if all(sum(r["unit"] == "公斤" for r in rows) >= 3 for rows in (vegetable, fruit)):
                return {"source": SOURCE, "market": "北農第二市場", "tradeDate": day.isoformat(),
                        "records": vegetable + fruit}
    raise ValueError("No usable finalized vegetable and fruit data in the lookback period")

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--as-of", type=date.fromisoformat, default=datetime.now(ZoneInfo("Asia/Taipei")).date())
    parser.add_argument("--days", type=int, default=7, choices=range(1, 15))
    parser.add_argument("--output", type=Path, default=Path("tapmc-quotes.json"))
    args = parser.parse_args()
    snapshot = get_snapshot(args.as_of, args.days)
    raw = json.dumps(snapshot, ensure_ascii=False, separators=(",", ":")) + "\n"
    if args.output.exists():
        previous = json.loads(args.output.read_text(encoding="utf-8"))
        if previous["tradeDate"] > snapshot["tradeDate"]:
            raise ValueError("Refusing to replace a newer published snapshot")
        if previous == snapshot:
            print(f"Unchanged: {snapshot['tradeDate']}")
            return
    temporary = args.output.with_suffix(".tmp")
    temporary.write_text(raw, encoding="utf-8")
    temporary.replace(args.output)
    print(f"{snapshot['tradeDate']}: {len(snapshot['records'])} domestic records")

if __name__ == "__main__":
    main()
