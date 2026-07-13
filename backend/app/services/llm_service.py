import json
import os
from typing import Dict, Any, List

from dotenv import load_dotenv
from openai import OpenAI


load_dotenv()


def generate_mock_ai_explanation(finding: Dict[str, Any]) -> Dict[str, str]:
    disease = finding.get("disease", "this condition")
    gene = finding.get("gene", "the related gene")
    risk_level = finding.get("risk_level", "Unknown")
    inheritance = finding.get("inheritance", "Unknown")
    reason = finding.get("reason", "No reason provided.")
    recommendation = finding.get(
        "recommendation",
        "Review with a qualified professional is recommended."
    )

    explanation = (
        f"This result is related to {disease}, which involves the {gene} gene. "
        f"The current risk category is {risk_level}. "
        f"The inheritance pattern is {inheritance}. "
        f"The reason for this result is: {reason} "
        f"This report is not a diagnosis. {recommendation}"
    )

    return {
        "ai_explanation": explanation,
        "safety_note": (
            "This explanation is generated for research and educational use only. "
            "It should be reviewed by a licensed clinician or genetic counselor."
        ),
        "source": "mock"
    }


def build_report_summary_for_prompt(report: Dict[str, Any]) -> str:
    report_type = report.get("report_type", "unknown")

    if report_type == "couple":
        conditions = report.get("shared_risk_conditions", [])

        simplified_conditions: List[Dict[str, Any]] = []

        for condition in conditions:
            simplified_conditions.append(
                {
                    "disease": condition.get("disease"),
                    "gene": condition.get("gene"),
                    "inheritance": condition.get("inheritance"),
                    "partner_a_status": condition.get("partner_a_status"),
                    "partner_b_status": condition.get("partner_b_status"),
                    "child_risk": condition.get("child_risk"),
                    "confidence": condition.get("confidence"),
                    "explanation": condition.get("explanation"),
                    "recommendation": condition.get("recommendation"),
                }
            )

        prompt_data = {
            "report_type": "couple",
            "partner_a_sample_id": report.get("partner_a_sample_id"),
            "partner_b_sample_id": report.get("partner_b_sample_id"),
            "summary": report.get("summary"),
            "shared_risk_conditions": simplified_conditions,
            "disclaimer": report.get("disclaimer"),
        }

    else:
        findings = report.get("findings", [])

        simplified_findings: List[Dict[str, Any]] = []

        for finding in findings:
            simplified_findings.append(
                {
                    "disease": finding.get("disease"),
                    "gene": finding.get("gene"),
                    "inheritance": finding.get("inheritance"),
                    "finding": finding.get("finding"),
                    "risk_level": finding.get("risk_level"),
                    "confidence": finding.get("confidence"),
                    "reason": finding.get("reason"),
                    "recommendation": finding.get("recommendation"),
                }
            )

        prompt_data = {
            "report_type": "individual",
            "sample_id": report.get("sample_id"),
            "summary": report.get("summary"),
            "findings": simplified_findings,
            "disclaimer": report.get("disclaimer"),
        }

    return json.dumps(prompt_data, indent=2)


def generate_real_ai_report_explanation(report: Dict[str, Any]) -> Dict[str, str]:
    use_real_llm = os.getenv("USE_REAL_LLM", "false").lower() == "true"
    api_key = os.getenv("OPENAI_API_KEY")
    model = os.getenv("OPENAI_MODEL", "gpt-5.5")

    if not use_real_llm or not api_key:
        return {
            "ai_explanation": (
                "Real AI mode is not enabled or OPENAI_API_KEY is missing. "
                "Using the mock explanation for now."
            ),
            "safety_note": (
                "This explanation is generated for research and educational use only. "
                "It is not a medical diagnosis."
            ),
            "source": "mock_fallback"
        }

    client = OpenAI(api_key=api_key)

    report_json = build_report_summary_for_prompt(report)

    system_instructions = """
You are GeneWise AI, a careful patient-friendly genomic report explanation assistant.

Your role:
- Explain ONLY the structured results provided by the GeneWise risk engine.
- Do NOT diagnose.
- Do NOT add new medical facts that are not present in the report.
- Do NOT invent extra variants, genes, risks, or symptoms.
- Use simple plain language.
- Mention that this is a research MVP and not a medical diagnosis.
- Recommend genetic counselor or clinician review for high-risk, carrier, uncertain, or couple-risk findings.
- Avoid scary language.
- Do not say the child will definitely be affected.
- For couple reports, say "per pregnancy" when explaining inheritance risk.

Output format:
1. Overall Summary
2. Key Findings
3. What This Means
4. What This Does Not Mean
5. Recommended Next Steps
6. Safety Notice
"""

    user_prompt = f"""
Generate a patient-friendly explanation for this genomic risk report.

Structured report:
{report_json}
"""

    try:
        response = client.responses.create(
            model=model,
            instructions=system_instructions,
            input=user_prompt,
        )

        return {
            "ai_explanation": response.output_text,
            "safety_note": (
                "This AI explanation is generated from structured GeneWise AI report data. "
                "It is for research and decision-support only, not a medical diagnosis."
            ),
            "source": "openai"
        }

    except Exception as error:
        return {
            "ai_explanation": (
                "The real AI explanation request failed, so the app used a safe fallback. "
                f"Error: {str(error)}"
            ),
            "safety_note": (
                "Check your OPENAI_API_KEY, model name, billing, and internet connection."
            ),
            "source": "error_fallback"
        }


def generate_real_ai_finding_explanation(finding: Dict[str, Any]) -> Dict[str, str]:
    fake_report = {
        "report_type": "individual",
        "sample_id": "single-finding",
        "summary": {},
        "findings": [finding],
        "disclaimer": (
            "This report is for research and decision-support purposes only. "
            "It is not a medical diagnosis."
        )
    }

    return generate_real_ai_report_explanation(fake_report)