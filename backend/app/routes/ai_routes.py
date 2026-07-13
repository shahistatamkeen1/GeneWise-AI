from typing import Dict, Any

from fastapi import APIRouter, Body

from app.services.llm_service import generate_real_ai_report_explanation


router = APIRouter(prefix="/api/ai", tags=["AI Explanation"])


@router.post("/explain-report")
def explain_report(report: Dict[str, Any] = Body(...)):
    return generate_real_ai_report_explanation(report)