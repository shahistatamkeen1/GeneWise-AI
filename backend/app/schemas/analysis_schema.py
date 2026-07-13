from pydantic import BaseModel
from typing import List, Dict, Optional


class Finding(BaseModel):
    disease_id: str
    disease: str
    gene: str
    category: str
    inheritance: str
    variant_type: str
    finding: str
    risk_level: str
    confidence: str
    reason: str
    recommendation: str


class IndividualAnalysisResponse(BaseModel):
    report_type: str
    sample_id: str
    summary: Dict[str, int]
    findings: List[Finding]
    disclaimer: str


class CoupleRiskCondition(BaseModel):
    disease_id: str
    disease: str
    gene: str
    inheritance: str
    partner_a_status: str
    partner_b_status: str
    child_risk: Dict[str, str]
    confidence: str
    explanation: str
    recommendation: str


class CoupleAnalysisResponse(BaseModel):
    report_type: str
    partner_a_sample_id: str
    partner_b_sample_id: str
    summary: Dict[str, int]
    shared_risk_conditions: List[CoupleRiskCondition]
    partner_a_findings: List[Finding]
    partner_b_findings: List[Finding]
    disclaimer: str


class AIExplanationRequest(BaseModel):
    disease: str
    gene: str
    finding: str
    risk_level: str
    inheritance: str
    reason: str