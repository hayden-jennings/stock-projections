from fastapi import APIRouter, Query

from app.schemas.search import SEARCH_RESULT_EXAMPLE, SearchResult

router = APIRouter(prefix="/api", tags=["search"])


@router.get("/search", response_model=list[SearchResult])
def search_stocks(q: str = Query(..., min_length=1)) -> list[SearchResult]:
    normalized_query = q.strip().lower()
    example = SEARCH_RESULT_EXAMPLE

    if normalized_query in {example.symbol.lower(), example.name.lower()}:
        return [example]

    if normalized_query in example.name.lower():
        return [example]

    return []
