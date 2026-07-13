from io import BytesIO
from typing import Dict, Any, List

from reportlab.lib import colors
from reportlab.lib.pagesizes import letter
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import inch
from reportlab.platypus import (
    SimpleDocTemplate,
    Paragraph,
    Spacer,
    Table,
    TableStyle,
)


DISCLAIMER = (
    "This report is for research and decision-support purposes only. "
    "It is not a medical diagnosis. Please consult a licensed genetic counselor "
    "or clinician before making medical or reproductive decisions."
)


def _safe(value: Any) -> str:
    if value is None:
        return ""
    return str(value)


def _clean_for_pdf(value: Any) -> str:
    text = _safe(value)

    # Basic markdown cleanup for PDF paragraphs
    text = text.replace("###", "")
    text = text.replace("##", "")
    text = text.replace("#", "")
    text = text.replace("**", "")
    text = text.replace("---", "")
    text = text.replace("\n", "<br/>")

    return text


def _add_summary_table(elements: List[Any], summary: Dict[str, Any]):
    data = [["Metric", "Value"]]

    for key, value in summary.items():
        label = key.replace("_", " ").title()
        data.append([label, _safe(value)])

    table = Table(data, colWidths=[3.5 * inch, 2.0 * inch])
    table.setStyle(
        TableStyle(
            [
                ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#EEF2FF")),
                ("TEXTCOLOR", (0, 0), (-1, 0), colors.HexColor("#1E1B4B")),
                ("GRID", (0, 0), (-1, -1), 0.5, colors.HexColor("#CBD5E1")),
                ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
                ("VALIGN", (0, 0), (-1, -1), "TOP"),
                ("PADDING", (0, 0), (-1, -1), 8),
            ]
        )
    )

    elements.append(table)
    elements.append(Spacer(1, 16))


def _add_individual_findings(elements: List[Any], findings: List[Dict[str, Any]], styles):
    elements.append(Paragraph("Findings", styles["SectionTitle"]))
    elements.append(Spacer(1, 8))

    for finding in findings:
        elements.append(
            Paragraph(
                f"<b>{_safe(finding.get('disease'))}</b>",
                styles["NormalText"],
            )
        )
        elements.append(
            Paragraph(
                f"Gene: {_safe(finding.get('gene'))} | "
                f"Inheritance: {_safe(finding.get('inheritance'))} | "
                f"Risk Level: {_safe(finding.get('risk_level'))}",
                styles["SmallText"],
            )
        )
        elements.append(
            Paragraph(
                f"Finding: {_safe(finding.get('finding'))}",
                styles["SmallText"],
            )
        )
        elements.append(
            Paragraph(
                f"Reason: {_safe(finding.get('reason'))}",
                styles["SmallText"],
            )
        )
        elements.append(
            Paragraph(
                f"Recommendation: {_safe(finding.get('recommendation'))}",
                styles["SmallText"],
            )
        )
        elements.append(Spacer(1, 12))


def _add_couple_conditions(elements: List[Any], conditions: List[Dict[str, Any]], styles):
    elements.append(Paragraph("Shared Risk Conditions", styles["SectionTitle"]))
    elements.append(Spacer(1, 8))

    for condition in conditions:
        elements.append(
            Paragraph(
                f"<b>{_safe(condition.get('disease'))}</b>",
                styles["NormalText"],
            )
        )
        elements.append(
            Paragraph(
                f"Gene: {_safe(condition.get('gene'))} | "
                f"Inheritance: {_safe(condition.get('inheritance'))}",
                styles["SmallText"],
            )
        )

        child_risk = condition.get("child_risk", {})
        if child_risk:
            risk_rows = [["Child Risk Category", "Value"]]

            for key, value in child_risk.items():
                risk_rows.append([key.replace("_", " ").title(), _safe(value)])

            risk_table = Table(risk_rows, colWidths=[3.5 * inch, 2.0 * inch])
            risk_table.setStyle(
                TableStyle(
                    [
                        ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#FDF2F8")),
                        ("GRID", (0, 0), (-1, -1), 0.5, colors.HexColor("#CBD5E1")),
                        ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
                        ("PADDING", (0, 0), (-1, -1), 8),
                    ]
                )
            )

            elements.append(Spacer(1, 6))
            elements.append(risk_table)

        elements.append(Spacer(1, 8))
        elements.append(
            Paragraph(
                f"Explanation: {_safe(condition.get('explanation'))}",
                styles["SmallText"],
            )
        )
        elements.append(
            Paragraph(
                f"Recommendation: {_safe(condition.get('recommendation'))}",
                styles["SmallText"],
            )
        )
        elements.append(Spacer(1, 14))


def generate_report_pdf(report: Dict[str, Any]) -> BytesIO:
    buffer = BytesIO()

    doc = SimpleDocTemplate(
        buffer,
        pagesize=letter,
        rightMargin=50,
        leftMargin=50,
        topMargin=50,
        bottomMargin=50,
    )

    base_styles = getSampleStyleSheet()

    styles = {
        "Title": ParagraphStyle(
            "Title",
            parent=base_styles["Title"],
            fontName="Helvetica-Bold",
            fontSize=22,
            textColor=colors.HexColor("#111827"),
            spaceAfter=16,
        ),
        "Subtitle": ParagraphStyle(
            "Subtitle",
            parent=base_styles["Normal"],
            fontSize=10,
            textColor=colors.HexColor("#475569"),
            spaceAfter=12,
        ),
        "SectionTitle": ParagraphStyle(
            "SectionTitle",
            parent=base_styles["Heading2"],
            fontName="Helvetica-Bold",
            fontSize=14,
            textColor=colors.HexColor("#1E1B4B"),
            spaceBefore=10,
            spaceAfter=8,
        ),
        "NormalText": ParagraphStyle(
            "NormalText",
            parent=base_styles["Normal"],
            fontSize=11,
            leading=16,
            textColor=colors.HexColor("#111827"),
        ),
        "SmallText": ParagraphStyle(
            "SmallText",
            parent=base_styles["Normal"],
            fontSize=9,
            leading=14,
            textColor=colors.HexColor("#334155"),
        ),
        "Disclaimer": ParagraphStyle(
            "Disclaimer",
            parent=base_styles["Normal"],
            fontSize=9,
            leading=14,
            textColor=colors.HexColor("#1D4ED8"),
            backColor=colors.HexColor("#EEF2FF"),
            borderColor=colors.HexColor("#A5B4FC"),
            borderWidth=0.5,
            borderPadding=8,
        ),
    }

    elements: List[Any] = []

    report_type = report.get("report_type", "unknown")

    elements.append(Paragraph("GeneWise AI Genomic Risk Report", styles["Title"]))
    elements.append(
        Paragraph(
            "AI-powered hereditary and couple genomic risk screening research MVP",
            styles["Subtitle"],
        )
    )

    if report_type == "couple":
        elements.append(
            Paragraph(
                "Report Type: Couple Preconception Screening",
                styles["NormalText"],
            )
        )
        elements.append(
            Paragraph(
                f"Partner A: {_safe(report.get('partner_a_sample_id'))} | "
                f"Partner B: {_safe(report.get('partner_b_sample_id'))}",
                styles["SmallText"],
            )
        )
    else:
        elements.append(
            Paragraph(
                "Report Type: Individual Hereditary Screening",
                styles["NormalText"],
            )
        )
        elements.append(
            Paragraph(
                f"Sample ID: {_safe(report.get('sample_id'))}",
                styles["SmallText"],
            )
        )

    elements.append(Spacer(1, 18))

    elements.append(Paragraph("Summary", styles["SectionTitle"]))
    _add_summary_table(elements, report.get("summary", {}))

    if report_type == "couple":
        _add_couple_conditions(
            elements,
            report.get("shared_risk_conditions", []),
            styles,
        )
    else:
        _add_individual_findings(
            elements,
            report.get("findings", []),
            styles,
        )

    # AI explanation section
    ai_explanation = report.get("generated_ai_explanation")
    ai_source = report.get("generated_ai_source")
    ai_safety_note = report.get("generated_ai_safety_note")

    if ai_explanation:
        elements.append(Spacer(1, 14))
        elements.append(Paragraph("AI Explanation", styles["SectionTitle"]))

        if ai_source:
            elements.append(
                Paragraph(
                    f"Source: {_safe(ai_source)}",
                    styles["SmallText"],
                )
            )
            elements.append(Spacer(1, 6))

        elements.append(
            Paragraph(
                _clean_for_pdf(ai_explanation),
                styles["SmallText"],
            )
        )

        if ai_safety_note:
            elements.append(Spacer(1, 8))
            elements.append(
                Paragraph(
                    f"Safety Note: {_clean_for_pdf(ai_safety_note)}",
                    styles["SmallText"],
                )
            )

    elements.append(Spacer(1, 14))
    elements.append(Paragraph("Important Notice", styles["SectionTitle"]))
    elements.append(
        Paragraph(
            report.get("disclaimer", DISCLAIMER),
            styles["Disclaimer"],
        )
    )

    doc.build(elements)

    buffer.seek(0)
    return buffer