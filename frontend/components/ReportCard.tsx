import { FileText } from "lucide-react";

export default function ReportCard() {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-bold text-slate-950">
          Latest Individual Report
        </h3>
        <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
          Completed
        </span>
      </div>

      <div className="mt-6 flex items-center gap-6">
        <div className="flex h-28 w-28 items-center justify-center rounded-3xl bg-indigo-50 text-indigo-600">
          <FileText size={48} />
        </div>

        <div className="space-y-2 text-sm">
          <p>
            <span className="font-semibold text-slate-950">Report ID:</span>{" "}
            IND-DEMO-001
          </p>
          <p>
            <span className="font-semibold text-slate-950">Data Type:</span>{" "}
            CSV + Repeat Analysis
          </p>
          <p>
            <span className="font-semibold text-slate-950">Genome Build:</span>{" "}
            Demo Dataset
          </p>
          <p>
            <span className="font-semibold text-slate-950">Status:</span>{" "}
            Completed
          </p>
        </div>
      </div>

      <button className="mt-6 w-full rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white hover:bg-indigo-700">
        View Full Report →
      </button>
    </div>
  );
}