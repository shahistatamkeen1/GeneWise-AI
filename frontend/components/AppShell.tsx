import Sidebar from "@/components/Sidebar";
import Header from "@/components/Header";

type AppShellProps = {
  children: React.ReactNode;
};

export default function AppShell({ children }: AppShellProps) {
  return (
    <div className="min-h-screen bg-slate-50">
      <Sidebar />
      <main className="ml-72 min-h-screen">
        <Header />
        <div className="p-8">{children}</div>
      </main>
    </div>
  );
}