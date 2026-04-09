from fastapi import APIRouter, HTTPException

from app.schemas.projections import ProjectionsBaselineResponse
from app.services.projections_service import get_projections_baseline

router = APIRouter(prefix="/api", tags=["projections"])


@router.get("/projections/{symbol}", response_model=ProjectionsBaselineResponse)
def get_projections(symbol: str) -> ProjectionsBaselineResponse:
    try:
        return get_projections_baseline(symbol)
    except LookupError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(status_code=502, detail="Unable to load projections baseline.") from exc
