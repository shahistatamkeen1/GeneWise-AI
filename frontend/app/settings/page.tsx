"use client";

import { useEffect, useState } from "react";
import {
  AlertTriangle,
  Database,
  Download,
  FileText,
  Lock,
  Save,
  ShieldCheck,
  Trash2,
  UserCheck,
} from "lucide-react";

import AppShell from "@/components/AppShell";
import {
  clearReportHistory,
  getReportHistory,
  StoredReportHistoryItem,
} from "@/lib/reportStorage";

type ConsentSettings = {
  researchUseOnly: boolean;
  notMedicalDiagnosis: boolean;
  geneticCounselorReview: boolean;
  noRealPatientData: boolean;
  localStorageConsent: boolean;
};

const DEFAULT_CONSENT: ConsentSettings = {
  researchUseOnly: true,
  notMedicalDiagnosis: true,
  geneticCounselorReview: true,
  noRealPatientData: true,
  localStorageConsent: true,
};

const CONSENT_KEY = "genewise_consent_settings";

export default function SettingsPage() {
  const [history, setHistory] = useState<StoredReportHistoryItem[]>([]);
  const [consent, setConsent] = useState<ConsentSettings>(DEFAULT_CONSENT);
  const [savedMessage, setSavedMessage] = useState("");

  useEffect(() => {
    setHistory(getReportHistory());

    const storedConsent = localStorage.getItem(CONSENT_KEY);

    if (storedConsent) {
      setConsent(JSON.parse(storedConsent));
    }
  }, []);

  function updateConsent(key: keyof ConsentSettings) {
    setConsent((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  }

  function saveConsentSettings() {
    localStorage.setItem(CONSENT_KEY, JSON.stringify(consent));
    setSavedMessage("Consent settings saved successfully.");

    setTimeout(() => {
      setSavedMessage("");
    }, 3000);
  }

  function clearAllLocalData() {
    const confirmed = window.confirm(
      "Are you sure you want to clear all local GeneWise AI data? This will remove report history, latest reports, and AI explanations from this browser."
    );

    if (!confirmed) return;

    clearReportHistory();

    localStorage.removeItem("genewise_latest_individual_report");
    localStorage.removeItem("genewise_latest_couple_report");
    localStorage.removeItem("genewise_latest_ai_explanation");

    setHistory([]);
    setSavedMessage("All local GeneWise AI data has been cleared.");

    setTimeout(() => {
      setSavedMessage("");
    }, 3000);
  }

  function downloadConsentSummary() {
    const content = `GeneWise AI Consent Summary

Research Use Only: ${consent.researchUseOnly ? "Accepted" : "Not accepted"}
Not a Medical Diagnosis: ${consent.notMedicalDiagnosis ? "Accepted" : "Not accepted"}
Genetic Counselor Review: ${consent.geneticCounselorReview ? "Accepted" : "Not accepted"}
No Real Patient Data: ${consent.noRealPatientData ? "Accepted" : "Not accepted"}
Local Storage Consent: ${consent.localStorageConsent ? "Accepted" : "Not accepted"}

Generated Reports Stored Locally: ${history.length}

Important Notice:
GeneWise AI is currently a research MVP. It is for educational and decision-support purposes only. It is not a medical diagnosis and should not be used to make medical or reproductive decisions without review by a licensed clinician or genetic counselor.
`;

    const blob = new Blob([content], {
      type: "text/plain;charset=utf-8;",
    });

    const url = window.URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = "genewise_consent_summary.txt";
    document.body.appendChild(link);
    link.click();

    link.remove();
    window.URL.revokeObjectURL(url);
  }

  const individualReports = history.filter(
    (item) => item.report_type === "individual"
  ).length;

  const coupleReports = history.filter(
    (item) => item.report_type === "couple"
  ).length;

  return (
    <AppShell>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-950">
          Settings, Privacy & Consent
        </h1>

        <p className="mt-2 text-slate-500">
          Manage research consent, local data storage, and safety preferences for
          the GeneWise AI research MVP.
        </p>
      </div>

      {savedMessage && (
        <div className="mb-6 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-semibold text-emerald-700">
          {savedMessage}
        </div>
      )}

      <div className="grid grid-cols-4 gap-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <Database className="text-indigo-600" size={28} />

          <p className="mt-4 text-sm text-slate-500">Total Local Reports</p>

          <h3 className="mt-2 text-3xl font-bold text-slate-950">
            {history.length}
          </h3>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <FileText className="text-emerald-600" size={28} />

          <p className="mt-4 text-sm text-slate-500">Individual Reports</p>

          <h3 className="mt-2 text-3xl font-bold text-emerald-700">
            {individualReports}
          </h3>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <UserCheck className="text-pink-600" size={28} />

          <p className="mt-4 text-sm text-slate-500">Couple Reports</p>

          <h3 className="mt-2 text-3xl font-bold text-pink-700">
            {coupleReports}
          </h3>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <Lock className="text-purple-600" size={28} />

          <p className="mt-4 text-sm text-slate-500">Storage Type</p>

          <h3 className="mt-2 text-xl font-bold text-purple-700">
            Browser Local
          </h3>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-3 gap-6">
        <div className="col-span-2 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <ShieldCheck size={26} />
            </div>

            <div>
              <h2 className="text-xl font-bold text-slate-950">
                Consent Acknowledgements
              </h2>

              <p className="mt-2 text-sm leading-6 text-slate-600">
                These settings clarify that the current platform is a research
                MVP and not a clinical diagnostic product.
              </p>
            </div>
          </div>

          <div className="mt-6 space-y-4">
            <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 p-4 hover:bg-slate-50">
              <input
                type="checkbox"
                checked={consent.researchUseOnly}
                onChange={() => updateConsent("researchUseOnly")}
                className="mt-1 h-4 w-4"
              />

              <div>
                <p className="font-semibold text-slate-950">
                  I understand this platform is for research use only.
                </p>

                <p className="mt-1 text-sm leading-6 text-slate-500">
                  GeneWise AI is currently a proof-of-concept platform using
                  demo/research CSV data.
                </p>
              </div>
            </label>

            <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 p-4 hover:bg-slate-50">
              <input
                type="checkbox"
                checked={consent.notMedicalDiagnosis}
                onChange={() => updateConsent("notMedicalDiagnosis")}
                className="mt-1 h-4 w-4"
              />

              <div>
                <p className="font-semibold text-slate-950">
                  I understand this is not a medical diagnosis.
                </p>

                <p className="mt-1 text-sm leading-6 text-slate-500">
                  Results are educational and decision-support only. They should
                  not replace clinical genetic testing or medical advice.
                </p>
              </div>
            </label>

            <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 p-4 hover:bg-slate-50">
              <input
                type="checkbox"
                checked={consent.geneticCounselorReview}
                onChange={() => updateConsent("geneticCounselorReview")}
                className="mt-1 h-4 w-4"
              />

              <div>
                <p className="font-semibold text-slate-950">
                  I understand high-risk findings require professional review.
                </p>

                <p className="mt-1 text-sm leading-6 text-slate-500">
                  Genetic counselor or clinician review is recommended before
                  making health, family planning, or reproductive decisions.
                </p>
              </div>
            </label>

            <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 p-4 hover:bg-slate-50">
              <input
                type="checkbox"
                checked={consent.noRealPatientData}
                onChange={() => updateConsent("noRealPatientData")}
                className="mt-1 h-4 w-4"
              />

              <div>
                <p className="font-semibold text-slate-950">
                  I will not upload real patient genomic data in this MVP.
                </p>

                <p className="mt-1 text-sm leading-6 text-slate-500">
                  This version is intended for testing only with synthetic,
                  sample, or educational data.
                </p>
              </div>
            </label>

            <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 p-4 hover:bg-slate-50">
              <input
                type="checkbox"
                checked={consent.localStorageConsent}
                onChange={() => updateConsent("localStorageConsent")}
                className="mt-1 h-4 w-4"
              />

              <div>
                <p className="font-semibold text-slate-950">
                  I understand reports are stored locally in this browser.
                </p>

                <p className="mt-1 text-sm leading-6 text-slate-500">
                  Current report history is stored in browser localStorage, not a
                  production healthcare database.
                </p>
              </div>
            </label>
          </div>

          <div className="mt-6 flex gap-3">
            <button
              onClick={saveConsentSettings}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              <Save size={18} />
              Save Consent Settings
            </button>

            <button
              onClick={downloadConsentSummary}
              className="inline-flex items-center gap-2 rounded-xl border border-indigo-200 px-5 py-3 text-sm font-semibold text-indigo-700 hover:bg-indigo-50"
            >
              <Download size={18} />
              Download Consent Summary
            </button>
          </div>
        </div>

        <div className="space-y-6">
          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white text-amber-600">
              <AlertTriangle size={26} />
            </div>

            <h2 className="mt-5 text-lg font-bold text-slate-950">
              Research MVP Warning
            </h2>

            <p className="mt-3 text-sm leading-6 text-amber-900">
              This version is not HIPAA-compliant, not FDA-cleared, and not
              clinically validated. It should only be used for technical demos
              and research planning.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-red-600">
              <Trash2 size={26} />
            </div>

            <h2 className="mt-5 text-lg font-bold text-slate-950">
              Clear Local Data
            </h2>

            <p className="mt-3 text-sm leading-6 text-slate-600">
              Remove report history, latest reports, and AI explanations stored
              in this browser.
            </p>

            <button
              onClick={clearAllLocalData}
              className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-red-200 px-5 py-3 text-sm font-semibold text-red-700 hover:bg-red-50"
            >
              <Trash2 size={18} />
              Clear All Local Data
            </button>
          </div>

          <div className="rounded-2xl border border-indigo-200 bg-indigo-50 p-6">
            <h2 className="text-lg font-bold text-slate-950">
              Future Production Needs
            </h2>

            <ul className="mt-4 space-y-3 text-sm leading-6 text-indigo-900">
              <li>• Encrypted database storage</li>
              <li>• User authentication</li>
              <li>• Audit logging</li>
              <li>• Clinical validation</li>
              <li>• Genetic counselor workflow</li>
              <li>• Formal privacy policy</li>
            </ul>
          </div>
        </div>
      </div>
    </AppShell>
  );
}