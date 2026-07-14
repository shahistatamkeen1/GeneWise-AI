from typing import Any, Dict

from fastapi import APIRouter, Body, Depends, HTTPException
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session

from app.database import get_db
from app.services.couple_engine import analyze_couple_sample
from app.services.llm_service import generate_mock_ai_explanation
from app.services.pdf_service import generate_report_pdf
from app.services.report_db_service import (
    clear_reports,
    delete_report,
    get_report_by_report_id,
    list_reports,
    save_report,
    update_report_ai_explanation,
)
from app.services.risk_engine import analyze_individual_sample


router = APIRouter(prefix="/api/reports", tags=["Reports"])


@router.get("/demo/individual")
def get_demo_individual_report():
    result = analyze_individual_sample()

    high_or_review_findings = [
        finding
        for finding in result["findings"]
        if finding["risk_level"] in ["High", "Carrier", "Uncertain", "Intermediate"]
    ]

    ai_explanation = None

    if high_or_review_findings:
        ai_explanation = generate_mock_ai_explanation(high_or_review_findings[0])

    return {
        "report": result,
        "ai_explanation": ai_explanation,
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
            "safety_note": (
                "Genetic counselor review is recommended before making reproductive decisions."
            ),
            "source": "mock",
        },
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
            "Content-Disposition": f"attachment; filename={filename}",
        },
    )


@router.post("/save")
def save_report_to_database(
    payload: Dict[str, Any] = Body(...),
    db: Session = Depends(get_db),
):
    report = payload.get("report")
    source = payload.get("source", "upload")
    ai_explanation = payload.get("ai_explanation")

    if not report:
        raise HTTPException(status_code=400, detail="Missing report data")

    saved = save_report(
        db=db,
        report=report,
        source=source,
        ai_explanation=ai_explanation,
    )

    return {
        "message": "Report saved successfully",
        "report_id": saved.report_id,
        "title": saved.title,
        "report_type": saved.report_type,
        "created_at": saved.created_at.isoformat() if saved.created_at else None,
    }


@router.get("/history")
def get_report_history_from_database(db: Session = Depends(get_db)):
    return {
        "reports": list_reports(db),
    }


@router.get("/history/{report_id}")
def get_single_report_from_database(
    report_id: str,
    db: Session = Depends(get_db),
):
    report = get_report_by_report_id(db, report_id)

    if not report:
        raise HTTPException(status_code=404, detail="Report not found")

    return report


@router.delete("/history/{report_id}")
def delete_single_report_from_database(
    report_id: str,
    db: Session = Depends(get_db),
):
    deleted = delete_report(db, report_id)

    if not deleted:
        raise HTTPException(status_code=404, detail="Report not found")

    return {
        "message": "Report deleted successfully",
        "report_id": report_id,
    }


@router.delete("/history")
def clear_report_history_from_database(db: Session = Depends(get_db)):
    count = clear_reports(db)

    return {
        "message": "Report history cleared successfully",
        "deleted_count": count,
    }
    
@router.put("/history/{report_id}/ai-explanation")
def update_ai_explanation_for_report(
    report_id: str,
    payload: Dict[str, Any] = Body(...),
    db: Session = Depends(get_db),
):
    ai_explanation = payload.get("ai_explanation")

    if not ai_explanation:
        raise HTTPException(status_code=400, detail="Missing AI explanation data")

    updated_report = update_report_ai_explanation(
        db=db,
        report_id=report_id,
        ai_explanation=ai_explanation,
    )

    if not updated_report:
        raise HTTPException(status_code=404, detail="Report not found")

    return {
        "message": "AI explanation saved successfully",
        "report_id": report_id,
    }