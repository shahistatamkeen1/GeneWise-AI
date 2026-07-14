"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  Dna,
  FileText,
  Info,
  ShieldCheck,
  Users,
} from "lucide-react";

import AppShell from "@/components/AppShell";
import {
  BackendReportDetail,
  getBackendReportsWithData,
} from "@/lib/api";

type EvidenceItem = {
  id: string;
  reportId: string;
  reportTitle: string;
  reportType: "individual" | "couple";
  disease: string;
  gene: string;
  inheritance: string;
  finding: string;
  riskLevel: string;
  confidence: string;
  reason: string;
  recommendation: string;
  source: string;
};

function getRiskBadge(riskLevel: string) {
  const level = riskLevel.toLowerCase();

  if (level === "high" || level === "review recommended") {
    return "bg-red-50 text-red-700 border-red-200";
  }

  if (level === "carrier") {
    return "bg-orange-50 text-orange-700 border-orange-200";
  }

  if (level === "uncertain" || level === "intermediate") {
    return "bg-purple-50 text-purple-700 border-purple-200";
  }

  return "bg-emerald-50 text-emerald-700 border-emerald-200";
}

function buildEvidenceFromHistory(
  history: BackendReportDetail[]
): EvidenceItem[] {
  const evidenceItems: EvidenceItem[] = [];

  history.forEach((item) => {
    const report: any = item.report;

    if (item.report_type === "individual") {
      report.findings?.forEach((finding: any) => {
        evidenceItems.push({
          id: `${item.id}_${finding.disease_id}`,
          reportId: item.id,
          reportTitle: item.title,
          reportType: "individual",
          disease: finding.disease,
          gene: finding.gene,
          inheritance: finding.inheritance,
          finding: finding.finding,
          riskLevel: finding.risk_level,
          confidence: finding.confidence,
          reason: finding.reason,
          recommendation: finding.recommendation,
          source: "GeneWise disease rule engine",
        });
      });
    }

    if (item.report_type === "couple") {
      report.shared_risk_conditions?.forEach((condition: any) => {
        const childRiskText = condition.child_risk
          ? Object.entries(condition.child_risk)
              .map(([key, value]) => `${key.replaceAll("_", " ")}: ${value}`)
              .join(", ")
          : "No child-risk summary available";

        evidenceItems.push({
          id: `${item.id}_${condition.disease_id}`,
          reportId: item.id,
          reportTitle: item.title,
          reportType: "couple",
          disease: condition.disease,
          gene: condition.gene,
          inheritance: condition.inheritance,
          finding: `Partner A: ${condition.partner_a_status}, Partner B: ${condition.partner_b_status}. Child risk: ${childRiskText}`,
          riskLevel: "Review Recommended",
          confidence: condition.confidence,
          reason: condition.explanation,
          recommendation: condition.recommendation,
          source: "GeneWise couple inheritance engine",
        });
      });
    }
  });

  return evidenceItems;
}

export default function EvidenceExplorerPage() {
  const [history, setHistory] = useState<BackendReportDetail[]>([]);
  const [evidence, setEvidence] = useState<EvidenceItem[]>([]);
  const [filter, setFilter] = useState<"all" | "individual" | "couple">("all");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadEvidence() {
      try {
        setLoading(true);
        const reports = await getBackendReportsWithData();
        setHistory(reports);
        setEvidence(buildEvidenceFromHistory(reports));
      } finally {
        setLoading(false);
      }
    }

    loadEvidence();
  }, []);

  const filteredEvidence =
    filter === "all"
      ? evidence
      : evidence.filter((item) => item.reportType === filter);

  const highPriorityCount = evidence.filter(
    (item) =>
      item.riskLevel.toLowerCase() === "high" ||
      item.riskLevel.toLowerCase() === "review recommended"
  ).length;

  const carrierCount = evidence.filter(
    (item) => item.riskLevel.toLowerCase() === "carrier"
  ).length;

  const uncertainCount = evidence.filter((item) =>
    ["uncertain", "intermediate"].includes(item.riskLevel.toLowerCase())
  ).length;

  if (loading) {
    return (
      <AppShell>
        <p className="text-slate-600">
          Loading evidence from backend database...
        </p>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="mb-8 flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-950">
            Evidence Explorer
          </h1>

          <p className="mt-2 text-slate-500">
            Review the rule traces, genetic findings, confidence levels, and
            recommendations behind each generated report.
          </p>
        </div>

        <Link
          href="/upload"
          className="rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
        >
          Upload New Data
        </Link>
      </div>

      {history.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
            <FileText size={36} />
          </div>

          <h2 className="mt-6 text-2xl font-bold text-slate-950">
            No evidence available yet
          </h2>

          <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-600">
            Run an individual or couple analysis first. Once reports are
            generated, this page will show the evidence and rule logic behind
            each result.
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
      ) : (
        <>
          <div className="grid grid-cols-4 gap-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <p className="text-sm text-slate-500">Evidence Items</p>
              <h3 className="mt-2 text-3xl font-bold text-slate-950">
                {evidence.length}
              </h3>
            </div>

            <div className="rounded-2xl border border-red-100 bg-red-50 p-5 shadow-sm">
              <p className="text-sm text-red-700">High / Review</p>
              <h3 className="mt-2 text-3xl font-bold text-red-700">
                {highPriorityCount}
              </h3>
            </div>

            <div className="rounded-2xl border border-orange-100 bg-orange-50 p-5 shadow-sm">
              <p className="text-sm text-orange-700">Carrier Findings</p>
              <h3 className="mt-2 text-3xl font-bold text-orange-700">
                {carrierCount}
              </h3>
            </div>

            <div className="rounded-2xl border border-purple-100 bg-purple-50 p-5 shadow-sm">
              <p className="text-sm text-purple-700">Uncertain Findings</p>
              <h3 className="mt-2 text-3xl font-bold text-purple-700">
                {uncertainCount}
              </h3>
            </div>
          </div>

          <div className="mt-6 rounded-2xl border border-indigo-200 bg-indigo-50 p-5">
            <div className="flex items-start gap-3">
              <Info className="mt-0.5 shrink-0 text-indigo-700" size={20} />

              <div>
                <h2 className="font-bold text-slate-950">
                  How to read this evidence
                </h2>

                <p className="mt-2 text-sm leading-6 text-indigo-800">
                  This page shows why each result was generated. The rule engine
                  or couple inheritance engine produces the finding first. The
                  AI explanation only explains these structured results; it does
                  not make the medical decision.
                </p>
              </div>
            </div>
          </div>

          <div className="mt-8 flex items-center justify-between">
            <h2 className="text-xl font-bold text-slate-950">
              Evidence Items
            </h2>

            <div className="flex rounded-xl border border-slate-200 bg-white p-1">
              <button
                onClick={() => setFilter("all")}
                className={`rounded-lg px-4 py-2 text-sm font-semibold ${
                  filter === "all"
                    ? "bg-indigo-600 text-white"
                    : "text-slate-600 hover:bg-slate-50"
                }`}
              >
                All
              </button>

              <button
                onClick={() => setFilter("individual")}
                className={`rounded-lg px-4 py-2 text-sm font-semibold ${
                  filter === "individual"
                    ? "bg-indigo-600 text-white"
                    : "text-slate-600 hover:bg-slate-50"
                }`}
              >
                Individual
              </button>

              <button
                onClick={() => setFilter("couple")}
                className={`rounded-lg px-4 py-2 text-sm font-semibold ${
                  filter === "couple"
                    ? "bg-indigo-600 text-white"
                    : "text-slate-600 hover:bg-slate-50"
                }`}
              >
                Couple
              </button>
            </div>
          </div>

          <div className="mt-5 space-y-5">
            {filteredEvidence.map((item) => (
              <div
                key={item.id}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
              >
                <div className="flex items-start justify-between gap-6">
                  <div className="flex gap-4">
                    <div
                      className={`flex h-12 w-12 items-center justify-center rounded-xl ${
                        item.reportType === "couple"
                          ? "bg-pink-50 text-pink-600"
                          : "bg-indigo-50 text-indigo-600"
                      }`}
                    >
                      {item.reportType === "couple" ? (
                        <Users size={24} />
                      ) : (
                        <Dna size={24} />
                      )}
                    </div>

                    <div>
                      <h3 className="text-xl font-bold text-slate-950">
                        {item.disease}
                      </h3>

                      <p className="mt-1 text-sm text-slate-500">
                        {item.gene} • {item.inheritance} • {item.reportType}{" "}
                        report
                      </p>
                    </div>
                  </div>

                  <span
                    className={`rounded-full border px-3 py-1 text-xs font-semibold ${getRiskBadge(
                      item.riskLevel
                    )}`}
                  >
                    {item.riskLevel}
                  </span>
                </div>

                <div className="mt-6 grid grid-cols-3 gap-4">
                  <div className="rounded-xl bg-slate-50 p-4">
                    <p className="text-sm text-slate-500">Finding</p>
                    <p className="mt-2 text-sm font-semibold leading-6 text-slate-950">
                      {item.finding}
                    </p>
                  </div>

                  <div className="rounded-xl bg-slate-50 p-4">
                    <p className="text-sm text-slate-500">Confidence</p>
                    <p className="mt-2 text-sm font-semibold text-slate-950">
                      {item.confidence}
                    </p>
                  </div>

                  <div className="rounded-xl bg-slate-50 p-4">
                    <p className="text-sm text-slate-500">Source Engine</p>
                    <p className="mt-2 text-sm font-semibold text-slate-950">
                      {item.source}
                    </p>
                  </div>
                </div>

                <div className="mt-5 rounded-xl bg-indigo-50 p-5">
                  <div className="flex items-start gap-3">
                    <ShieldCheck
                      className="mt-0.5 shrink-0 text-indigo-700"
                      size={19}
                    />

                    <div>
                      <h4 className="font-bold text-slate-950">
                        Rule / Reason Triggered
                      </h4>

                      <p className="mt-2 text-sm leading-7 text-slate-700">
                        {item.reason}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-5 rounded-xl bg-emerald-50 p-5">
                  <div className="flex items-start gap-3">
                    <AlertTriangle
                      className="mt-0.5 shrink-0 text-emerald-700"
                      size={19}
                    />

                    <div>
                      <h4 className="font-bold text-slate-950">
                        Recommendation
                      </h4>

                      <p className="mt-2 text-sm leading-7 text-slate-700">
                        {item.recommendation}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                  <p className="text-sm text-slate-500">
                    From: {item.reportTitle}
                  </p>

                  <Link
                    href={`/reports/${item.reportId}`}
                    className="text-sm font-semibold text-indigo-600 hover:text-indigo-800"
                  >
                    Open Source Report →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </AppShell>
  );
}