from pydantic import BaseModel


class SearchResult(BaseModel):
    symbol: str
    name: str
    exchange: str | None = None
    sector: str | None = None
    industry: str | None = None


SEARCH_RESULT_EXAMPLE = SearchResult(
    symbol="NVDA",
    name="NVIDIA Corporation",
    exchange="NASDAQ",
    sector="Technology",
    industry="Semiconductors",
)