from fastapi import FastAPI

from app.api.routes.financials import router as financials_router
from app.api.routes.search import router as search_router

app = FastAPI(title="Stock Projections API")

@app.get("/health")
def healthcheck() -> dict[str, str]:
    return {"status": "ok"}
