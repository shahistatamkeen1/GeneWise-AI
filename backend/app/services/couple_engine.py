from pathlib import Path
from typing import Dict, Any, List

import pandas as pd

from app.services.risk_engine import (
    DATA_DIR,
    DISCLAIMER,
    analyze_individual_dataframe,
    read_csv_file,
)


def get_finding_status(findings: List[Dict[str, Any]], disease_id: str) -> str:
    for finding in findings:
        if finding["disease_id"] == disease_id:
            return finding["risk_level"]
    return "Negative"


def get_finding_by_disease(findings: List[Dict[str, Any]], disease_id: str) -> Dict[str, Any] | None:
    for finding in findings:
        if finding["disease_id"] == disease_id:
            return finding
    return None


def calculate_couple_risk(
    partner_a_result: Dict[str, Any],
    partner_b_result: Dict[str, Any]
) -> Dict[str, Any]:
    shared_risk_conditions = []

    partner_a_findings = partner_a_result["findings"]
    partner_b_findings = partner_b_result["findings"]

    for finding_a in partner_a_findings:
        disease_id = finding_a["disease_id"]
        finding_b = get_finding_by_disease(partner_b_findings, disease_id)

        if not finding_b:
            continue

        inheritance = finding_a["inheritance"]

        partner_a_status = finding_a["risk_level"]
        partner_b_status = finding_b["risk_level"]

        if inheritance == "Autosomal Recessive":
            if partner_a_status in ["Carrier", "High"] and partner_b_status in ["Carrier", "High"]:
                shared_risk_conditions.append({
                    "disease_id": disease_id,
                    "disease": finding_a["disease"],
                    "gene": finding_a["gene"],
                    "inheritance": inheritance,
                    "partner_a_status": partner_a_status,
                    "partner_b_status": partner_b_status,
                    "child_risk": {
                        "affected": "25%",
                        "carrier": "50%",
                        "unaffected_non_carrier": "25%"
                    },
                    "confidence": "High",
                    "explanation": (
                        "Both partners appear to carry a pathogenic variant for the same "
                        "autosomal recessive condition. In a simplified Mendelian model, "
                        "each pregnancy may have a 25% affected risk."
                    ),
                    "recommendation": "Genetic counselor review is strongly recommended before reproductive decisions."
                })

        elif inheritance == "Autosomal Dominant":
            if partner_a_status == "High" or partner_b_status == "High":
                affected_partner = "Partner A" if partner_a_status == "High" else "Partner B"

                shared_risk_conditions.append({
                    "disease_id": disease_id,
                    "disease": finding_a["disease"],
                    "gene": finding_a["gene"],
                    "inheritance": inheritance,
                    "partner_a_status": partner_a_status,
                    "partner_b_status": partner_b_status,
                    "child_risk": {
                        "inheritance_risk": "Up to 50% if one parent carries a disease-associated dominant variant",
                        "affected": "Condition-specific clinical review required",
                        "unaffected": "Condition-specific clinical review required"
                    },
                    "confidence": "Medium",
                    "explanation": (
                        f"{affected_partner} has a high-priority finding for an autosomal "
                        "dominant condition. In many autosomal dominant conditions, each "
                        "child may have up to a 50% chance of inheriting the variant."
                    ),
                    "recommendation": "Clinical confirmation and genetic counselor review are recommended."
                })

        elif inheritance == "X-linked":
            if partner_a_status in ["Carrier", "High"] or partner_b_status in ["Carrier", "High"]:
                shared_risk_conditions.append({
                    "disease_id": disease_id,
                    "disease": finding_a["disease"],
                    "gene": finding_a["gene"],
                    "inheritance": inheritance,
                    "partner_a_status": partner_a_status,
                    "partner_b_status": partner_b_status,
                    "child_risk": {
                        "risk_note": "X-linked inheritance depends on the sex of the parent carrying the variant and the sex of the child."
                    },
                    "confidence": "Medium",
                    "explanation": (
                        "An X-linked finding was detected. Child risk depends on which "
                        "partner carries the variant and the biological sex of the child."
                    ),
                    "recommendation": "A genetic counselor should review this X-linked finding."
                })

    return {
        "report_type": "couple",
        "partner_a_sample_id": partner_a_result["sample_id"],
        "partner_b_sample_id": partner_b_result["sample_id"],
        "summary": {
            "shared_risk_conditions": len(shared_risk_conditions),
            "partner_a_high_priority": partner_a_result["summary"]["high_priority"],
            "partner_b_high_priority": partner_b_result["summary"]["high_priority"],
            "conditions_needing_review": len(shared_risk_conditions)
        },
        "shared_risk_conditions": shared_risk_conditions,
        "partner_a_findings": partner_a_findings,
        "partner_b_findings": partner_b_findings,
        "disclaimer": DISCLAIMER
    }


def analyze_couple_dataframes(
    partner_a_df: pd.DataFrame,
    partner_b_df: pd.DataFrame
) -> Dict[str, Any]:
    partner_a_result = analyze_individual_dataframe(partner_a_df)
    partner_b_result = analyze_individual_dataframe(partner_b_df)

    return calculate_couple_risk(partner_a_result, partner_b_result)


def analyze_couple_sample() -> Dict[str, Any]:
    partner_a_path = DATA_DIR / "sample_couple_partner_a.csv"
    partner_b_path = DATA_DIR / "sample_couple_partner_b.csv"

    partner_a_df = read_csv_file(partner_a_path)
    partner_b_df = read_csv_file(partner_b_path)

    return analyze_couple_dataframes(partner_a_df, partner_b_df)