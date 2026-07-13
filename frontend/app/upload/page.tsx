"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Dna,
  FileDown,
  FileUp,
  Loader2,
  UploadCloud,
  Users,
} from "lucide-react";

import AppShell from "@/components/AppShell";
import {
  analyzeUploadedCoupleFiles,
  analyzeUploadedIndividualFile,
} from "@/lib/api";
import { saveReportToHistory } from "@/lib/reportStorage";

type UploadMode = "individual" | "couple";

export default function UploadPage() {
  const router = useRouter();

  const [mode, setMode] = useState<UploadMode>("individual");
  const [individualFile, setIndividualFile] = useState<File | null>(null);
  const [partnerAFile, setPartnerAFile] = useState<File | null>(null);
  const [partnerBFile, setPartnerBFile] = useState<File | null>(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function downloadTemplate(type: "individual" | "partnerA" | "partnerB") {
    let fileName = "";
    let csvContent = "";

    if (type === "individual") {
      fileName = "genewise_individual_template.csv";
      csvContent = `sample_id,gene,variant_type,value,classification,zygosity
TEST1,HTT,CAG_repeat,45,pathogenic,heterozygous
TEST1,FMR1,CGG_repeat,30,benign,normal
TEST1,ATXN1,CAG_repeat,34,uncertain,heterozygous
TEST1,NRD1,sequence_variant,1,pathogenic,heterozygous
`;
    }

    if (type === "partnerA") {
      fileName = "genewise_partner_a_template.csv";
      csvContent = `sample_id,gene,variant_type,value,classification,zygosity
A_TEST,HTT,CAG_repeat,22,benign,normal
A_TEST,FMR1,CGG_repeat,31,benign,normal
A_TEST,ATXN1,CAG_repeat,30,benign,normal
A_TEST,NRD1,sequence_variant,1,pathogenic,heterozygous
`;
    }

    if (type === "partnerB") {
      fileName = "genewise_partner_b_template.csv";
      csvContent = `sample_id,gene,variant_type,value,classification,zygosity
B_TEST,HTT,CAG_repeat,21,benign,normal
B_TEST,FMR1,CGG_repeat,29,benign,normal
B_TEST,ATXN1,CAG_repeat,31,benign,normal
B_TEST,NRD1,sequence_variant,1,pathogenic,heterozygous
`;
    }

    const blob = new Blob([csvContent], {
      type: "text/csv;charset=utf-8;",
    });

    const url = window.URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();

    link.remove();
    window.URL.revokeObjectURL(url);
  }

  function validateCsvFile(file: File | null, label: string) {
    if (!file) {
      throw new Error(`Please upload ${label}.`);
    }

    if (!file.name.toLowerCase().endsWith(".csv")) {
      throw new Error(`${label} must be a CSV file.`);
    }
  }

  async function handleAnalyze() {
    setError("");
    setLoading(true);

    try {
      if (mode === "individual") {
        validateCsvFile(individualFile, "an individual CSV file");

        const report = await analyzeUploadedIndividualFile(individualFile!);

        const reportId = saveReportToHistory({
          report,
          source: "upload",
          ai_explanation: null,
        });

        router.push(reportId ? `/reports/${reportId}` : "/reports/latest-individual");
        return;
      }

      validateCsvFile(partnerAFile, "Partner A CSV file");
      validateCsvFile(partnerBFile, "Partner B CSV file");

      const report = await analyzeUploadedCoupleFiles(
        partnerAFile!,
        partnerBFile!
      );

      const reportId = saveReportToHistory({
        report,
        source: "upload",
      });

      router.push(reportId ? `/reports/${reportId}` : "/reports/latest-couple");
    } catch (err: any) {
      setError(
        err?.response?.data?.detail ||
          err?.message ||
          "Upload analysis failed. Please check your CSV file format."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <AppShell>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-950">Upload Data</h1>
        <p className="mt-2 text-slate-500">
          Upload genomic CSV files for individual or couple risk analysis.
        </p>
      </div>

      {error && (
        <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-700">
          {error}
        </div>
      )}

      <div className="grid grid-cols-2 gap-6">
        <button
          onClick={() => setMode("individual")}
          className={`rounded-2xl border p-6 text-left shadow-sm transition ${
            mode === "individual"
              ? "border-indigo-300 bg-indigo-50"
              : "border-slate-200 bg-white hover:border-indigo-200"
          }`}
        >
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-600 text-white">
            <Dna size={30} />
          </div>

          <h2 className="mt-5 text-xl font-bold text-slate-950">
            Individual Screening
          </h2>

          <p className="mt-2 text-sm leading-6 text-slate-600">
            Upload one genomic CSV file and analyze hereditary neurological
            disease risk for one sample.
          </p>
        </button>

        <button
          onClick={() => setMode("couple")}
          className={`rounded-2xl border p-6 text-left shadow-sm transition ${
            mode === "couple"
              ? "border-pink-300 bg-pink-50"
              : "border-slate-200 bg-white hover:border-pink-200"
          }`}
        >
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-pink-600 text-white">
            <Users size={30} />
          </div>

          <h2 className="mt-5 text-xl font-bold text-slate-950">
            Couple Screening
          </h2>

          <p className="mt-2 text-sm leading-6 text-slate-600">
            Upload Partner A and Partner B CSV files to calculate
            disease-specific inheritance risk.
          </p>
        </button>
      </div>

      <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
            <UploadCloud size={26} />
          </div>

          <div>
            <h2 className="text-xl font-bold text-slate-950">
              {mode === "individual"
                ? "Upload Individual CSV"
                : "Upload Couple CSV Files"}
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Required columns: sample_id, gene, variant_type, value,
              classification, zygosity
            </p>
          </div>
        </div>

        {mode === "individual" ? (
          <div className="mt-6 grid grid-cols-2 gap-6">
            <div className="rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 p-8 text-center">
              <FileUp className="mx-auto text-indigo-600" size={42} />

              <h3 className="mt-4 font-bold text-slate-950">
                Individual CSV File
              </h3>

              <p className="mt-2 text-sm text-slate-500">
                Upload one CSV file for one sample.
              </p>

              <input
                type="file"
                accept=".csv"
                onChange={(event) => {
                  setIndividualFile(event.target.files?.[0] || null);
                }}
                className="mt-5 block w-full text-sm text-slate-600 file:mr-4 file:rounded-lg file:border-0 file:bg-indigo-600 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-white hover:file:bg-indigo-700"
              />

              {individualFile && (
                <p className="mt-3 break-all text-sm font-medium text-slate-700">
                  Selected: {individualFile.name}
                </p>
              )}
            </div>

            <div className="rounded-2xl border border-indigo-200 bg-indigo-50 p-8">
              <FileDown className="text-indigo-600" size={42} />

              <h3 className="mt-4 font-bold text-slate-950">
                Need a sample template?
              </h3>

              <p className="mt-2 text-sm leading-6 text-slate-600">
                Download a ready-to-use individual CSV template and upload it
                directly for testing.
              </p>

              <button
                onClick={() => downloadTemplate("individual")}
                className="mt-5 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
              >
                Download Individual Template
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-2 gap-6">
            <div className="rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 p-8 text-center">
              <FileUp className="mx-auto text-indigo-600" size={42} />

              <h3 className="mt-4 font-bold text-slate-950">
                Partner A CSV File
              </h3>

              <input
                type="file"
                accept=".csv"
                onChange={(event) => {
                  setPartnerAFile(event.target.files?.[0] || null);
                }}
                className="mt-5 block w-full text-sm text-slate-600 file:mr-4 file:rounded-lg file:border-0 file:bg-indigo-600 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-white hover:file:bg-indigo-700"
              />

              {partnerAFile && (
                <p className="mt-3 break-all text-sm font-medium text-slate-700">
                  Selected: {partnerAFile.name}
                </p>
              )}

              <button
                onClick={() => downloadTemplate("partnerA")}
                className="mt-5 rounded-xl border border-indigo-200 px-4 py-2 text-sm font-semibold text-indigo-700 hover:bg-indigo-50"
              >
                Download Partner A Template
              </button>
            </div>

            <div className="rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 p-8 text-center">
              <FileUp className="mx-auto text-pink-600" size={42} />

              <h3 className="mt-4 font-bold text-slate-950">
                Partner B CSV File
              </h3>

              <input
                type="file"
                accept=".csv"
                onChange={(event) => {
                  setPartnerBFile(event.target.files?.[0] || null);
                }}
                className="mt-5 block w-full text-sm text-slate-600 file:mr-4 file:rounded-lg file:border-0 file:bg-pink-600 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-white hover:file:bg-pink-700"
              />

              {partnerBFile && (
                <p className="mt-3 break-all text-sm font-medium text-slate-700">
                  Selected: {partnerBFile.name}
                </p>
              )}

              <button
                onClick={() => downloadTemplate("partnerB")}
                className="mt-5 rounded-xl border border-pink-200 px-4 py-2 text-sm font-semibold text-pink-700 hover:bg-pink-50"
              >
                Download Partner B Template
              </button>
            </div>
          </div>
        )}

        <div className="mt-8 flex items-center justify-between rounded-2xl bg-slate-50 p-5">
          <div>
            <h3 className="font-bold text-slate-950">Ready to analyze?</h3>
            <p className="mt-1 text-sm text-slate-500">
              Your uploaded file will be processed by the GeneWise AI risk
              engine and saved to reports history.
            </p>
          </div>

          <button
            onClick={handleAnalyze}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading && <Loader2 className="animate-spin" size={18} />}
            {loading
              ? "Analyzing..."
              : mode === "individual"
              ? "Analyze Individual CSV"
              : "Analyze Couple CSV Files"}
          </button>
        </div>
      </div>

      <div className="mt-6 rounded-xl border border-indigo-200 bg-indigo-50 p-4 text-sm leading-6 text-indigo-800">
        This MVP uses demo/research CSV data only. Do not upload real patient
        genomic data. Results are for decision-support and educational purposes,
        not medical diagnosis.
      </div>
    </AppShell>
  );
}