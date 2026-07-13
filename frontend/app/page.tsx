import Link from "next/link";
import {
  ArrowRight,
  Brain,
  CheckCircle2,
  Dna,
  FileText,
  HeartPulse,
  Layers3,
  ShieldCheck,
  Sparkles,
  UploadCloud,
  Users,
} from "lucide-react";

export default function HomePage() {
  return (
    <main className="min-h-screen overflow-hidden bg-[#f8fbff] text-slate-950">
      {/* NAVBAR */}
      <nav className="sticky top-0 z-50 border-b border-slate-200 bg-white/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-8 py-4">
          <Link href="/" className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-sm">
              <Dna size={25} />
            </div>

            <div>
              <h1 className="text-lg font-bold tracking-tight text-slate-950">
                GeneWise AI
              </h1>
              <p className="text-xs text-slate-500">
                Explainable genomic risk platform
              </p>
            </div>
          </Link>

          <div className="hidden items-center gap-8 text-sm font-medium text-slate-600 md:flex">
            <a href="#platform" className="hover:text-indigo-600">
              Platform
            </a>
            <a href="#workflow" className="hover:text-indigo-600">
              Workflow
            </a>
            <a href="#safety" className="hover:text-indigo-600">
              Safety
            </a>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/dashboard"
              className="rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 shadow-sm hover:bg-slate-50"
            >
              Dashboard
            </Link>

            <Link
              href="/upload"
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700"
            >
              Start Demo
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </nav>

      {/* HERO */}
      <section className="relative px-8 pb-20 pt-16">
        <div className="absolute left-1/2 top-0 -z-10 h-[560px] w-[900px] -translate-x-1/2 rounded-full bg-indigo-100/80 blur-3xl" />
        <div className="absolute left-0 top-56 -z-10 h-80 w-80 rounded-full bg-emerald-100/70 blur-3xl" />
        <div className="absolute right-0 top-44 -z-10 h-80 w-80 rounded-full bg-purple-100/70 blur-3xl" />

        <div className="mx-auto max-w-6xl text-center">
          <div className="mx-auto inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-white px-5 py-2 text-sm font-semibold text-indigo-700 shadow-sm">
            <Sparkles size={16} />
            Research MVP for AI-assisted genomic risk reports
          </div>

          <h2 className="mx-auto mt-8 max-w-5xl text-6xl font-bold leading-tight tracking-tight text-slate-950">
            Turn genomic demo data into clear, explainable risk reports.
          </h2>

          <p className="mx-auto mt-6 max-w-3xl text-lg leading-8 text-slate-600">
            GeneWise AI helps analyze individual and couple genomic CSV data,
            identify hereditary risk patterns, generate evidence-backed reports,
            and translate findings into patient-friendly AI explanations.
          </p>

          <div className="mt-9 flex justify-center gap-4">
            <Link
              href="/upload"
              className="inline-flex items-center gap-2 rounded-2xl bg-indigo-600 px-7 py-4 text-sm font-bold text-white shadow-lg shadow-indigo-200 hover:bg-indigo-700"
            >
              Upload Demo Data
              <ArrowRight size={18} />
            </Link>

            <Link
              href="/reports"
              className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-7 py-4 text-sm font-bold text-slate-700 shadow-sm hover:bg-slate-50"
            >
              View Reports
            </Link>
          </div>

          <div className="mx-auto mt-8 flex max-w-3xl flex-wrap items-center justify-center gap-3">
            {[
              "Individual screening",
              "Couple risk analysis",
              "AI explanations",
              "PDF reports",
              "Evidence explorer",
            ].map((item) => (
              <span
                key={item}
                className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-600 shadow-sm"
              >
                {item}
              </span>
            ))}
          </div>
        </div>

        {/* WIDE PRODUCT PREVIEW */}
        <div className="mx-auto mt-16 max-w-6xl">
          <div className="rounded-[2rem] border border-slate-200 bg-white/90 p-4 shadow-2xl shadow-slate-200 backdrop-blur">
            <div className="rounded-[1.5rem] border border-slate-200 bg-slate-50">
              <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white">
                    <Dna size={21} />
                  </div>
                  <div>
                    <p className="font-bold text-slate-950">
                      Couple Genomic Risk Report
                    </p>
                    <p className="text-xs text-slate-500">
                      Partner A + Partner B analysis
                    </p>
                  </div>
                </div>

                <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-700">
                  Completed
                </span>
              </div>

              <div className="grid grid-cols-12 gap-4 p-6">
                <div className="col-span-3 rounded-2xl bg-white p-5 shadow-sm">
                  <p className="text-sm font-medium text-slate-500">
                    Shared Risk Conditions
                  </p>
                  <h3 className="mt-3 text-4xl font-bold text-indigo-600">
                    1
                  </h3>
                  <p className="mt-2 text-sm text-slate-500">
                    Review recommended
                  </p>
                </div>

                <div className="col-span-3 rounded-2xl bg-white p-5 shadow-sm">
                  <p className="text-sm font-medium text-slate-500">
                    Affected
                  </p>
                  <h3 className="mt-3 text-4xl font-bold text-red-600">25%</h3>
                  <p className="mt-2 text-sm text-slate-500">Per pregnancy</p>
                </div>

                <div className="col-span-3 rounded-2xl bg-white p-5 shadow-sm">
                  <p className="text-sm font-medium text-slate-500">
                    Carrier
                  </p>
                  <h3 className="mt-3 text-4xl font-bold text-orange-500">
                    50%
                  </h3>
                  <p className="mt-2 text-sm text-slate-500">Per pregnancy</p>
                </div>

                <div className="col-span-3 rounded-2xl bg-white p-5 shadow-sm">
                  <p className="text-sm font-medium text-slate-500">
                    Unaffected
                  </p>
                  <h3 className="mt-3 text-4xl font-bold text-emerald-600">
                    25%
                  </h3>
                  <p className="mt-2 text-sm text-slate-500">Per pregnancy</p>
                </div>

                <div className="col-span-7 rounded-2xl bg-white p-6 shadow-sm">
                  <div className="flex items-start gap-4">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-pink-50 text-pink-600">
                      <Users size={24} />
                    </div>

                    <div>
                      <h4 className="text-lg font-bold text-slate-950">
                        Example Recessive Neurological Disorder
                      </h4>
                      <p className="mt-2 text-sm leading-7 text-slate-600">
                        Both partners appear to carry a pathogenic variant for
                        the same autosomal recessive demo condition. The report
                        recommends genetic counselor review before reproductive
                        decisions.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="col-span-5 rounded-2xl border border-indigo-200 bg-indigo-50 p-6">
                  <div className="flex items-start gap-4">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white text-indigo-600">
                      <Brain size={24} />
                    </div>

                    <div>
                      <h4 className="text-lg font-bold text-slate-950">
                        AI explanation ready
                      </h4>
                      <p className="mt-2 text-sm leading-7 text-indigo-900">
                        The AI explains structured findings in plain language.
                        The risk logic still comes from the rules and
                        inheritance engine.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="col-span-4 rounded-2xl bg-white p-5 shadow-sm">
                  <ShieldCheck className="text-emerald-600" size={26} />
                  <h4 className="mt-4 font-bold text-slate-950">
                    Evidence trace
                  </h4>
                  <p className="mt-2 text-sm text-slate-500">
                    Rule engine verified
                  </p>
                </div>

                <div className="col-span-4 rounded-2xl bg-white p-5 shadow-sm">
                  <FileText className="text-indigo-600" size={26} />
                  <h4 className="mt-4 font-bold text-slate-950">
                    PDF report
                  </h4>
                  <p className="mt-2 text-sm text-slate-500">
                    Downloadable export
                  </p>
                </div>

                <div className="col-span-4 rounded-2xl bg-white p-5 shadow-sm">
                  <CheckCircle2 className="text-purple-600" size={26} />
                  <h4 className="mt-4 font-bold text-slate-950">
                    Research safe
                  </h4>
                  <p className="mt-2 text-sm text-slate-500">
                    Demo data only
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* VALUE SECTION */}
      <section id="platform" className="mx-auto max-w-7xl px-8 py-16">
        <div className="grid grid-cols-3 gap-6">
          <div className="rounded-[2rem] border border-slate-200 bg-white p-8 shadow-sm">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
              <Dna size={30} />
            </div>

            <h3 className="mt-6 text-xl font-bold text-slate-950">
              Individual risk screening
            </h3>

            <p className="mt-3 text-sm leading-7 text-slate-600">
              Analyze one sample for hereditary neurological disease findings
              using structured demo genomic CSV data.
            </p>
          </div>

          <div className="rounded-[2rem] border border-slate-200 bg-white p-8 shadow-sm">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-pink-50 text-pink-600">
              <Users size={30} />
            </div>

            <h3 className="mt-6 text-xl font-bold text-slate-950">
              Couple preconception analysis
            </h3>

            <p className="mt-3 text-sm leading-7 text-slate-600">
              Compare two partner files to identify shared carrier findings and
              disease-specific inheritance risk.
            </p>
          </div>

          <div className="rounded-[2rem] border border-slate-200 bg-white p-8 shadow-sm">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-purple-50 text-purple-600">
              <Brain size={30} />
            </div>

            <h3 className="mt-6 text-xl font-bold text-slate-950">
              Plain-language AI explanation
            </h3>

            <p className="mt-3 text-sm leading-7 text-slate-600">
              Generate patient-friendly summaries that explain what the
              structured report means and what it does not mean.
            </p>
          </div>
        </div>
      </section>

      {/* WORKFLOW */}
      <section id="workflow" className="mx-auto max-w-7xl px-8 py-16">
        <div className="rounded-[2rem] border border-slate-200 bg-white p-10 shadow-sm">
          <div className="text-center">
            <p className="text-sm font-bold uppercase tracking-wide text-indigo-600">
              Workflow
            </p>
            <h2 className="mt-3 text-4xl font-bold text-slate-950">
              A simple path from upload to report
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-slate-600">
              The platform keeps the AI separate from the decision logic. The
              rule engine generates findings first, then AI explains them.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-5 gap-4">
            <WorkflowStep
              step="01"
              title="Upload"
              text="Upload demo CSV files."
              icon={<UploadCloud size={23} />}
            />
            <WorkflowStep
              step="02"
              title="Analyze"
              text="Run disease and inheritance rules."
              icon={<HeartPulse size={23} />}
            />
            <WorkflowStep
              step="03"
              title="Review"
              text="Inspect risk cards and evidence."
              icon={<Layers3 size={23} />}
            />
            <WorkflowStep
              step="04"
              title="Explain"
              text="Generate AI explanation."
              icon={<Brain size={23} />}
            />
            <WorkflowStep
              step="05"
              title="Export"
              text="Download PDF report."
              icon={<FileText size={23} />}
            />
          </div>
        </div>
      </section>

      {/* SAFETY */}
      <section id="safety" className="mx-auto max-w-7xl px-8 pb-20">
        <div className="rounded-[2rem] border border-amber-200 bg-amber-50 p-8">
          <div className="flex items-start gap-5">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white text-amber-600">
              <ShieldCheck size={30} />
            </div>

            <div>
              <h2 className="text-2xl font-bold text-slate-950">
                Research MVP safety notice
              </h2>
              <p className="mt-3 max-w-4xl text-sm leading-7 text-amber-900">
                GeneWise AI is not a medical diagnosis, not clinically
                validated, and not intended for real patient genomic data in
                this MVP version. High-risk, carrier, uncertain, or
                reproductive findings should be reviewed by a licensed clinician
                or genetic counselor.
              </p>
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-8 py-8">
          <p className="font-bold text-slate-950">GeneWise AI</p>
          <p className="text-sm text-slate-500">
            Demo and educational use only. Not a medical diagnosis.
          </p>
        </div>
      </footer>
    </main>
  );
}

function WorkflowStep({
  step,
  title,
  text,
  icon,
}: {
  step: string;
  title: string;
  text: string;
  icon: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 text-center">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-white text-indigo-600 shadow-sm">
        {icon}
      </div>

      <p className="mt-4 text-xs font-bold text-indigo-600">{step}</p>

      <h3 className="mt-2 font-bold text-slate-950">{title}</h3>

      <p className="mt-2 text-sm leading-6 text-slate-600">{text}</p>
    </div>
  );
}