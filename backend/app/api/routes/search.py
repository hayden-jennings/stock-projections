from fastapi import APIRouter, HTTPException, Query

from app.schemas.search import SearchResult
from app.services.financials_service import search_stocks as search_stocks_payload

router = APIRouter(prefix="/api", tags=["search"])


@router.get("/search", response_model=list[SearchResult])
def search_stocks(q: str = Query(..., min_length=1)) -> list[SearchResult]:
    try:
        return search_stocks_payload(query=q)
    except Exception as exc:
        raise HTTPException(status_code=502, detail="Unable to search ticker data.") from exc
