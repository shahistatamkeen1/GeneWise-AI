from fastapi import APIRouter

from app.services.risk_engine import analyze_individual_sample
from app.services.couple_engine import analyze_couple_sample
from app.services.llm_service import generate_mock_ai_explanation

from typing import Dict, Any
from fastapi import Body
from fastapi.responses import StreamingResponse
from app.services.pdf_service import generate_report_pdf


router = APIRouter(prefix="/api/reports", tags=["Reports"])


@router.get("/demo/individual")
def get_demo_individual_report():
    result = analyze_individual_sample()

    high_or_review_findings = [
        finding for finding in result["findings"]
        if finding["risk_level"] in ["High", "Carrier", "Uncertain", "Intermediate"]
    ]

    ai_explanation = None

    if high_or_review_findings:
        ai_explanation = generate_mock_ai_explanation(high_or_review_findings[0])

    return {
        "report": result,
        "ai_explanation": ai_explanation
    }


@router.get("/demo/couple")
def get_demo_couple_report():
    result = analyze_couple_sample()

    return {
        "report": result,
        "ai_explanation": {
            "ai_explanation": (
                "This couple screening report compares both partners' demo genomic data. "
                "The report highlights conditions where both partners may carry relevant findings "
                "or where one partner has a high-priority hereditary finding. This is not a medical diagnosis."
            ),
            "safety_note": "Genetic counselor review is recommended before making reproductive decisions."
        }
    }
    
@router.post("/download-pdf")
def download_report_pdf(report: Dict[str, Any] = Body(...)):
    pdf_buffer = generate_report_pdf(report)

    report_type = report.get("report_type", "genomic")
    filename = f"genewise_{report_type}_report.pdf"

    return StreamingResponse(
        pdf_buffer,
        media_type="application/pdf",
        headers={
            "Content-Disposition": f"attachment; filename={filename}"
        },
    )