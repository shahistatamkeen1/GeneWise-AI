"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  Brain,
  Dna,
  FileText,
  HeartHandshake,
  Home,
  Settings,
  UploadCloud,
  Users,
} from "lucide-react";

const navItems = [
  { label: "Dashboard", icon: Home, href: "/dashboard" },
  { label: "Individual Screening", icon: Dna, href: "/individual-screening" },
  { label: "Couple Screening", icon: Users, href: "/couple-screening" },
  { label: "Upload Data", icon: UploadCloud, href: "/upload" },
  { label: "Reports", icon: FileText, href: "/reports" },
  { label: "AI Explanations", icon: Brain, href: "/ai-explanation" },
  { label: "Evidence Explorer", icon: BarChart3, href: "/evidence-explorer" },
  { label: "Settings", icon: Settings, href: "/settings" },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="fixed left-0 top-0 h-screen w-72 border-r border-slate-200 bg-white px-5 py-6">
      <div className="mb-8 flex items-center gap-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-600 text-white">
          <Dna size={28} />
        </div>
        <div>
          <h1 className="text-xl font-bold text-slate-950">GeneWise AI</h1>
          <p className="text-xs text-slate-500">Understand. Prevent. Empower.</p>
        </div>
      </div>

      <nav className="space-y-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active =
            pathname === item.href || pathname.startsWith(`${item.href}/`);

          return (
            <Link
              key={item.label}
              href={item.href}
              className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
                active
                  ? "bg-indigo-50 text-indigo-700"
                  : "text-slate-600 hover:bg-slate-50 hover:text-slate-950"
              }`}
            >
              <Icon size={19} />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="absolute bottom-6 left-5 right-5 rounded-2xl bg-gradient-to-br from-indigo-50 to-purple-50 p-4">
        <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white">
          <HeartHandshake size={20} />
        </div>
        <h3 className="text-sm font-semibold text-slate-950">
          Genetic Counselor Support
        </h3>
        <p className="mt-2 text-xs leading-5 text-slate-600">
          Review high-risk results with a qualified professional.
        </p>

        <Link
          href="/settings"
          className="mt-4 block w-full rounded-xl bg-indigo-600 px-4 py-2 text-center text-sm font-semibold text-white hover:bg-indigo-700"
        >
          Request Review
        </Link>
      </div>
    </aside>
  );
}