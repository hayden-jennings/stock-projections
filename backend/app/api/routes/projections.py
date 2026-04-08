from fastapi import APIRouter, HTTPException

router = APIRouter(prefix="/api", tags=["projections"])

@router.get("/projections/{symbol}")