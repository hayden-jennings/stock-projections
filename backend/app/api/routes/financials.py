from fastapi import APIRouter

from app.schemas.financials import FINANCIALS_RESPONSE_EXAMPLE, FinancialsResponse

router = APIRouter(prefix="/api", tags=["financials"])


@router.get("/financials/{symbol}", response_model=FinancialsResponse)
def get_financials(symbol: str) -> FinancialsResponse:
    payload = FINANCIALS_RESPONSE_EXAMPLE.model_dump()
    payload["symbol"] = symbol.upper()
    return FinancialsResponse(**payload)
