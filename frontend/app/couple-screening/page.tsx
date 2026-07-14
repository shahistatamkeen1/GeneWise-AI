"use client";

import { useState } from "react";
import { Heart, PlayCircle, UploadCloud, Users } from "lucide-react";

import AppShell from "@/components/AppShell";
import DisclaimerBanner from "@/components/DisclaimerBanner";
import Link from "next/link";
import {
  saveLatestCoupleReport,
  saveReportToHistory,
} from "@/lib/reportStorage";

import {
  analyzeUploadedCoupleFiles,
  getDemoCoupleReport,
} from "@/lib/api";

import { CoupleReport } from "@/types/genewise";

export default function CoupleScreeningPage() {
  const [report, setReport] = useState<CoupleReport | null>(null);
  const [partnerAFile, setPartnerAFile] = useState<File | null>(null);
  const [partnerBFile, setPartnerBFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [demoLoading, setDemoLoading] = useState(false);
  const [error, setError] = useState("");

  async function runDemoCoupleAnalysis() {
    setError("");
    setDemoLoading(true);

    try {
      const response = await getDemoCoupleReport();
      setReport(response.report);
      saveLatestCoupleReport({
  report: response.report,
  created_at: new Date().toISOString(),
});

saveReportToHistory({
  report: response.report,
  source: "demo",
});
    } catch {
      setError("Unable to run couple demo. Please check backend server.");
    } finally {
      setDemoLoading(false);
    }
  }

  async function runUploadedCoupleAnalysis() {
    if (!partnerAFile || !partnerBFile) {
      setError("Please select both Partner A and Partner B CSV files.");
      return;
    }

    if (!partnerAFile.name.endsWith(".csv") || !partnerBFile.name.endsWith(".csv")) {
      setError("Only CSV files are supported in this MVP.");
      return;
    }

    setError("");
    setLoading(true);

    try {
      const response = await analyzeUploadedCoupleFiles(
        partnerAFile,
        partnerBFile
      );
      setReport(response);
      saveLatestCoupleReport({
  report: response,
  created_at: new Date().toISOString(),
});

saveReportToHistory({
  report: response,
  source: "upload",
  ai_explanation: null,
});
    } catch (err: any) {
      setError(
        err?.response?.data?.detail ||
          "Couple analysis failed. Please check both CSV file formats."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <AppShell>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-950">
          Couple Preconception Screening
        </h1>
        <p className="mt-2 text-slate-500">
          Upload two CSV files and compare disease-specific inheritance risk.
        </p>
      </div>

      {error && (
        <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-700">
          {error}
        </div>
      )}

      <div className="grid grid-cols-2 gap-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-pink-50 text-pink-600">
            <Users size={28} />
          </div>

          <h2 className="mt-5 text-xl font-bold text-slate-950">
            Upload Partner Files
          </h2>

          <p className="mt-2 text-sm leading-6 text-slate-500">
            Upload Partner A and Partner B CSV files with the same required
            columns used in individual screening.
          </p>

          <div className="mt-6 grid grid-cols-2 gap-4">
            <div className="rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 p-5 text-center">
              <UploadCloud className="mx-auto text-indigo-600" size={30} />
              <p className="mt-3 text-sm font-semibold text-slate-700">
                Partner A
              </p>

              <input
                type="file"
                accept=".csv"
                onChange={(event) => {
                  const file = event.target.files?.[0] || null;
                  setPartnerAFile(file);
                }}
                className="mt-4 block w-full text-xs text-slate-600 file:mr-2 file:rounded-lg file:border-0 file:bg-indigo-600 file:px-3 file:py-2 file:text-xs file:font-semibold file:text-white"
              />

              {partnerAFile && (
                <p className="mt-2 break-all text-xs text-slate-600">
                  {partnerAFile.name}
                </p>
              )}
            </div>

            <div className="rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 p-5 text-center">
              <UploadCloud className="mx-auto text-pink-600" size={30} />
              <p className="mt-3 text-sm font-semibold text-slate-700">
                Partner B
              </p>

              <input
                type="file"
                accept=".csv"
                onChange={(event) => {
                  const file = event.target.files?.[0] || null;
                  setPartnerBFile(file);
                }}
                className="mt-4 block w-full text-xs text-slate-600 file:mr-2 file:rounded-lg file:border-0 file:bg-pink-600 file:px-3 file:py-2 file:text-xs file:font-semibold file:text-white"
              />

              {partnerBFile && (
                <p className="mt-2 break-all text-xs text-slate-600">
                  {partnerBFile.name}
                </p>
              )}
            </div>
          </div>

          <button
            onClick={runUploadedCoupleAnalysis}
            className="mt-6 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            {loading ? "Analyzing Uploaded Files..." : "Analyze Couple CSV Files"}
          </button>
        </div>

        <div className="rounded-2xl border border-indigo-200 bg-indigo-50 p-6 shadow-sm">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-600 text-white">
            <PlayCircle size={30} />
          </div>

          <h2 className="mt-5 text-xl font-bold text-slate-950">
            Run Couple Demo
          </h2>

          <p className="mt-2 text-sm leading-6 text-slate-600">
            Test shared carrier findings, autosomal dominant risk, and child
            inheritance-risk logic using built-in sample couple data.
          </p>

          <button
            onClick={runDemoCoupleAnalysis}
            className="mt-6 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            {demoLoading ? "Running Demo..." : "Run Couple Demo"}
          </button>
        </div>
      </div>

      {report && (
        <div className="mt-8 space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-3">
              <Heart className="text-pink-500" />
              <h2 className="text-xl font-bold text-slate-950">
                Couple Analysis Completed
              </h2>
            </div>

            <p className="mt-2 text-sm text-slate-500">
              Partner A: {report.partner_a_sample_id} • Partner B:{" "}
              {report.partner_b_sample_id}
            </p>

            <div className="mt-5">
  <Link
    href="/reports/latest-couple"
    className="inline-flex rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
  >
    View Full Couple Report
  </Link>
</div>

            <div className="mt-6 grid grid-cols-4 gap-4">
              <div className="rounded-xl bg-indigo-50 p-4">
                <p className="text-sm text-indigo-700">
                  Shared Risk Conditions
                </p>
                <h3 className="text-2xl font-bold text-indigo-700">
                  {report.summary.shared_risk_conditions}
                </h3>
              </div>

              <div className="rounded-xl bg-red-50 p-4">
                <p className="text-sm text-red-700">Partner A High Priority</p>
                <h3 className="text-2xl font-bold text-red-700">
                  {report.summary.partner_a_high_priority}
                </h3>
              </div>

              <div className="rounded-xl bg-orange-50 p-4">
                <p className="text-sm text-orange-700">Partner B High Priority</p>
                <h3 className="text-2xl font-bold text-orange-700">
                  {report.summary.partner_b_high_priority}
                </h3>
              </div>

              <div className="rounded-xl bg-purple-50 p-4">
                <p className="text-sm text-purple-700">Needs Review</p>
                <h3 className="text-2xl font-bold text-purple-700">
                  {report.summary.conditions_needing_review}
                </h3>
              </div>
            </div>
          </div>

          {report.shared_risk_conditions.map((condition) => (
            <div
              key={condition.disease_id}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-xl font-bold text-slate-950">
                    {condition.disease}
                  </h3>
                  <p className="mt-1 text-sm text-slate-500">
                    {condition.gene} • {condition.inheritance}
                  </p>
                </div>

                <span className="rounded-full bg-red-50 px-3 py-1 text-xs font-semibold text-red-700">
                  Review Recommended
                </span>
              </div>

              <div className="mt-6 grid grid-cols-3 gap-4">
                {Object.entries(condition.child_risk).map(([key, value]) => (
                  <div key={key} className="rounded-xl bg-slate-50 p-4">
                    <p className="text-sm capitalize text-slate-500">
                      {key.replaceAll("_", " ")}
                    </p>
                    <h4 className="mt-1 text-lg font-bold text-slate-950">
                      {String(value)}
                    </h4>
                  </div>
                ))}
              </div>

              <p className="mt-5 text-sm leading-6 text-slate-600">
                {condition.explanation}
              </p>

              <p className="mt-3 text-sm font-medium text-indigo-700">
                {condition.recommendation}
              </p>
            </div>
          ))}

          <DisclaimerBanner text={report.disclaimer} />
        </div>
      )}
    </AppShell>
  );
}