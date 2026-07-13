import { LucideIcon } from "lucide-react";

type StatCardProps = {
  title: string;
  value: number;
  subtitle: string;
  icon: LucideIcon;
  tone: "red" | "orange" | "purple" | "green";
};

const toneStyles = {
  red: "bg-red-50 text-red-600",
  orange: "bg-orange-50 text-orange-600",
  purple: "bg-purple-50 text-purple-600",
  green: "bg-emerald-50 text-emerald-600",
};

export default function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  tone,
}: StatCardProps) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-slate-600">{title}</p>
          <h3 className="mt-3 text-3xl font-bold text-slate-950">{value}</h3>
          <p className={`mt-1 text-sm font-medium ${toneStyles[tone].split(" ")[1]}`}>
            {subtitle}
          </p>
        </div>

        <div
          className={`flex h-12 w-12 items-center justify-center rounded-full ${toneStyles[tone]}`}
        >
          <Icon size={24} />
        </div>
      </div>
    </div>
  );
}