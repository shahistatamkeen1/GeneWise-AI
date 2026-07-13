import Link from "next/link";
import { Finding } from "@/types/genewise";

type FindingsTableProps = {
  findings: Finding[];
};

function getRiskBadge(riskLevel: string) {
  const level = riskLevel.toLowerCase();

  if (level === "high") {
    return "bg-red-50 text-red-700";
  }

  if (level === "carrier") {
    return "bg-orange-50 text-orange-700";
  }

  if (level === "uncertain" || level === "intermediate") {
    return "bg-purple-50 text-purple-700";
  }

  return "bg-emerald-50 text-emerald-700";
}

export default function FindingsTable({ findings }: FindingsTableProps) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <h3 className="text-lg font-bold text-slate-950">Top Findings</h3>

      <div className="mt-5 divide-y divide-slate-100">
        {findings.map((finding) => (
          <div
            key={finding.disease_id}
            className="grid grid-cols-12 items-center gap-4 py-4"
          >
            <div className="col-span-5">
              <h4 className="font-semibold text-slate-950">
                {finding.disease}
              </h4>
              <p className="text-sm text-slate-500">
                {finding.gene} • {finding.variant_type}
              </p>
            </div>

            <div className="col-span-3 text-sm text-slate-600">
              {finding.finding}
            </div>

            <div className="col-span-2">
              <span
                className={`rounded-full px-3 py-1 text-xs font-semibold ${getRiskBadge(
                  finding.risk_level
                )}`}
              >
                {finding.risk_level}
              </span>
            </div>

            <div className="col-span-2 text-right">
              <Link
                href={`/reports/${finding.disease_id}`}
                className="text-sm font-medium text-indigo-600 hover:text-indigo-800"
              >
                View Details →
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}