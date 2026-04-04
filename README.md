# WhatsApp Chat Analyzer (WCA)

A full-stack application for analyzing exported WhatsApp chat files. It provides client-side analytics dashboards and a server-side RAG (Retrieval-Augmented Generation) system with tool-augmented reasoning for natural language queries about your chats.

## Overview

- **Client** — React + Vite frontend with Tailwind CSS for viewing chat messages, analytics dashboards, and a RAG playground.
- **Server** — FastAPI backend that indexes chat data and answers natural language questions using hybrid retrieval (BM25 + vector) and a suite of analysis tools.

## Project Structure

```
├── client/               # React frontend
│   ├── src/
│   │   ├── components/   # UI components
│   │   │   ├── charts/   # Analytics visualizations (recharts)
│   │   │   └── ui/       # Shared UI elements (tabs, stat cards, etc.)
│   │   ├── hooks/        # Chat parsing & analytics hooks
│   │   ├── services/     # API client
│   │   └── utils/        # Chat parser & analytics utilities
│   └── public/           # Static assets (WhatsApp icons)
└── server/               # FastAPI backend
    └── app/
        ├── api/          # REST endpoints (upload, chat)
        ├── core/         # Config, LLM & embedding providers, Pinecone client
        ├── retrievers/   # BM25, vector, and hybrid retrieval
        ├── schemas/      # Pydantic models
        ├── services/     # Indexing, RAG, agent, parsing, ingestion, retrieval
        └── tools/        # Analysis tools (sentiment, toxicity, trends, etc.)
```

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 19, Vite 8, Tailwind CSS 4, Recharts |
| Backend | FastAPI, Uvicorn |
| Retrieval | BM25, Pinecone (vector), hybrid retrieval |
| LLM | Configurable via `server/app/core/llm_provider.py` |
| Tools | Sentiment, toxicity, entity extraction, keyword analysis, response time, streaks, anomaly detection, trend analysis, clustering, topic detection, translation, summarization, and more |

## Getting Started

### Prerequisites

- Node.js 18+ and pnpm
- Python 3.11+
- A Pinecone API key (configured via `.env`)

### Backend

```bash
cd server
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

### Frontend

```bash
cd client
pnpm install
pnpm dev
```

### Environment Variables

Create `server/.env` with:

```
PINECONE_API_KEY=your_key
PINECONE_ENVIRONMENT=your_env
OPENAI_API_KEY=your_key      # or whatever LLM provider you use
```

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/` | Service info and available endpoints |
| `GET` | `/health` | Health check |
| `POST` | `/upload` | Upload a WhatsApp `.txt` file for indexing |
| `POST` | `/chat` | Query the indexed chat data with tool-augmented reasoning |

## Features

- **Chat Parser** — Splits exported WhatsApp `.txt` into structured messages with sender, timestamp, and content
- **Analytics Dashboard** — Message counts per user, time-of-day patterns, weekday distribution, monthly trends, activity calendar, response heatmap, message length histogram
- **Chat View** — Scrollable message-by-message replay with per-user POV switching
- **RAG Playground** — Ask natural language questions about the chat ("who talks the most?", "what topics came up most?") backed by hybrid retrieval and 20+ analysis tools
