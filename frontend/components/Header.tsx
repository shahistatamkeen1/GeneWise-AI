import { Bell, ShieldCheck } from "lucide-react";

export default function Header() {
  return (
    <header className="flex items-center justify-between border-b border-slate-200 bg-white px-8 py-4">
      <div>
        <p className="text-sm text-slate-500">Welcome back,</p>
        <h2 className="text-2xl font-bold text-slate-950">Shahista 👋</h2>
      </div>

      <div className="flex items-center gap-5">
        <div className="flex items-center gap-2 rounded-full bg-emerald-50 px-4 py-2 text-sm font-medium text-emerald-700">
          <ShieldCheck size={18} />
          Your demo data is secure
        </div>

        <button className="relative rounded-full border border-slate-200 p-2">
          <Bell size={20} />
          <span className="absolute right-1 top-1 h-2.5 w-2.5 rounded-full bg-red-500" />
        </button>

        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-600 font-bold text-white">
            S
          </div>
          <span className="text-sm font-semibold text-slate-700">Shahista</span>
        </div>
      </div>
    </header>
  );
}