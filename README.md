# GeneWise AI

GeneWise AI is a research MVP for AI-assisted genomic risk screening. It allows users to analyze demo genomic CSV data, run individual hereditary screening, compare couple carrier risk, generate AI-powered explanations, review evidence traces, and download structured PDF reports.

> Important: This project is for research and educational use only. It is not a medical diagnosis, not clinically validated, and should not be used with real patient genomic data.

---

## Project Overview

GeneWise AI supports two major workflows:

1. **Individual Hereditary Screening**
   - Upload one genomic CSV file.
   - Analyze disease-related findings.
   - View risk summary, findings, evidence, AI explanation, and PDF report.

2. **Couple Preconception Screening**
   - Upload Partner A and Partner B genomic CSV files.
   - Compare shared carrier findings.
   - Calculate disease-specific inheritance risk.
   - Generate patient-friendly AI explanations and downloadable reports.

---

## Core Features

- Modern healthcare-style landing page
- Dashboard with report history analytics
- Individual screening workflow
- Couple screening workflow
- Upload hub with CSV template downloads
- Dynamic reports history
- Evidence Explorer
- Real AI explanation integration
- PDF report generation
- Privacy, consent, and settings page
- Local browser report storage for MVP testing

---

## Tech Stack

### Frontend

- Next.js
- React
- TypeScript
- Tailwind CSS
- Axios
- Lucide React
- Recharts
- React Markdown

### Backend

- Python
- FastAPI
- Pandas
- ReportLab
- OpenAI API
- Python dotenv
- Uvicorn

---

## Project Structure

```text
genewise-ai/
│
├── backend/
│   ├── app/
│   │   ├── data/
│   │   │   ├── disease_rules.json
│   │   │   ├── sample_individual.csv
│   │   │   ├── sample_couple_partner_a.csv
│   │   │   └── sample_couple_partner_b.csv
│   │   │
│   │   ├── routes/
│   │   │   ├── ai_routes.py
│   │   │   ├── analysis_routes.py
│   │   │   ├── disease_routes.py
│   │   │   └── report_routes.py
│   │   │
│   │   ├── services/
│   │   │   ├── couple_engine.py
│   │   │   ├── llm_service.py
│   │   │   ├── pdf_service.py
│   │   │   └── risk_engine.py
│   │   │
│   │   └── main.py
│   │
│   ├── requirements.txt
│   └── .env.example
│
├── frontend/
│   ├── app/
│   │   ├── ai-explanation/
│   │   ├── couple-screening/
│   │   ├── dashboard/
│   │   ├── evidence-explorer/
│   │   ├── individual-screening/
│   │   ├── reports/
│   │   ├── settings/
│   │   ├── upload/
│   │   └── page.tsx
│   │
│   ├── components/
│   ├── lib/
│   ├── types/
│   ├── package.json
│   └── .env.local.example
│
└── README.md