from typing import Any

import yfinance as yf


def search_equities(query: str, max_results: int = 10) -> list[dict[str, Any]]:
    search = yf.Search(query, max_results=max_results)
    quotes = getattr(search, "quotes", []) or []
    return [quote for quote in quotes if _is_equity_quote(quote)]

def _is_equity_quote(quote: dict[str, Any]) -> bool:
    quote_type = str(quote.get("quoteType") or "").upper()
    symbol = str(quote.get("symbol") or "").strip()
    name = str(quote.get("longname") or quote.get("shortname") or "").strip()
    is_yahoo_finance = quote.get("isYahooFinance")

    if quote_type != "EQUITY":
        return False

    if not symbol or not name:
        return False

    if is_yahoo_finance is False:
        return False

    return True
