from fastapi import FastAPI

from app.api.routes.financials import router as financials_router
from app.api.routes.projections import router as projections_router
from app.api.routes.search import router as search_router

app = FastAPI(title="Stock Projections API")

app.include_router(search_router)
app.include_router(financials_router)
app.include_router(projections_router)


@app.get("/health")
def healthcheck() -> dict[str, str]:
    return {"status": "ok"}
