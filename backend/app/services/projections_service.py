from typing import Any

import pandas as pd

from app.schemas.projections import ProjectionsBaselineResponse
from app.services import yfinance_client


def get_projections_baseline(symbol: str) -> ProjectionsBaselineResponse:
    normalized_symbol = symbol.upper().strip()
    info = yfinance_client.get_ticker_info(normalized_symbol)
    fast_info = yfinance_client.get_ticker_fast_info(normalized_symbol)
    ttm_income_stmt = _safe_dataframe(yfinance_client.get_ttm_income_stmt(normalized_symbol))

    company_name = _first_text(info.get("longName"), info.get("shortName")) or normalized_symbol
    current_revenue, current_revenue_label = _latest_statement_value(ttm_income_stmt, "Total Revenue")
    current_net_income, current_net_income_label = _latest_statement_value(ttm_income_stmt, "Net Income")
    current_eps, current_eps_label = _first_number_with_label(
        _clean_number(info.get("trailingEps")),
        _latest_statement_value(ttm_income_stmt, "Diluted EPS")[0],
        preferred_label=_latest_statement_value(ttm_income_stmt, "Diluted EPS")[1],
    )

    baseline = ProjectionsBaselineResponse(
        symbol=normalized_symbol,
        company_name=company_name,
        current_stock_price=_first_number(info.get("currentPrice"), fast_info.get("lastPrice")),
        market_cap=_first_number(info.get("marketCap"), fast_info.get("marketCap")),
        shares_outstanding=_first_number(info.get("sharesOutstanding"), fast_info.get("shares")),
        current_revenue=current_revenue,
        current_net_income=current_net_income,
        current_eps=current_eps,
        current_year_label=_resolve_year_label(current_revenue_label, current_net_income_label, current_eps_label),
    )

    if not _has_projection_payload(baseline):
        raise LookupError(f"No projections baseline found for symbol '{normalized_symbol}'.")

    return baseline


def _safe_dataframe(frame: Any) -> pd.DataFrame:
    if isinstance(frame, pd.DataFrame):
        return frame

    return pd.DataFrame()


def _latest_statement_value(frame: pd.DataFrame, row_name: str) -> tuple[float | None, str | None]:
    if frame.empty or row_name not in frame.index:
        return None, None

    series = frame.loc[row_name]
    if isinstance(series, pd.DataFrame):
        series = series.iloc[0]

    if not isinstance(series, pd.Series):
        return None, None

    dated_values: list[tuple[pd.Timestamp, float, str]] = []
    for column, value in series.items():
        cleaned_value = _clean_number(value)
        if cleaned_value is None:
            continue

        timestamp = pd.to_datetime(column, errors="coerce")
        if pd.isna(timestamp):
            continue

        dated_values.append((timestamp, cleaned_value, str(column)))

    if not dated_values:
        return None, None

    dated_values.sort(key=lambda item: item[0], reverse=True)
    _, latest_value, latest_label = dated_values[0]
    return latest_value, latest_label


def _clean_number(value: Any) -> float | None:
    if value is None or isinstance(value, bool):
        return None

    try:
        numeric_value = float(value)
    except (TypeError, ValueError):
        return None

    if pd.isna(numeric_value):
        return None

    return numeric_value


def _first_number(*values: Any) -> float | None:
    for value in values:
        cleaned_value = _clean_number(value)
        if cleaned_value is not None:
            return cleaned_value

    return None


def _first_number_with_label(
    primary_value: float | None,
    fallback_value: float | None,
    preferred_label: str | None = None,
) -> tuple[float | None, str | None]:
    if primary_value is not None:
        return primary_value, preferred_label

    return fallback_value, preferred_label


def _first_text(*values: Any) -> str | None:
    for value in values:
        if value is None:
            continue

        text = str(value).strip()
        if text:
            return text

    return None


def _resolve_year_label(*labels: str | None) -> str | None:
    for label in labels:
        if not label:
            continue

        parsed_timestamp = pd.to_datetime(label, errors="coerce")
        if pd.isna(parsed_timestamp):
            continue

        return str(parsed_timestamp.year)

    return None


def _has_projection_payload(payload: ProjectionsBaselineResponse) -> bool:
    return any(
        value is not None
        for value in (
            payload.current_stock_price,
            payload.market_cap,
            payload.shares_outstanding,
            payload.current_revenue,
            payload.current_net_income,
            payload.current_eps,
        )
    )
