from app.schemas.search import SearchResult
from app.services import yfinance_client


def search_stocks(query: str, max_results: int = 10) -> list[SearchResult]:
    quotes = yfinance_client.search_equities(query=query, max_results=max_results)
    return [quote for quote in quotes]


