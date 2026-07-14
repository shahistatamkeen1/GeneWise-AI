from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.database import Base, engine
from app.models import report_model
from app.routes.ai_routes import router as ai_router
from app.routes.analysis_routes import router as analysis_router
from app.routes.disease_routes import router as disease_router
from app.routes.report_routes import router as report_router


app = FastAPI(
    title="GeneWise AI API",
    description="Research MVP backend for AI-powered genomic risk screening",
    version="1.0.0",
)

Base.metadata.create_all(bind=engine)


app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
    ],
    allow_origin_regex=r"https://.*\.ngrok-free\.app",
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def root():
    return {
        "message": "GeneWise AI backend is running",
        "docs": "http://localhost:8000/docs",
    }


@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "service": "GeneWise AI API",
    }


app.include_router(disease_router)
app.include_router(analysis_router)
app.include_router(report_router)
app.include_router(ai_router)