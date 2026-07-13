"use client";

import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import { Summary } from "@/types/genewise";

type RiskOverviewProps = {
  summary: Summary;
};

export default function RiskOverview({ summary }: RiskOverviewProps) {
  const data = [
    { name: "High Risk", value: summary.high_priority, color: "#ef4444" },
    { name: "Carrier", value: summary.carrier, color: "#f97316" },
    { name: "Uncertain", value: summary.uncertain, color: "#7c3aed" },
    { name: "Negative", value: summary.negative, color: "#22c55e" },
  ];

  const total = data.reduce((sum, item) => sum + item.value, 0);

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <h3 className="text-lg font-bold text-slate-950">Risk Overview</h3>
      <p className="mt-1 text-sm text-slate-500">
        Summary of hereditary disease risk based on demo genomic data
      </p>

      <div className="mt-6 grid grid-cols-2 gap-6">
        <div className="relative h-64">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                innerRadius={68}
                outerRadius={95}
                paddingAngle={2}
                dataKey="value"
              >
                {data.map((entry) => (
                  <Cell key={entry.name} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>

          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-3xl font-bold text-slate-950">{total}</span>
            <span className="text-sm text-slate-500">Total Conditions</span>
          </div>
        </div>

        <div className="flex flex-col justify-center space-y-4">
          {data.map((item) => (
            <div key={item.name} className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span
                  className="h-3 w-3 rounded-full"
                  style={{ backgroundColor: item.color }}
                />
                <span className="text-sm font-medium text-slate-700">
                  {item.name}
                </span>
              </div>
              <span className="text-sm font-semibold text-slate-950">
                {item.value}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}