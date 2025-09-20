# FloatChat - AI-Powered Oceanographic Data Analysis

**Smart India Hackathon 2025 - Problem Statement SIH25040 (MoES, INCOIS)**

FloatChat is an AI-powered conversational system that ingests ARGO NetCDF files and provides intelligent querying capabilities for oceanographic data analysis.

## 🌊 Problem Statement

Oceanographic data is vast, complex, and heterogeneous – ranging from satellite observations to in-situ measurements like CTD casts, Argo floats, and BGC sensors. The Argo program deploys profiling floats across the world's oceans, generating NetCDF datasets with temperature, salinity, and other variables.

FloatChat provides:
- ARGO NetCDF file ingestion and conversion to structured formats
- Vector database storage for metadata
- RAG + LLMs for natural language to SQL conversion
- Interactive dashboards with maps and charts
- Chatbot interface for oceanographic queries

## 🎯 MVP Features

- [x] Parse ARGO NetCDF dataset → PostgreSQL tables
- [x] Backend API (Express.js) with `/query` and `/floats` endpoints
- [x] Frontend (Next.js + Tailwind + Clerk) with chat UI
- [x] Visualization: Leaflet (map) + Plotly (charts)
- [x] AI Integration: LangChain + Gemini → natural query → SQL → PostgreSQL

## 🛠️ Tech Stack

- **Frontend:** Next.js, React, TailwindCSS, Clerk, Leaflet.js, Plotly.js
- **Backend:** Express.js (Node.js)
- **Database:** PostgreSQL (Neon)
- **AI/LLM:** Gemini API + LangChain SQL Agent
- **Data Source:** ARGO NetCDF (sample dataset)

## 🚀 Quick Start

1. **Install dependencies:**
   ```bash
   npm run install:all
   ```

2. **Set up environment variables:**
   ```bash
   # Copy example env files
   cp backend/.env.example backend/.env
   cp frontend/.env.example frontend/.env.local
   ```

3. **Start development servers:**
   ```bash
   npm run dev
   ```

## 📁 Project Structure

```
floatchat/
├── frontend/          # Next.js React application
├── backend/           # Express.js API server
├── package.json       # Root package.json for monorepo
├── .gitignore
└── README.md
```

## 🔧 Development

- **Frontend only:** `npm run dev:frontend`
- **Backend only:** `npm run dev:backend`
- **Both:** `npm run dev`
- **Build:** `npm run build`
- **Lint:** `npm run lint`
- **Format:** `npm run format`

## 📊 Demo Queries

- "Show me salinity profiles near the equator in March 2023"
- "Compare BGC parameters in the Arabian Sea for last 6 months"
- "What are the nearest ARGO floats to this location?"

## 🏆 Smart India Hackathon 2025

This project addresses problem statement **SIH25040** from the Ministry of Earth Sciences (MoES) and Indian National Centre for Ocean Information Services (INCOIS).

## 📄 License

MIT License - FloatChat Team SIH 2025
