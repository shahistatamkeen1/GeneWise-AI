export type Summary = {
  high_priority: number;
  carrier: number;
  uncertain: number;
  negative: number;
};

export type Finding = {
  disease_id: string;
  disease: string;
  gene: string;
  category: string;
  inheritance: string;
  variant_type: string;
  finding: string;
  risk_level: string;
  confidence: string;
  reason: string;
  recommendation: string;
};

export type IndividualReport = {
  report_type: string;
  sample_id: string;
  summary: Summary;
  findings: Finding[];
  disclaimer: string;
};

export type AIExplanation = {
  ai_explanation: string;
  safety_note: string;
};

export type DemoIndividualReportResponse = {
  report: IndividualReport;
  ai_explanation: AIExplanation | null;
};

export type CoupleRiskCondition = {
  disease_id: string;
  disease: string;
  gene: string;
  inheritance: string;
  partner_a_status: string;
  partner_b_status: string;
  child_risk: Record<string, string>;
  confidence: string;
  explanation: string;
  recommendation: string;
};

export type CoupleReport = {
  report_type: string;
  partner_a_sample_id: string;
  partner_b_sample_id: string;
  summary: {
    shared_risk_conditions: number;
    partner_a_high_priority: number;
    partner_b_high_priority: number;
    conditions_needing_review: number;
  };
  shared_risk_conditions: CoupleRiskCondition[];
  partner_a_findings: Finding[];
  partner_b_findings: Finding[];
  disclaimer: string;
};