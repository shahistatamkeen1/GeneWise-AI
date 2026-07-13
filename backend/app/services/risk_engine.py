import json
from pathlib import Path
from typing import Dict, List, Any, Optional

import pandas as pd
from fastapi import UploadFile


DATA_DIR = Path(__file__).resolve().parent.parent / "data"
RULES_PATH = DATA_DIR / "disease_rules.json"


DISCLAIMER = (
    "This report is for research and decision-support purposes only. "
    "It is not a medical diagnosis. Please consult a licensed genetic counselor "
    "or clinician before making medical or reproductive decisions."
)


def load_disease_rules() -> List[Dict[str, Any]]:
    with open(RULES_PATH, "r", encoding="utf-8") as file:
        return json.load(file)


def read_csv_file(file_path: Path) -> pd.DataFrame:
    return pd.read_csv(file_path)


async def read_uploaded_csv(file: UploadFile) -> pd.DataFrame:
    contents = await file.read()
    from io import BytesIO
    return pd.read_csv(BytesIO(contents))


def get_sample_id(df: pd.DataFrame, default: str = "UNKNOWN") -> str:
    if "sample_id" in df.columns and not df.empty:
        return str(df.iloc[0]["sample_id"])
    return default


def normalize_text(value: Any) -> str:
    if value is None:
        return ""
    return str(value).strip().lower()


def build_negative_finding(rule: Dict[str, Any]) -> Dict[str, Any]:
    return {
        "disease_id": rule["id"],
        "disease": rule["disease"],
        "gene": rule["gene"],
        "category": rule["category"],
        "inheritance": rule["inheritance"],
        "variant_type": rule["variant_type"],
        "finding": "No matching risk marker found in uploaded demo data.",
        "risk_level": "Negative",
        "confidence": "Medium",
        "reason": "No matching gene and variant type were found in the uploaded file.",
        "recommendation": "No immediate concern detected in this demo analysis."
    }


def analyze_repeat_rule(row: pd.Series, disease_rule: Dict[str, Any]) -> Dict[str, Any]:
    value = int(row["value"])

    matched_rule: Optional[Dict[str, Any]] = None

    for rule in disease_rule.get("rules", []):
        if rule["min"] <= value <= rule["max"]:
            matched_rule = rule
            break

    if matched_rule is None:
        matched_rule = {
            "risk_level": "Uncertain",
            "confidence": "Low",
            "message": "The repeat count did not match any configured rule."
        }

    risk_level = matched_rule["risk_level"]

    if risk_level == "High":
        recommendation = "Genetic counselor or clinician review is strongly recommended."
    elif risk_level in ["Carrier", "Uncertain", "Intermediate"]:
        recommendation = "Review with a genetics professional is recommended for interpretation."
    else:
        recommendation = "No immediate concern detected in this demo analysis."

    return {
        "disease_id": disease_rule["id"],
        "disease": disease_rule["disease"],
        "gene": disease_rule["gene"],
        "category": disease_rule["category"],
        "inheritance": disease_rule["inheritance"],
        "variant_type": disease_rule["variant_type"],
        "finding": f"{disease_rule['variant_type']} count = {value}",
        "risk_level": risk_level,
        "confidence": matched_rule["confidence"],
        "reason": matched_rule["message"],
        "recommendation": recommendation
    }


def analyze_classification_rule(row: pd.Series, disease_rule: Dict[str, Any]) -> Dict[str, Any]:
    classification = normalize_text(row.get("classification"))
    zygosity = normalize_text(row.get("zygosity"))

    matched_rule: Optional[Dict[str, Any]] = None

    for rule in disease_rule.get("classification_rules", []):
        if (
            normalize_text(rule["classification"]) == classification
            and normalize_text(rule["zygosity"]) == zygosity
        ):
            matched_rule = rule
            break

    if matched_rule is None:
        return {
            "disease_id": disease_rule["id"],
            "disease": disease_rule["disease"],
            "gene": disease_rule["gene"],
            "category": disease_rule["category"],
            "inheritance": disease_rule["inheritance"],
            "variant_type": disease_rule["variant_type"],
            "finding": f"Classification = {classification}, zygosity = {zygosity}",
            "risk_level": "Negative",
            "confidence": "Medium",
            "reason": "No configured pathogenic carrier or high-risk condition matched.",
            "recommendation": "No immediate concern detected in this demo analysis."
        }

    risk_level = matched_rule["risk_level"]

    if risk_level == "High":
        recommendation = "Genetic counselor or clinician review is strongly recommended."
    elif risk_level == "Carrier":
        recommendation = "Carrier finding should be reviewed, especially for reproductive planning."
    else:
        recommendation = "No immediate concern detected in this demo analysis."

    return {
        "disease_id": disease_rule["id"],
        "disease": disease_rule["disease"],
        "gene": disease_rule["gene"],
        "category": disease_rule["category"],
        "inheritance": disease_rule["inheritance"],
        "variant_type": disease_rule["variant_type"],
        "finding": f"Classification = {classification}, zygosity = {zygosity}",
        "risk_level": risk_level,
        "confidence": matched_rule["confidence"],
        "reason": matched_rule["message"],
        "recommendation": recommendation
    }


def summarize_findings(findings: List[Dict[str, Any]]) -> Dict[str, int]:
    summary = {
        "high_priority": 0,
        "carrier": 0,
        "uncertain": 0,
        "negative": 0
    }

    for finding in findings:
        risk_level = finding["risk_level"].lower()

        if risk_level == "high":
            summary["high_priority"] += 1
        elif risk_level == "carrier":
            summary["carrier"] += 1
        elif risk_level in ["uncertain", "intermediate"]:
            summary["uncertain"] += 1
        else:
            summary["negative"] += 1

    return summary


def analyze_individual_dataframe(df: pd.DataFrame) -> Dict[str, Any]:
    required_columns = {
        "sample_id",
        "gene",
        "variant_type",
        "value",
        "classification",
        "zygosity"
    }

    missing_columns = required_columns - set(df.columns)
    if missing_columns:
        raise ValueError(f"Missing required columns: {', '.join(missing_columns)}")

    disease_rules = load_disease_rules()
    findings: List[Dict[str, Any]] = []

    for disease_rule in disease_rules:
        gene = disease_rule["gene"]
        variant_type = disease_rule["variant_type"]

        matched_rows = df[
            (df["gene"].astype(str).str.upper() == gene.upper())
            & (df["variant_type"].astype(str).str.lower() == variant_type.lower())
        ]

        if matched_rows.empty:
            findings.append(build_negative_finding(disease_rule))
            continue

        row = matched_rows.iloc[0]

        if variant_type.endswith("_repeat"):
            findings.append(analyze_repeat_rule(row, disease_rule))
        else:
            findings.append(analyze_classification_rule(row, disease_rule))

    return {
        "report_type": "individual",
        "sample_id": get_sample_id(df),
        "summary": summarize_findings(findings),
        "findings": findings,
        "disclaimer": DISCLAIMER
    }


def analyze_individual_sample() -> Dict[str, Any]:
    sample_path = DATA_DIR / "sample_individual.csv"
    df = read_csv_file(sample_path)
    return analyze_individual_dataframe(df)