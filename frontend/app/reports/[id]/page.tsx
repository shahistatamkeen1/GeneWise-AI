"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { Download } from "lucide-react";
import ReactMarkdown from "react-markdown";

import AppShell from "@/components/AppShell";
import FindingsTable from "@/components/FindingsTable";
import DisclaimerBanner from "@/components/DisclaimerBanner";

import {
  downloadReportPdf,
  generateAiExplanationForReport,
  getBackendReportById,
  getBackendReportHistory,
  getDemoCoupleReport,
  getDemoIndividualReport,
  updateBackendReportAiExplanation,
} from "@/lib/api";

import { saveLatestAiExplanation } from "@/lib/reportStorage";

export default function ReportDetailsPage() {
  const params = useParams();
  const id = String(params.id);

  const [data, setData] = useState<any>(null);
  const [notFound, setNotFound] = useState(false);
  const [aiExplanation, setAiExplanation] = useState<any>(null);
  const [aiLoading, setAiLoading] = useState(false);

  useEffect(() => {
    async function loadReport() {
      try {
        setNotFound(false);
        setAiExplanation(null);

        if (id === "latest-individual" || id === "latest-couple") {
          const history = await getBackendReportHistory();

          const desiredType =
            id === "latest-individual" ? "individual" : "couple";

          const latest = history.find(
            (item) => item.report_type === desiredType
          );

          if (!latest) {
            setNotFound(true);
            return;
          }

          const detail = await getBackendReportById(latest.id);
          setData(detail);
          return;
        }

        if (id === "couple-demo") {
          const response = await getDemoCoupleReport();

          setData({
            id: "couple-demo",
            report_type: "couple",
            title: "Demo Couple Report",
            source: "demo",
            created_at: new Date().toISOString(),
            report: response.report,
            ai_explanation: null,
          });

          return;
        }

        if (id === "individual-demo") {
          const response = await getDemoIndividualReport();

          setData({
            id: "individual-demo",
            report_type: "individual",
            title: "Demo Individual Report",
            source: "demo",
            created_at: new Date().toISOString(),
            report: response.report,
            ai_explanation: response.ai_explanation,
          });

          return;
        }

        const detail = await getBackendReportById(id);
        setData(detail);
      } catch {
        setNotFound(true);
      }
    }

    loadReport();
  }, [id]);

  async function handleDownloadPdf() {
    if (!data?.report) return;

    const explanationForPdf = aiExplanation || data.ai_explanation || null;

    await downloadReportPdf(data.report, explanationForPdf);
  }

  async function handleGenerateAiExplanation() {
    if (!data?.report) return;

    setAiLoading(true);

    try {
      const response = await generateAiExplanationForReport(data.report);
setAiExplanation(response);

if (
  data.id &&
  data.id !== "individual-demo" &&
  data.id !== "couple-demo" &&
  data.id !== "latest-individual" &&
  data.id !== "latest-couple"
) {
  await updateBackendReportAiExplanation(data.id, response);

  setData((prev: any) => ({
    ...prev,
    ai_explanation: response,
  }));
}

      const reportType =
        data.report.report_type === "couple" ? "couple" : "individual";

      saveLatestAiExplanation({
        report_type: reportType,
        title:
          reportType === "couple"
            ? "Couple Genomic Risk AI Explanation"
            : "Individual Genomic Risk AI Explanation",
        ai_explanation: response.ai_explanation,
        safety_note: response.safety_note,
        source: response.source,
        created_at: new Date().toISOString(),
      });
    } finally {
      setAiLoading(false);
    }
  }

  if (notFound) {
    return (
      <AppShell>
        <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          <h1 className="text-2xl font-bold text-slate-950">
            No report found
          </h1>

          <p className="mt-3 text-slate-600">
            Please run an individual or couple analysis first.
          </p>

          <div className="mt-6 flex gap-3">
            <Link
              href="/upload"
              className="rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              Go to Upload Hub
            </Link>

            <Link
              href="/reports"
              className="rounded-xl border border-indigo-200 px-5 py-3 text-sm font-semibold text-indigo-700 hover:bg-indigo-50"
            >
              View Reports
            </Link>
          </div>
        </div>
      </AppShell>
    );
  }

  if (!data) {
    return (
      <AppShell>
        <p className="text-slate-600">Loading report from backend database...</p>
      </AppShell>
    );
  }

  const report = data.report;

  const displayedAiExplanation = aiExplanation || data.ai_explanation || null;

  const aiBlock = displayedAiExplanation && (
    <div className="rounded-2xl border border-indigo-200 bg-indigo-50 p-6">
      <div className="mb-5 flex items-center justify-between">
        <h2 className="text-xl font-bold text-slate-950">AI Explanation</h2>

        <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-indigo-700">
          Source: {displayedAiExplanation.source || "saved"}
        </span>
      </div>

      <ReactMarkdown
        components={{
          h1: ({ children }) => (
            <h1 className="mb-3 mt-5 text-2xl font-bold text-slate-950">
              {children}
            </h1>
          ),
          h2: ({ children }) => (
            <h2 className="mb-3 mt-5 text-lg font-bold text-slate-950">
              {children}
            </h2>
          ),
          h3: ({ children }) => (
            <h3 className="mb-2 mt-4 text-base font-semibold text-slate-900">
              {children}
            </h3>
          ),
          p: ({ children }) => (
            <p className="mb-3 text-sm leading-7 text-slate-700">
              {children}
            </p>
          ),
          ul: ({ children }) => (
            <ul className="mb-4 ml-5 list-disc space-y-2 text-sm text-slate-700">
              {children}
            </ul>
          ),
          ol: ({ children }) => (
            <ol className="mb-4 ml-5 list-decimal space-y-2 text-sm text-slate-700">
              {children}
            </ol>
          ),
          li: ({ children }) => <li className="leading-7">{children}</li>,
          strong: ({ children }) => (
            <strong className="font-semibold text-slate-950">
              {children}
            </strong>
          ),
        }}
      >
        {displayedAiExplanation.ai_explanation}
      </ReactMarkdown>

      {displayedAiExplanation.safety_note && (
        <div className="mt-5 rounded-xl bg-white p-4 text-xs leading-6 text-indigo-700">
          {displayedAiExplanation.safety_note}
        </div>
      )}
    </div>
  );

  if (report.report_type === "couple") {
    return (
      <AppShell>
        <div className="mb-8 flex items-start justify-between gap-6">
          <div>
            <h1 className="text-3xl font-bold text-slate-950">
              Couple Genomic Risk Report
            </h1>

            <p className="mt-2 text-slate-500">
              Partner A: {report.partner_a_sample_id} • Partner B:{" "}
              {report.partner_b_sample_id}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handleGenerateAiExplanation}
              disabled={aiLoading}
              className="inline-flex items-center gap-2 rounded-xl border border-indigo-200 px-5 py-3 text-sm font-semibold text-indigo-700 hover:bg-indigo-50 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {aiLoading ? "Generating..." : "Generate AI Explanation"}
            </button>

            <button
              onClick={handleDownloadPdf}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              <Download size={18} />
              Download PDF
            </button>

            <span className="rounded-full bg-indigo-50 px-4 py-2 text-sm font-semibold text-indigo-700">
              Completed
            </span>
          </div>
        </div>

        <div className="grid grid-cols-4 gap-4">
          <div className="rounded-xl bg-indigo-50 p-5">
            <p className="text-sm text-indigo-700">Shared Risk Conditions</p>
            <h3 className="mt-2 text-3xl font-bold text-indigo-700">
              {report.summary.shared_risk_conditions}
            </h3>
          </div>

          <div className="rounded-xl bg-red-50 p-5">
            <p className="text-sm text-red-700">Partner A High Priority</p>
            <h3 className="mt-2 text-3xl font-bold text-red-700">
              {report.summary.partner_a_high_priority}
            </h3>
          </div>

          <div className="rounded-xl bg-orange-50 p-5">
            <p className="text-sm text-orange-700">Partner B High Priority</p>
            <h3 className="mt-2 text-3xl font-bold text-orange-700">
              {report.summary.partner_b_high_priority}
            </h3>
          </div>

          <div className="rounded-xl bg-purple-50 p-5">
            <p className="text-sm text-purple-700">Needs Review</p>
            <h3 className="mt-2 text-3xl font-bold text-purple-700">
              {report.summary.conditions_needing_review}
            </h3>
          </div>
        </div>

        <div className="mt-8 space-y-6">
          {report.shared_risk_conditions.map((condition: any) => (
            <div
              key={condition.disease_id}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <div className="flex items-start justify-between gap-6">
                <div>
                  <h2 className="text-2xl font-bold text-slate-950">
                    {condition.disease}
                  </h2>

                  <p className="mt-1 text-sm text-slate-500">
                    {condition.gene} • {condition.inheritance}
                  </p>
                </div>

                <span className="rounded-full bg-red-50 px-3 py-1 text-xs font-semibold text-red-700">
                  Review Recommended
                </span>
              </div>

              <div className="mt-6 grid grid-cols-3 gap-4">
                {Object.entries(condition.child_risk || {}).map(
                  ([key, value]) => (
                    <div key={key} className="rounded-xl bg-slate-50 p-5">
                      <p className="text-sm capitalize text-slate-500">
                        {key.replaceAll("_", " ")}
                      </p>

                      <h3 className="mt-2 text-2xl font-bold text-slate-950">
                        {String(value)}
                      </h3>
                    </div>
                  )
                )}
              </div>

              <div className="mt-6 rounded-xl bg-indigo-50 p-5">
                <h3 className="font-bold text-slate-950">
                  Plain-language explanation
                </h3>

                <p className="mt-3 text-sm leading-7 text-slate-700">
                  {condition.explanation}
                </p>
              </div>

              <p className="mt-4 text-sm font-semibold text-indigo-700">
                {condition.recommendation}
              </p>
            </div>
          ))}

          {aiBlock}

          <DisclaimerBanner text={report.disclaimer} />
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="mb-8 flex items-start justify-between gap-6">
        <div>
          <h1 className="text-3xl font-bold text-slate-950">
            Individual Genomic Risk Report
          </h1>

          <p className="mt-2 text-slate-500">
            Sample ID: {report.sample_id} • Report Type: {report.report_type}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleGenerateAiExplanation}
            disabled={aiLoading}
            className="inline-flex items-center gap-2 rounded-xl border border-indigo-200 px-5 py-3 text-sm font-semibold text-indigo-700 hover:bg-indigo-50 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {aiLoading ? "Generating..." : "Generate AI Explanation"}
          </button>

          <button
            onClick={handleDownloadPdf}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            <Download size={18} />
            Download PDF
          </button>

          <span className="rounded-full bg-indigo-50 px-4 py-2 text-sm font-semibold text-indigo-700">
            Completed
          </span>
        </div>
      </div>

      <div className="mb-6 grid grid-cols-4 gap-4">
        <div className="rounded-xl bg-red-50 p-5">
          <p className="text-sm text-red-700">High Priority</p>
          <h3 className="mt-2 text-3xl font-bold text-red-700">
            {report.summary.high_priority}
          </h3>
        </div>

        <div className="rounded-xl bg-orange-50 p-5">
          <p className="text-sm text-orange-700">Carrier</p>
          <h3 className="mt-2 text-3xl font-bold text-orange-700">
            {report.summary.carrier}
          </h3>
        </div>

        <div className="rounded-xl bg-purple-50 p-5">
          <p className="text-sm text-purple-700">Uncertain</p>
          <h3 className="mt-2 text-3xl font-bold text-purple-700">
            {report.summary.uncertain}
          </h3>
        </div>

        <div className="rounded-xl bg-emerald-50 p-5">
          <p className="text-sm text-emerald-700">Negative</p>
          <h3 className="mt-2 text-3xl font-bold text-emerald-700">
            {report.summary.negative}
          </h3>
        </div>
      </div>

      <div className="space-y-6">
        <FindingsTable findings={report.findings} />

        {aiBlock}

        <DisclaimerBanner text={report.disclaimer} />
      </div>
    </AppShell>
  );
}