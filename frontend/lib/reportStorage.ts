import {
  AIExplanation,
  CoupleReport,
  IndividualReport,
} from "@/types/genewise";

export type StoredIndividualReport = {
  report: IndividualReport;
  ai_explanation?: AIExplanation | null;
  created_at: string;
};

export type StoredCoupleReport = {
  report: CoupleReport;
  created_at: string;
};

export type StoredAiExplanation = {
  report_type: "individual" | "couple";
  title: string;
  ai_explanation: string;
  safety_note: string;
  source: string;
  created_at: string;
};

export type StoredReportHistoryItem = {
  id: string;
  report_type: "individual" | "couple";
  title: string;
  source: "demo" | "upload";
  created_at: string;
  report: IndividualReport | CoupleReport;
  ai_explanation?: AIExplanation | null;
};

const LATEST_INDIVIDUAL_KEY = "genewise_latest_individual_report";
const LATEST_COUPLE_KEY = "genewise_latest_couple_report";
const LATEST_AI_KEY = "genewise_latest_ai_explanation";
const REPORT_HISTORY_KEY = "genewise_report_history";

function isBrowser() {
  return typeof window !== "undefined";
}

export function saveLatestIndividualReport(data: StoredIndividualReport) {
  if (!isBrowser()) return;

  localStorage.setItem(LATEST_INDIVIDUAL_KEY, JSON.stringify(data));
}

export function getLatestIndividualReport(): StoredIndividualReport | null {
  if (!isBrowser()) return null;

  const stored = localStorage.getItem(LATEST_INDIVIDUAL_KEY);
  if (!stored) return null;

  return JSON.parse(stored);
}

export function saveLatestCoupleReport(data: StoredCoupleReport) {
  if (!isBrowser()) return;

  localStorage.setItem(LATEST_COUPLE_KEY, JSON.stringify(data));
}

export function getLatestCoupleReport(): StoredCoupleReport | null {
  if (!isBrowser()) return null;

  const stored = localStorage.getItem(LATEST_COUPLE_KEY);
  if (!stored) return null;

  return JSON.parse(stored);
}

export function saveLatestAiExplanation(data: StoredAiExplanation) {
  if (!isBrowser()) return;

  localStorage.setItem(LATEST_AI_KEY, JSON.stringify(data));
}

export function getLatestAiExplanation(): StoredAiExplanation | null {
  if (!isBrowser()) return null;

  const stored = localStorage.getItem(LATEST_AI_KEY);
  if (!stored) return null;

  return JSON.parse(stored);
}

export function getReportHistory(): StoredReportHistoryItem[] {
  if (!isBrowser()) return [];

  const stored = localStorage.getItem(REPORT_HISTORY_KEY);
  if (!stored) return [];

  return JSON.parse(stored);
}

export function getReportFromHistory(
  reportId: string
): StoredReportHistoryItem | null {
  const history = getReportHistory();

  return history.find((item) => item.id === reportId) || null;
}

export function saveReportToHistory(params: {
  report: IndividualReport | CoupleReport;
  source: "demo" | "upload";
  ai_explanation?: AIExplanation | null;
}) {
  if (!isBrowser()) return null;

  const reportType =
    params.report.report_type === "couple" ? "couple" : "individual";

  const createdAt = new Date().toISOString();

  const id = `${reportType}_${Date.now()}`;

  let title = "";

  if (reportType === "couple") {
    const report = params.report as CoupleReport;

    title = `Couple Report: ${report.partner_a_sample_id} + ${report.partner_b_sample_id}`;

    saveLatestCoupleReport({
      report,
      created_at: createdAt,
    });
  } else {
    const report = params.report as IndividualReport;

    title = `Individual Report: ${report.sample_id}`;

    saveLatestIndividualReport({
      report,
      ai_explanation: params.ai_explanation || null,
      created_at: createdAt,
    });
  }

  const newItem: StoredReportHistoryItem = {
    id,
    report_type: reportType,
    title,
    source: params.source,
    created_at: createdAt,
    report: params.report,
    ai_explanation: params.ai_explanation || null,
  };

  const existing = getReportHistory();

  const updated = [newItem, ...existing].slice(0, 30);

  localStorage.setItem(REPORT_HISTORY_KEY, JSON.stringify(updated));

  return id;
}

export function deleteReportFromHistory(reportId: string) {
  if (!isBrowser()) return;

  const existing = getReportHistory();

  const updated = existing.filter((item) => item.id !== reportId);

  localStorage.setItem(REPORT_HISTORY_KEY, JSON.stringify(updated));
}

export function clearReportHistory() {
  if (!isBrowser()) return;

  localStorage.removeItem(REPORT_HISTORY_KEY);
}