from collections.abc import Mapping
from typing import Any

import pandas as pd
import yfinance as yf


def search_equities(query: str, max_results: int = 10) -> list[dict[str, Any]]:
    search = yf.Search(query, max_results=max_results)
    quotes = getattr(search, "quotes", []) or []
    return [quote for quote in quotes if _is_equity_quote(quote)]


def get_ticker_info(symbol: str) -> dict[str, Any]:
    ticker = yf.Ticker(symbol)
    info = ticker.info or {}
    return dict(info)


def get_ticker_fast_info(symbol: str) -> dict[str, Any]:
    ticker = yf.Ticker(symbol)
    fast_info = ticker.fast_info

    if isinstance(fast_info, Mapping):
        return dict(fast_info)

    try:
        return dict(fast_info.items())
    except Exception:
        return {}


def get_income_stmt(symbol: str) -> pd.DataFrame:
    return yf.Ticker(symbol).income_stmt


def get_ttm_income_stmt(symbol: str) -> pd.DataFrame:
    return yf.Ticker(symbol).ttm_income_stmt


def get_earnings_estimate(symbol: str) -> pd.DataFrame:
    return yf.Ticker(symbol).earnings_estimate


def get_revenue_estimate(symbol: str) -> pd.DataFrame:
    return yf.Ticker(symbol).revenue_estimate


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
