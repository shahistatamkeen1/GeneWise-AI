"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Clock,
  Dna,
  FileText,
  Trash2,
  Users,
} from "lucide-react";

import AppShell from "@/components/AppShell";
import {
  clearReportHistory,
  deleteReportFromHistory,
  getReportHistory,
  StoredReportHistoryItem,
} from "@/lib/reportStorage";

export default function ReportsPage() {
  const [history, setHistory] = useState<StoredReportHistoryItem[]>([]);

  function loadHistory() {
    const reports = getReportHistory();
    setHistory(reports);
  }

  function handleDelete(reportId: string) {
    deleteReportFromHistory(reportId);
    loadHistory();
  }

  function handleClearAll() {
    clearReportHistory();
    loadHistory();
  }

  useEffect(() => {
    loadHistory();
  }, []);

  return (
    <AppShell>
      <div className="mb-8 flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-950">
            Reports History
          </h1>

          <p className="mt-2 text-slate-500">
            View all individual and couple genomic risk reports generated in
            this browser session.
          </p>
        </div>

        {history.length > 0 && (
          <button
            onClick={handleClearAll}
            className="inline-flex items-center gap-2 rounded-xl border border-red-200 px-5 py-3 text-sm font-semibold text-red-700 hover:bg-red-50"
          >
            <Trash2 size={17} />
            Clear All
          </button>
        )}
      </div>

      <div className="mb-8 grid grid-cols-4 gap-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Total Reports</p>
          <h3 className="mt-2 text-3xl font-bold text-slate-950">
            {history.length}
          </h3>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-indigo-700">Individual Reports</p>
          <h3 className="mt-2 text-3xl font-bold text-indigo-700">
            {history.filter((item) => item.report_type === "individual").length}
          </h3>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-pink-700">Couple Reports</p>
          <h3 className="mt-2 text-3xl font-bold text-pink-700">
            {history.filter((item) => item.report_type === "couple").length}
          </h3>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-emerald-700">Storage</p>
          <h3 className="mt-2 text-xl font-bold text-emerald-700">
            Local
          </h3>
        </div>
      </div>

      <div className="mb-8 grid grid-cols-2 gap-6">
        <Link
          href="/reports/latest-individual"
          className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm hover:border-indigo-300"
        >
          <Dna className="text-indigo-600" size={34} />

          <h2 className="mt-5 text-xl font-bold text-slate-950">
            Latest Individual Report
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            Open the most recent individual screening result.
          </p>
        </Link>

        <Link
          href="/reports/latest-couple"
          className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm hover:border-pink-300"
        >
          <Users className="text-pink-600" size={34} />

          <h2 className="mt-5 text-xl font-bold text-slate-950">
            Latest Couple Report
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            Open the most recent couple screening result.
          </p>
        </Link>
      </div>

      {history.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          <FileText className="text-indigo-600" size={40} />

          <h2 className="mt-5 text-2xl font-bold text-slate-950">
            No reports generated yet
          </h2>

          <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-600">
            Run an individual or couple analysis first. Generated reports will
            appear here automatically.
          </p>

          <div className="mt-6 flex gap-3">
            <Link
              href="/individual-screening"
              className="rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              Run Individual Screening
            </Link>

            <Link
              href="/couple-screening"
              className="rounded-xl border border-indigo-200 px-5 py-3 text-sm font-semibold text-indigo-700 hover:bg-indigo-50"
            >
              Run Couple Screening
            </Link>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {history.map((item) => {
            const isCouple = item.report_type === "couple";

            return (
              <div
                key={item.id}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
              >
                <div className="flex items-start justify-between gap-6">
                  <div className="flex gap-4">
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
                      <h2 className="text-lg font-bold text-slate-950">
                        {item.title}
                      </h2>

                      <div className="mt-2 flex flex-wrap items-center gap-3 text-sm text-slate-500">
                        <span className="capitalize">
                          {item.report_type} report
                        </span>

                        <span>•</span>

                        <span className="capitalize">
                          {item.source} data
                        </span>

                        <span>•</span>

                        <span className="inline-flex items-center gap-1">
                          <Clock size={14} />
                          {new Date(item.created_at).toLocaleString()}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <Link
                      href={`/reports/${item.id}`}
                      className="rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
                    >
                      View Report
                    </Link>

                    <button
                      onClick={() => handleDelete(item.id)}
                      className="rounded-xl border border-red-200 px-4 py-3 text-sm font-semibold text-red-700 hover:bg-red-50"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </AppShell>
  );
}