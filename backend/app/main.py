"""FastAPI application entry point for Finsight AI."""

from contextlib import asynccontextmanager
from fastapi.middleware.cors import CORSMiddleware

from fastapi import FastAPI


from app.database import create_tables
from app.routers import (
    dashboard,
    expenses,
    inventory,
    products,
    purchase,
    sales,
    suppliers,
    ai,
    forecast,
)


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Create database tables before serving requests."""
    create_tables()
    yield


app = FastAPI(
    title="Finsight AI Backend",
    description=(
        "Business management and decision support APIs for local retailers. "
        "Forecast demand is supplied by an external caller and is not recorded as sales."
    ),
    version="1.0.0",
    lifespan=lifespan,
)
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
         "https://finsight-ai-frontend-qx09.onrender.com",
        "https://finsight-ai-frontend-kappa.vercel.app",
        "http://localhost:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
for router_module in (
    products,
    inventory,
    sales,
    expenses,
    dashboard,
    purchase,
    suppliers,
    ai,
    forecast,
):
    app.include_router(router_module.router, prefix="/api")


@app.get("/", tags=["System"])
def root():
    """Return basic API information."""
    return {
        "name": "Finsight AI Backend",
        "status": "running",
        "docs": "/docs",
    }


@app.get("/health", tags=["System"])
def health_check():
    """Simple process health check."""
    return {"status": "healthy"}