"use client";

import { useState } from "react";
import Link from "next/link";
import { AlertTriangle, FileUp, PlayCircle, UploadCloud } from "lucide-react";

import AppShell from "@/components/AppShell";
import FindingsTable from "@/components/FindingsTable";
import DisclaimerBanner from "@/components/DisclaimerBanner";
import {
  saveLatestIndividualReport,
  saveReportToHistory,
} from "@/lib/reportStorage";

import {
  analyzeUploadedIndividualFile,
  getDemoIndividualReport,
  saveReportToBackend,
} from "@/lib/api";

import {
  DemoIndividualReportResponse,
  IndividualReport,
} from "@/types/genewise";

export default function IndividualScreeningPage() {
  const [data, setData] = useState<DemoIndividualReportResponse | null>(null);
  const [uploadedReport, setUploadedReport] = useState<IndividualReport | null>(
    null
  );
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [uploadLoading, setUploadLoading] = useState(false);
  const [error, setError] = useState("");

  async function runDemoAnalysis() {
    setError("");
    setLoading(true);

    try {
      const response = await getDemoIndividualReport();
      setData(response);
      saveLatestIndividualReport({
  report: response.report,
  ai_explanation: response.ai_explanation,
  created_at: new Date().toISOString(),
});

saveReportToHistory({
  report: response.report,
  source: "demo",
  ai_explanation: response.ai_explanation,
});
      setUploadedReport(null);
    } catch {
      setError("Unable to run demo analysis. Please check backend server.");
    } finally {
      setLoading(false);
    }
  }

  async function runUploadedAnalysis() {
    if (!selectedFile) {
      setError("Please select a CSV file first.");
      return;
    }

    if (!selectedFile.name.endsWith(".csv")) {
      setError("Only CSV files are supported in this MVP.");
      return;
    }

    setError("");
    setUploadLoading(true);

    try {
      const response = await analyzeUploadedIndividualFile(selectedFile);
      setUploadedReport(response);
      saveLatestIndividualReport({
  report: response,
  ai_explanation: null,
  created_at: new Date().toISOString(),
});

saveReportToHistory({
  report: response,
  source: "upload",
  ai_explanation: null,
});
      setData(null);
    } catch (err: any) {
      setError(
        err?.response?.data?.detail ||
          "Upload analysis failed. Please check your CSV format."
      );
    } finally {
      setUploadLoading(false);
    }
  }

  const activeReport = uploadedReport || data?.report || null;

  return (
    <AppShell>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-950">
          Individual Hereditary Screening
        </h1>
        <p className="mt-2 text-slate-500">
          Upload CSV genomic data or use demo data for hereditary neurological
          disease screening.
        </p>
      </div>

      {error && (
        <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-700">
          {error}
        </div>
      )}

      <div className="grid grid-cols-2 gap-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
            <FileUp size={28} />
          </div>

          <h2 className="mt-5 text-xl font-bold text-slate-950">
            Upload Genomic CSV
          </h2>

          <p className="mt-2 text-sm leading-6 text-slate-500">
            Upload a CSV file with columns: sample_id, gene, variant_type,
            value, classification, zygosity.
          </p>

          <div className="mt-6 rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 p-6 text-center">
            <UploadCloud className="mx-auto text-indigo-600" size={36} />

            <input
              type="file"
              accept=".csv"
              onChange={(event) => {
                const file = event.target.files?.[0] || null;
                setSelectedFile(file);
              }}
              className="mt-4 block w-full text-sm text-slate-600 file:mr-4 file:rounded-lg file:border-0 file:bg-indigo-600 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-white hover:file:bg-indigo-700"
            />

            {selectedFile && (
              <p className="mt-3 text-sm font-medium text-slate-700">
                Selected: {selectedFile.name}
              </p>
            )}
          </div>

          <button
            onClick={runUploadedAnalysis}
            className="mt-6 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            {uploadLoading ? "Analyzing Uploaded File..." : "Analyze Uploaded CSV"}
          </button>
        </div>

        <div className="rounded-2xl border border-indigo-200 bg-indigo-50 p-6 shadow-sm">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-600 text-white">
            <PlayCircle size={30} />
          </div>

          <h2 className="mt-5 text-xl font-bold text-slate-950">
            Run Demo Analysis
          </h2>

          <p className="mt-2 text-sm leading-6 text-slate-600">
            Test Huntington’s Disease, Fragile X, Spinocerebellar Ataxia, and
            example recessive carrier logic using built-in sample data.
          </p>

          <button
            onClick={runDemoAnalysis}
            className="mt-6 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            {loading ? "Analyzing..." : "Run Individual Demo"}
          </button>
        </div>
      </div>

      {activeReport && (
        <div className="mt-8 space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-3">
              <AlertTriangle className="text-red-500" />
              <h2 className="text-xl font-bold text-slate-950">
                Analysis Completed
              </h2>
            </div>

            <p className="mt-2 text-sm text-slate-500">
              Sample ID: {activeReport.sample_id}
            </p>

            <div className="mt-5 grid grid-cols-4 gap-4">
              <div className="rounded-xl bg-red-50 p-4">
                <p className="text-sm text-red-700">High Priority</p>
                <h3 className="text-2xl font-bold text-red-700">
                  {activeReport.summary.high_priority}
                </h3>
              </div>

              <div className="rounded-xl bg-orange-50 p-4">
                <p className="text-sm text-orange-700">Carrier</p>
                <h3 className="text-2xl font-bold text-orange-700">
                  {activeReport.summary.carrier}
                </h3>
              </div>

              <div className="rounded-xl bg-purple-50 p-4">
                <p className="text-sm text-purple-700">Uncertain</p>
                <h3 className="text-2xl font-bold text-purple-700">
                  {activeReport.summary.uncertain}
                </h3>
              </div>

              <div className="rounded-xl bg-emerald-50 p-4">
                <p className="text-sm text-emerald-700">Negative</p>
                <h3 className="text-2xl font-bold text-emerald-700">
                  {activeReport.summary.negative}
                </h3>
              </div>
            </div>

            <div className="mt-6 flex gap-3">
              <Link
                href="/reports/latest-individual"
                className="rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
              >
                View Full Report
              </Link>

              <Link
                href="/ai-explanation"
                className="rounded-xl border border-indigo-200 px-5 py-3 text-sm font-semibold text-indigo-700 hover:bg-indigo-50"
              >
                View AI Explanation
              </Link>
            </div>
          </div>

          <FindingsTable findings={activeReport.findings} />
          <DisclaimerBanner text={activeReport.disclaimer} />
        </div>
      )}
    </AppShell>
  );
}