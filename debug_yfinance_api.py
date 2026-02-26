from typing import Any
import math
from datetime import date, datetime

import pandas as pd
import yfinance as yf
from fastapi import FastAPI, Query, HTTPException

app = FastAPI(title="yfinance debug api")


def clean_value(value: Any) -> Any:
    if value is None:
        return None

    if isinstance(value, (str, int, bool)):
        return value

    if isinstance(value, float):
        if math.isnan(value) or math.isinf(value):
            return None
        return value

    if isinstance(value, (datetime, date, pd.Timestamp)):
        return value.isoformat()

    if isinstance(value, dict):
        return {str(k): clean_value(v) for k, v in value.items()}

    if isinstance(value, (list, tuple, set)):
        return [clean_value(v) for v in value]

    # numpy / pandas scalar null handling
    try:
        if pd.isna(value):
            return None
    except Exception:
        pass

    # numpy arrays or other objects with tolist()
    if hasattr(value, "tolist"):
        try:
            return clean_value(value.tolist())
        except Exception:
            pass

    return value


def df_to_records(df: pd.DataFrame) -> list[dict]:
    if df is None or df.empty:
        return []

    out = df.reset_index().copy()

    records = out.to_dict(orient="records")
    return [
        {str(k): clean_value(v) for k, v in row.items()}
        for row in records
    ]


def series_or_dict_to_json(obj: Any) -> Any:
    if obj is None:
        return None

    if isinstance(obj, pd.DataFrame):
        return df_to_records(obj)

    if isinstance(obj, pd.Series):
        return {str(k): clean_value(v) for k, v in obj.to_dict().items()}

    if isinstance(obj, dict):
        return {str(k): clean_value(v) for k, v in obj.items()}

    try:
        data = dict(obj)
        return {str(k): clean_value(v) for k, v in data.items()}
    except Exception:
        return clean_value(obj)


@app.get("/debug/search")
def search(q: str = Query(..., min_length=1), max_results: int = 10):
    s = yf.Search(q, max_results=max_results)
    return {
        "query": q,
        "quotes": s.quotes,
        "news": s.news,
    }


@app.get("/debug/ticker/{symbol}/info")
def ticker_info(symbol: str):
    try:
        t = yf.Ticker(symbol)
        return {
        "symbol": symbol.upper(),
        "data": series_or_dict_to_json(t.info),
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/debug/ticker/{symbol}/fast-info")
def ticker_fast_info(symbol: str):
    t = yf.Ticker(symbol)
    return {
        "symbol": symbol.upper(),
        "data": series_or_dict_to_json(t.fast_info),
    }


@app.get("/debug/ticker/{symbol}/income-stmt")
def income_stmt(symbol: str):
    t = yf.Ticker(symbol)
    return {
        "symbol": symbol.upper(),
        "data": df_to_records(t.income_stmt),
    }


@app.get("/debug/ticker/{symbol}/quarterly-income-stmt")
def quarterly_income_stmt(symbol: str):
    t = yf.Ticker(symbol)
    return {
        "symbol": symbol.upper(),
        "data": df_to_records(t.quarterly_income_stmt),
    }


@app.get("/debug/ticker/{symbol}/ttm-income-stmt")
def ttm_income_stmt(symbol: str):
    t = yf.Ticker(symbol)
    return {
        "symbol": symbol.upper(),
        "data": df_to_records(t.ttm_income_stmt),
    }


@app.get("/debug/ticker/{symbol}/earnings-estimate")
def earnings_estimate(symbol: str):
    t = yf.Ticker(symbol)
    return {
        "symbol": symbol.upper(),
        "data": df_to_records(t.earnings_estimate),
    }


@app.get("/debug/ticker/{symbol}/revenue-estimate")
def revenue_estimate(symbol: str):
    t = yf.Ticker(symbol)
    return {
        "symbol": symbol.upper(),
        "data": df_to_records(t.revenue_estimate),
    }


@app.get("/debug/ticker/{symbol}/eps-trend")
def eps_trend(symbol: str):
    t = yf.Ticker(symbol)
    return {
        "symbol": symbol.upper(),
        "data": df_to_records(t.eps_trend),
    }


@app.get("/debug/ticker/{symbol}/growth-estimates")
def growth_estimates(symbol: str):
    t = yf.Ticker(symbol)
    return {
        "symbol": symbol.upper(),
        "data": df_to_records(t.growth_estimates),
    }


@app.get("/debug/ticker/{symbol}/calendar")
def calendar(symbol: str):
    t = yf.Ticker(symbol)
    return {
        "symbol": symbol.upper(),
        "data": series_or_dict_to_json(t.calendar),
    }


@app.get("/debug/ticker/{symbol}/earnings-dates")
def earnings_dates(symbol: str, limit: int = 8):
    try:
        t = yf.Ticker(symbol)
        df = t.get_earnings_dates(limit=limit)
        return {
            "symbol": symbol.upper(),
            "data": df_to_records(df),
        }
    except Exception as e:
            raise HTTPException(status_code=500, detail=str(e))