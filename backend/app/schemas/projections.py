from pydantic import BaseModel


class ProjectionsBaselineResponse(BaseModel):
    symbol: str
    company_name: str
    current_stock_price: float | None = None
    market_cap: float | None = None
    shares_outstanding: float | None = None
    current_revenue: float | None = None
    current_net_income: float | None = None
    current_eps: float | None = None
    current_year_label: str | None = None
