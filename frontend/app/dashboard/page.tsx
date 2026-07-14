"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  Dna,
  FileText,
  HelpCircle,
  ShieldCheck,
  UploadCloud,
  Users,
} from "lucide-react";

import AppShell from "@/components/AppShell";
import StatCard from "@/components/StatCard";
import RiskOverview from "@/components/RiskOverview";
import DisclaimerBanner from "@/components/DisclaimerBanner";

import {
  BackendReportDetail,
  getBackendReportsWithData,
} from "@/lib/api";

import { Summary } from "@/types/genewise";

export default function DashboardPage() {
  const [history, setHistory] = useState<BackendReportDetail[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadDashboardReports() {
      try {
        setLoading(true);
        const reports = await getBackendReportsWithData();
        setHistory(reports);
      } finally {
        setLoading(false);
      }
    }

    loadDashboardReports();
  }, []);

  const totalReports = history.length;

  const individualReports = history.filter(
    (item) => item.report_type === "individual"
  ).length;

  const coupleReports = history.filter(
    (item) => item.report_type === "couple"
  ).length;

  const aggregateSummary: Summary = history.reduce(
    (acc, item) => {
      const report: any = item.report;

      if (item.report_type === "individual") {
        acc.high_priority += report.summary?.high_priority || 0;
        acc.carrier += report.summary?.carrier || 0;
        acc.uncertain += report.summary?.uncertain || 0;
        acc.negative += report.summary?.negative || 0;
      }

      if (item.report_type === "couple") {
        acc.high_priority +=
          (report.summary?.partner_a_high_priority || 0) +
          (report.summary?.partner_b_high_priority || 0);

        acc.carrier += report.summary?.shared_risk_conditions || 0;
        acc.uncertain += report.summary?.conditions_needing_review || 0;
      }

      return acc;
    },
    {
      high_priority: 0,
      carrier: 0,
      uncertain: 0,
      negative: 0,
    }
  );

  const latestReports = history.slice(0, 4);

  if (loading) {
    return (
      <AppShell>
        <p className="text-slate-600">
          Loading dashboard from backend database...
        </p>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="mb-8 flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-950">
            Genetic Risk Overview
          </h1>

          <p className="mt-2 text-slate-500">
            Track your individual and couple genomic risk screening results.
          </p>
        </div>

        <Link
          href="/upload"
          className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
        >
          <UploadCloud size={18} />
          Upload New Data
        </Link>
      </div>

      <div className="grid grid-cols-4 gap-5">
        <StatCard
          title="Total Reports"
          value={totalReports}
          subtitle="Saved in database"
          icon={FileText}
          tone="purple"
        />

        <StatCard
          title="Individual Reports"
          value={individualReports}
          subtitle="Personal screening"
          icon={Dna}
          tone="green"
        />

        <StatCard
          title="Couple Reports"
          value={coupleReports}
          subtitle="Partner comparison"
          icon={Users}
          tone="orange"
        />

        <StatCard
          title="High Priority"
          value={aggregateSummary.high_priority}
          subtitle="Needs review"
          icon={AlertTriangle}
          tone="red"
        />
      </div>

      {history.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
            <Dna size={36} />
          </div>

          <h2 className="mt-6 text-2xl font-bold text-slate-950">
            No reports generated yet
          </h2>

          <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-600">
            Start by uploading an individual CSV file or couple CSV files. Once
            analysis is complete, your report history, risk summary, AI
            explanations, and PDF downloads will appear here.
          </p>

          <div className="mt-6 flex gap-3">
            <Link
              href="/upload"
              className="rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              Go to Upload Hub
            </Link>

            <Link
              href="/individual-screening"
              className="rounded-xl border border-indigo-200 px-5 py-3 text-sm font-semibold text-indigo-700 hover:bg-indigo-50"
            >
              Individual Screening
            </Link>

            <Link
              href="/couple-screening"
              className="rounded-xl border border-pink-200 px-5 py-3 text-sm font-semibold text-pink-700 hover:bg-pink-50"
            >
              Couple Screening
            </Link>
          </div>
        </div>
      ) : (
        <>
          <div className="mt-6 grid grid-cols-2 gap-6">
            <RiskOverview summary={aggregateSummary} />

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h3 className="text-lg font-bold text-slate-950">
                Quick Actions
              </h3>

              <p className="mt-1 text-sm text-slate-500">
                Continue building your genomic analysis workflow.
              </p>

              <div className="mt-6 grid grid-cols-2 gap-4">
                <Link
                  href="/upload"
                  className="rounded-xl border border-indigo-200 bg-indigo-50 p-5 hover:bg-indigo-100"
                >
                  <UploadCloud className="text-indigo-600" size={28} />
                  <h4 className="mt-3 font-bold text-slate-950">
                    Upload Data
                  </h4>
                  <p className="mt-1 text-sm text-slate-600">
                    Analyze new CSV files
                  </p>
                </Link>

                <Link
                  href="/reports"
                  className="rounded-xl border border-slate-200 bg-slate-50 p-5 hover:bg-slate-100"
                >
                  <FileText className="text-slate-700" size={28} />
                  <h4 className="mt-3 font-bold text-slate-950">
                    View Reports
                  </h4>
                  <p className="mt-1 text-sm text-slate-600">
                    Open report history
                  </p>
                </Link>

                <Link
                  href="/ai-explanation"
                  className="rounded-xl border border-purple-200 bg-purple-50 p-5 hover:bg-purple-100"
                >
                  <HelpCircle className="text-purple-600" size={28} />
                  <h4 className="mt-3 font-bold text-slate-950">
                    AI Explanation
                  </h4>
                  <p className="mt-1 text-sm text-slate-600">
                    Review latest explanation
                  </p>
                </Link>

                <Link
                  href="/evidence-explorer"
                  className="rounded-xl border border-emerald-200 bg-emerald-50 p-5 hover:bg-emerald-100"
                >
                  <ShieldCheck className="text-emerald-600" size={28} />
                  <h4 className="mt-3 font-bold text-slate-950">Evidence</h4>
                  <p className="mt-1 text-sm text-slate-600">See rule trace</p>
                </Link>
              </div>
            </div>
          </div>

          <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-slate-950">
                  Latest Reports
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                  Recently generated individual and couple risk reports.
                </p>
              </div>

              <Link
                href="/reports"
                className="text-sm font-semibold text-indigo-600 hover:text-indigo-800"
              >
                View all reports →
              </Link>
            </div>

            <div className="mt-6 space-y-4">
              {latestReports.map((item) => {
                const isCouple = item.report_type === "couple";

                return (
                  <div
                    key={item.id}
                    className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50 p-4"
                  >
                    <div className="flex items-center gap-4">
                      <div
                        className={`flex h-12 w-12 items-center justify-center rounded-xl ${
                          isCouple
                            ? "bg-pink-50 text-pink-600"
                            : "bg-indigo-50 text-indigo-600"
                        }`}
                      >
                        {isCouple ? <Users size={24} /> : <Dna size={24} />}
                      </div>

                      <div>
                        <h4 className="font-bold text-slate-950">
                          {item.title}
                        </h4>

                        <p className="mt-1 text-sm text-slate-500">
                          {item.source} data •{" "}
                          {item.created_at
                            ? new Date(item.created_at).toLocaleString()
                            : "No date"}
                        </p>
                      </div>
                    </div>

                    <Link
                      href={`/reports/${item.id}`}
                      className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
                    >
                      Open
                    </Link>
                  </div>
                );
              })}
            </div>
          </div>
        </>
      )}

      <div className="mt-6">
        <DisclaimerBanner
          text="This MVP uses demo/research CSV data only. Do not upload real patient genomic data. Results are for decision-support and educational purposes only, not medical diagnosis."
        />
      </div>
    </AppShell>
  );
}