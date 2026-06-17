[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT) [![NVIDIA NIM](https://img.shields.io/badge/NVIDIA-NIM-76B900?logo=nvidia&logoColor=white)](https://build.nvidia.com) [![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](https://github.com/HayreBuilds/visualiq/pulls)

# VisualIQ — AI Chart & Data Image Analyzer

> Screenshot any chart. Get the actual data, analysis, and follow-up visualizations.

VisualIQ converts any chart, graph, or data table image into editable data, writes AI analysis, and generates new visualizations — turning static images into living datasets.

## Features

- **Chart-to-Data** — Google DePlot converts any chart image into a data table
- **Visual Comprehension** — LLaMA-3.2-Vision understands what the chart shows
- **Text Extraction** — PaLiGemma extracts axis labels, legend entries, values
- **Table Reconstruction** — NemoRetriever for complex embedded tables
- **AI Analysis** — Nemotron-Super writes trend analysis, outlier detection, projections
- **Follow-up Charts** — Recharts renders new visualizations from extracted data
- **Export** — Download as CSV, Excel, or JSON
- **Search** — Semantic search across all analyzed charts

## Tech Stack

- **Frontend**: React 18 + TypeScript + Tailwind CSS + Vite + Recharts
- **Backend**: Node.js + Express + TypeScript
- **AI**: 6 NVIDIA NIM endpoints
- **File Processing**: Sharp for image preprocessing

## Quick Start

```bash
git clone https://github.com/HayreBuilds/visualiq.git
cd visualiq
cp .env.example .env

cd backend && npm install
cd ../frontend && npm install

cd backend && npm run dev
cd ../frontend && npm run dev
```

## API Endpoints

| Method | Route | Description |
|--------|-------|-------------|
| POST | `/api/analyze/chart` | Analyze a chart image |
| POST | `/api/analyze/table` | Extract table from image |
| GET | `/api/analyses` | List all analyses |
| GET | `/api/analyses/:id` | Get analysis with extracted data |
| GET | `/api/analyses/:id/export` | Export data as CSV/JSON |
| POST | `/api/search` | Search across analyzed charts |

## NVIDIA Endpoints Used

- `google/deplot` — Chart-to-data-table conversion (the unique engine)
- `llama-3.2-11b-vision-instruct` — Visual chart comprehension
- `paligemma` — Label and axis value extraction
- `nemotron-table-structure-v1` — Table image reconstruction
- `nemotron-3-super-120b-a12b` — Trend analysis and insights
- `nv-embedqa-e5-v5` — Chart archive semantic search

## License

MIT
