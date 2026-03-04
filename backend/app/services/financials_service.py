from datetime import date
from math import isfinite
from typing import Any

import pandas as pd

from app.schemas.financials import (
    FinancialsResponse,
    GrowthMetrics,
    OverviewMetrics,
    ProfitabilityMetrics,
    ValuationMetrics,
)
from app.schemas.search import SearchResult
from app.services import yfinance_client
from app.utils.financial_metrics import compute_forward_ps, compute_margin, compute_yoy_growth


def search_stocks(query: str, max_results: int = 10) -> list[SearchResult]:
    quotes = yfinance_client.search_equities(query=query, max_results=max_results)
    return [_normalize_search_result(quote) for quote in quotes]


def get_financials(symbol: str) -> FinancialsResponse:
    normalized_symbol = symbol.upper().strip()
    info = yfinance_client.get_ticker_info(normalized_symbol)
    fast_info = yfinance_client.get_ticker_fast_info(normalized_symbol)
    income_stmt = _safe_dataframe(yfinance_client.get_income_stmt(normalized_symbol))
    ttm_income_stmt = _safe_dataframe(yfinance_client.get_ttm_income_stmt(normalized_symbol))
    earnings_estimate = _safe_dataframe(yfinance_client.get_earnings_estimate(normalized_symbol))
    revenue_estimate = _safe_dataframe(yfinance_client.get_revenue_estimate(normalized_symbol))

    company_name = _first_text(info.get("longName"), info.get("shortName"))
    sector = _clean_text(info.get("sector"))
    industry = _clean_text(info.get("industry"))

    stock_price = _first_number(info.get("currentPrice"), fast_info.get("lastPrice"))
    market_cap = _first_number(info.get("marketCap"), fast_info.get("marketCap"))
    shares_outstanding = _first_number(info.get("sharesOutstanding"), fast_info.get("shares"))

    total_revenue_current, total_revenue_prior = _latest_two_statement_values(income_stmt, "Total Revenue")
    diluted_eps_current, diluted_eps_prior = _latest_two_statement_values(income_stmt, "Diluted EPS")
    gross_profit_current = _latest_statement_value(income_stmt, "Gross Profit")
    net_income_current = _latest_statement_value(income_stmt, "Net Income")
    next_year_revenue_estimate = _estimate_value(revenue_estimate, "+1y", "avg")

    payload = FinancialsResponse(
        symbol=normalized_symbol,
        companyName=company_name or normalized_symbol,
        sector=sector,
        industry=industry,
        overview=OverviewMetrics(
            stockPrice=stock_price,
            marketCap=market_cap,
            sharesOutstanding=shares_outstanding,
        ),
        valuation=ValuationMetrics(
            ttmPe=_clean_number(info.get("trailingPE")),
            forwardPe=_clean_number(info.get("forwardPE")),
            ttmPs=_clean_number(info.get("priceToSalesTrailing12Months")),
            forwardPs=compute_forward_ps(market_cap, next_year_revenue_estimate),
        ),
        growth=GrowthMetrics(
            ttmEpsGrowth=compute_yoy_growth(diluted_eps_current, diluted_eps_prior),
            currentYearExpectedEpsGrowth=_estimate_value(earnings_estimate, "0y", "growth"),
            nextYearEpsGrowth=_estimate_value(earnings_estimate, "+1y", "growth"),
            ttmRevenueGrowth=compute_yoy_growth(total_revenue_current, total_revenue_prior),
            currentYearExpectedRevenueGrowth=_estimate_value(revenue_estimate, "0y", "growth"),
            nextYearRevenueGrowth=_estimate_value(revenue_estimate, "+1y", "growth"),
        ),
        profitability=ProfitabilityMetrics(
            grossMargin=_first_number(
                compute_margin(gross_profit_current, total_revenue_current),
                _clean_number(info.get("grossMargins")),
            ),
            netMargin=_first_number(
                compute_margin(net_income_current, total_revenue_current),
                _clean_number(info.get("profitMargins")),
            ),
        ),
        asOf=date.today(),
    )

    if not _has_financial_payload(payload, ttm_income_stmt):
        raise LookupError(f"No financial data found for symbol '{normalized_symbol}'.")

    return payload


def _normalize_search_result(quote: dict[str, Any]) -> SearchResult:
    return SearchResult(
        symbol=str(quote.get("symbol") or "").upper(),
        name=_first_text(quote.get("longname"), quote.get("shortname")) or "Unknown Company",
        exchange=_first_text(quote.get("exchDisp"), quote.get("exchange")),
        sector=_first_text(quote.get("sectorDisp"), quote.get("sector")),
        industry=_first_text(quote.get("industryDisp"), quote.get("industry")),
    )


def _safe_dataframe(frame: Any) -> pd.DataFrame:
    if isinstance(frame, pd.DataFrame):
        return frame

    return pd.DataFrame()


def _latest_two_statement_values(frame: pd.DataFrame, row_name: str) -> tuple[float | None, float | None]:
    values = _statement_series_values(frame, row_name)
    current = values[0] if len(values) > 0 else None
    prior = values[1] if len(values) > 1 else None
    return current, prior


def _latest_statement_value(frame: pd.DataFrame, row_name: str) -> float | None:
    values = _statement_series_values(frame, row_name)
    return values[0] if values else None


def _statement_series_values(frame: pd.DataFrame, row_name: str) -> list[float]:
    if frame.empty or row_name not in frame.index:
        return []

    series = frame.loc[row_name]
    if isinstance(series, pd.DataFrame):
        series = series.iloc[0]

    if not isinstance(series, pd.Series):
        return []

    dated_values: list[tuple[pd.Timestamp, float]] = []
    for column, value in series.items():
        cleaned_value = _clean_number(value)
        if cleaned_value is None:
            continue

        timestamp = pd.to_datetime(column, errors="coerce")
        if pd.isna(timestamp):
            continue

        dated_values.append((timestamp, cleaned_value))

    dated_values.sort(key=lambda item: item[0], reverse=True)
    return [value for _, value in dated_values]


def _estimate_value(frame: pd.DataFrame, period: str, field: str) -> float | None:
    if frame.empty:
        return None

    matching_rows = frame[frame.index == period]
    if matching_rows.empty:
        return None

    if field not in matching_rows.columns:
        return None

    return _clean_number(matching_rows.iloc[0][field])


def _first_number(*values: Any) -> float | None:
    for value in values:
        cleaned_value = _clean_number(value)
        if cleaned_value is not None:
            return cleaned_value

    return None


def _clean_number(value: Any) -> float | None:
    if value is None or isinstance(value, bool):
        return None

    try:
        numeric_value = float(value)
    except (TypeError, ValueError):
        return None

    if not isfinite(numeric_value):
        return None

    return numeric_value


def _first_text(*values: Any) -> str | None:
    for value in values:
        cleaned_value = _clean_text(value)
        if cleaned_value:
            return cleaned_value

    return None


def _clean_text(value: Any) -> str | None:
    if value is None:
        return None

    text = str(value).strip()
    return text or None


def _has_financial_payload(payload: FinancialsResponse, ttm_income_stmt: pd.DataFrame) -> bool:
    if payload.companyName != payload.symbol:
        return True

    if any(
        value is not None
        for value in (
            payload.overview.stockPrice,
            payload.overview.marketCap,
            payload.valuation.ttmPe,
            payload.valuation.forwardPe,
            payload.growth.currentYearExpectedEpsGrowth,
            payload.growth.currentYearExpectedRevenueGrowth,
        )
    ):
        return True

    return not ttm_income_stmt.empty