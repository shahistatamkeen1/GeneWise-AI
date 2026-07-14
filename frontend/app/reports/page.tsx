"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Clock, Dna, FileText, Trash2, Users } from "lucide-react";

import AppShell from "@/components/AppShell";
import {
  BackendReportHistoryItem,
  clearBackendReports,
  deleteBackendReport,
  getBackendReportHistory,
} from "@/lib/api";

export default function ReportsPage() {
  const [history, setHistory] = useState<BackendReportHistoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadHistory() {
    try {
      setLoading(true);
      const reports = await getBackendReportHistory();
      setHistory(reports);
    } catch {
      setError("Unable to load reports from backend database.");
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(reportId: string) {
    await deleteBackendReport(reportId);
    await loadHistory();
  }

  async function handleClearAll() {
    const confirmed = window.confirm(
      "Are you sure you want to clear all saved backend reports?"
    );

    if (!confirmed) return;

    await clearBackendReports();
    await loadHistory();
  }

  useEffect(() => {
    loadHistory();
  }, []);

  const individualCount = history.filter(
    (item) => item.report_type === "individual"
  ).length;

  const coupleCount = history.filter(
    (item) => item.report_type === "couple"
  ).length;

  return (
    <AppShell>
      <div className="mb-8 flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-950">
            Reports History
          </h1>

          <p className="mt-2 text-slate-500">
            Reports are loaded from the backend SQLite database.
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

      {error && (
        <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-semibold text-red-700">
          {error}
        </div>
      )}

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
            {individualCount}
          </h3>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-pink-700">Couple Reports</p>
          <h3 className="mt-2 text-3xl font-bold text-pink-700">
            {coupleCount}
          </h3>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-emerald-700">Storage</p>
          <h3 className="mt-2 text-xl font-bold text-emerald-700">
            SQLite DB
          </h3>
        </div>
      </div>

      {loading ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          <p className="text-sm text-slate-600">Loading reports...</p>
        </div>
      ) : history.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          <FileText className="text-indigo-600" size={40} />

          <h2 className="mt-5 text-2xl font-bold text-slate-950">
            No reports saved yet
          </h2>

          <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-600">
            Run an individual or couple analysis first. Generated reports will
            be saved to the backend database and appear here.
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

                        <span className="capitalize">{item.source} data</span>

                        <span>•</span>

                        <span className="inline-flex items-center gap-1">
                          <Clock size={14} />
                          {item.created_at
                            ? new Date(item.created_at).toLocaleString()
                            : "No date"}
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