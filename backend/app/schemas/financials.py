from datetime import date

from pydantic import BaseModel


class OverviewMetrics(BaseModel):
    stockPrice: float | None = None
    marketCap: float | None = None
    sharesOutstanding: float | None = None


class ValuationMetrics(BaseModel):
    ttmPe: float | None = None
    forwardPe: float | None = None
    ttmPs: float | None = None
    forwardPs: float | None = None


class GrowthMetrics(BaseModel):
    ttmEpsGrowth: float | None = None
    currentYearExpectedEpsGrowth: float | None = None
    nextYearEpsGrowth: float | None = None
    ttmRevenueGrowth: float | None = None
    currentYearExpectedRevenueGrowth: float | None = None
    nextYearRevenueGrowth: float | None = None


class ProfitabilityMetrics(BaseModel):
    grossMargin: float | None = None
    netMargin: float | None = None


class FinancialsResponse(BaseModel):
    symbol: str
    companyName: str
    sector: str | None = None
    industry: str | None = None
    overview: OverviewMetrics
    valuation: ValuationMetrics
    growth: GrowthMetrics
    profitability: ProfitabilityMetrics
    asOf: date


FINANCIALS_RESPONSE_EXAMPLE = FinancialsResponse(
    symbol="NVDA",
    companyName="NVIDIA Corporation",
    sector="Technology",
    industry="Semiconductors",
    overview=OverviewMetrics(
        stockPrice=177.39,
        marketCap=4311464017920,
        sharesOutstanding=24300000000,
    ),
    valuation=ValuationMetrics(
        ttmPe=36.20204,
        forwardPe=15.957576,
        ttmPs=19.966211,
        forwardPs=8.98,
    ),
    growth=GrowthMetrics(
        ttmEpsGrowth=0.6667,
        currentYearExpectedEpsGrowth=0.7389,
        nextYearEpsGrowth=0.3402,
        ttmRevenueGrowth=0.6551,
        currentYearExpectedRevenueGrowth=0.7108,
        nextYearRevenueGrowth=0.2993,
    ),
    profitability=ProfitabilityMetrics(
        grossMargin=0.7107,
        netMargin=0.5560,
    ),
    asOf=date(2026, 4, 5),
)
