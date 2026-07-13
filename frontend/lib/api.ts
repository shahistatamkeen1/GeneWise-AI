import axios from "axios";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export const api = axios.create({
  baseURL: API_BASE_URL,
});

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

export async function generateAiExplanationForReport(report: any) {
  const response = await api.post("/api/ai/explain-report", report);
  return response.data;
}