import json
import uuid
from typing import Any, Dict, List, Optional

from sqlalchemy.orm import Session

from app.models.report_model import Report


def create_report_title(report: Dict[str, Any]) -> str:
    report_type = report.get("report_type")

    if report_type == "couple":
        partner_a = report.get("partner_a_sample_id", "Partner A")
        partner_b = report.get("partner_b_sample_id", "Partner B")
        return f"Couple Report: {partner_a} + {partner_b}"

    sample_id = report.get("sample_id", "Unknown Sample")
    return f"Individual Report: {sample_id}"


def save_report(
    db: Session,
    report: Dict[str, Any],
    source: str = "upload",
    ai_explanation: Optional[Dict[str, Any]] = None,
) -> Report:
    report_type = "couple" if report.get("report_type") == "couple" else "individual"

    report_id = f"{report_type}_{uuid.uuid4().hex[:12]}"

    db_report = Report(
        report_id=report_id,
        report_type=report_type,
        title=create_report_title(report),
        source=source,
        report_json=json.dumps(report),
        ai_explanation_json=json.dumps(ai_explanation) if ai_explanation else None,
    )

    db.add(db_report)
    db.commit()
    db.refresh(db_report)

    return db_report


def list_reports(db: Session) -> List[Dict[str, Any]]:
    reports = db.query(Report).order_by(Report.created_at.desc()).all()

    return [
        {
            "id": report.report_id,
            "report_type": report.report_type,
            "title": report.title,
            "source": report.source,
            "created_at": report.created_at.isoformat() if report.created_at else None,
        }
        for report in reports
    ]


def get_report_by_report_id(db: Session, report_id: str) -> Optional[Dict[str, Any]]:
    report = db.query(Report).filter(Report.report_id == report_id).first()

    if not report:
        return None

    return {
        "id": report.report_id,
        "report_type": report.report_type,
        "title": report.title,
        "source": report.source,
        "created_at": report.created_at.isoformat() if report.created_at else None,
        "report": json.loads(report.report_json),
        "ai_explanation": json.loads(report.ai_explanation_json)
        if report.ai_explanation_json
        else None,
    }


def delete_report(db: Session, report_id: str) -> bool:
    report = db.query(Report).filter(Report.report_id == report_id).first()

    if not report:
        return False

    db.delete(report)
    db.commit()

    return True


def clear_reports(db: Session) -> int:
    count = db.query(Report).count()
    db.query(Report).delete()
    db.commit()

    return count

def update_report_ai_explanation(
    db: Session,
    report_id: str,
    ai_explanation: Dict[str, Any],
) -> Optional[Report]:
    report = db.query(Report).filter(Report.report_id == report_id).first()

    if not report:
        return None

    report.ai_explanation_json = json.dumps(ai_explanation)

    db.commit()
    db.refresh(report)

    return report