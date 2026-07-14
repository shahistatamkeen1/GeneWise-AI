import axios from "axios";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export const api = axios.create({
  baseURL: API_BASE_URL,
});

export type BackendReportHistoryItem = {
  id: string;
  report_type: "individual" | "couple";
  title: string;
  source: "demo" | "upload" | string;
  created_at: string;
};

export type BackendReportDetail = BackendReportHistoryItem & {
  report: any;
  ai_explanation: any | null;
};

export async function getDemoIndividualReport() {
  const response = await api.get("/api/reports/demo/individual");
  return response.data;
}

export async function getDemoCoupleReport() {
  const response = await api.get("/api/reports/demo/couple");
  return response.data;
}

export async function analyzeUploadedIndividualFile(file: File) {
  const formData = new FormData();
  formData.append("file", file);

  const response = await api.post("/api/analyze/individual", formData);
  return response.data;
}

export async function analyzeUploadedCoupleFiles(
  partnerAFile: File,
  partnerBFile: File
) {
  const formData = new FormData();
  formData.append("partner_a_file", partnerAFile);
  formData.append("partner_b_file", partnerBFile);

  const response = await api.post("/api/analyze/couple", formData);
  return response.data;
}

export async function generateAiExplanationForReport(report: any) {
  const response = await api.post("/api/ai/explain-report", report);
  return response.data;
}

export async function downloadReportPdf(report: any, aiExplanation?: any) {
  const payload = {
    ...report,
    generated_ai_explanation: aiExplanation?.ai_explanation || null,
    generated_ai_source: aiExplanation?.source || null,
    generated_ai_safety_note: aiExplanation?.safety_note || null,
  };

  const response = await api.post("/api/reports/download-pdf", payload, {
    responseType: "blob",
  });

  const blob = new Blob([response.data], { type: "application/pdf" });
  const url = window.URL.createObjectURL(blob);

  const fileName =
    report.report_type === "couple"
      ? "genewise_couple_report.pdf"
      : "genewise_individual_report.pdf";

  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();

  link.remove();
  window.URL.revokeObjectURL(url);
}

export async function saveReportToBackend(
  report: any,
  source: "demo" | "upload" = "upload",
  aiExplanation: any = null
) {
  const response = await api.post("/api/reports/save", {
    report,
    source,
    ai_explanation: aiExplanation,
  });

  return response.data;
}

export async function getBackendReportHistory(): Promise<
  BackendReportHistoryItem[]
> {
  const response = await api.get("/api/reports/history");
  return response.data.reports || [];
}

export async function getBackendReportById(
  reportId: string
): Promise<BackendReportDetail> {
  const response = await api.get(`/api/reports/history/${reportId}`);
  return response.data;
}

export async function getBackendReportsWithData(): Promise<
  BackendReportDetail[]
> {
  const history = await getBackendReportHistory();

  const results = await Promise.allSettled(
    history.map((item) => getBackendReportById(item.id))
  );

  return results
    .filter((result) => result.status === "fulfilled")
    .map((result: any) => result.value);
}

export async function deleteBackendReport(reportId: string) {
  const response = await api.delete(`/api/reports/history/${reportId}`);
  return response.data;
}

export async function clearBackendReports() {
  const response = await api.delete("/api/reports/history");
  return response.data;
}

export async function updateBackendReportAiExplanation(
  reportId: string,
  aiExplanation: any
) {
  const response = await api.put(
    `/api/reports/history/${reportId}/ai-explanation`,
    {
      ai_explanation: aiExplanation,
    }
  );

  return response.data;
}