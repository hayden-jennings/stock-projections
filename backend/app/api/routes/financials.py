from fastapi import APIRouter, HTTPException

from app.schemas.financials import FinancialsResponse
from app.services.financials_service import get_financials as get_financials_payload

router = APIRouter(prefix="/api", tags=["financials"])


@router.get("/financials/{symbol}", response_model=FinancialsResponse)
def get_financials(symbol: str) -> FinancialsResponse:
    try:
        return get_financials_payload(symbol)
    except LookupError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(status_code=502, detail="Unable to load financial data.") from exc
