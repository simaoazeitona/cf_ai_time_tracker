# ⏱️ cf_ai_time_tracker

A modern, serverless time-tracking application built entirely on the Cloudflare ecosystem. Designed as part of the Cloudflare AI app assignment, it features real-time geolocation tracking, persistent cross-device state management, and a built-in AI Assistant powered by Meta's Llama 3.3 to help users query their work history naturally.

## ✨ Core Components (Assignment Requirements)

* **LLM:** Utilizes `@cf/meta/llama-3.3-70b-instruct-fp8-fast` via Cloudflare Workers AI to analyze user data and provide natural language responses.
* **Workflow / Coordination:** Managed entirely by **Cloudflare Workers** (TypeScript), coordinating API routes, database reads/writes, and AI inference.
* **User Input:** React-based frontend (deployed via Cloudflare Pages/Assets) featuring a dedicated consultation chat interface for AI queries.
* **Memory / State:** Powered by **Cloudflare D1** (Serverless SQLite). State is hydrated dynamically to the frontend to ensure cross-device synchronization (e.g., timers resume correctly after page refreshes).

## 🛠️ Tech Stack

* **Frontend:** React, TypeScript, Tailwind CSS, Framer Motion
* **Backend API:** Cloudflare Workers (TypeScript)
* **Database:** Cloudflare D1
* **AI:** Cloudflare Workers AI (Llama 3.3)

## 🚀 Getting Started

### Prerequisites
* Node.js (v18+)
* [Wrangler CLI](https://developers.cloudflare.com/workers/wrangler/install-and-update/) installed globally (`npm install -g wrangler`)

### 1. Clone & Install
```bash
git clone [https://github.com/simaoazeitona/cf_ai_time_tracker.git](https://github.com/simaoazeitona/cf_ai_time_tracker.git)
cd cf_ai_time_tracker
npm install
```

### 2. Database Setup (Cloudflare D1)
Create a new D1 database and update your `wrangler.jsonc` file with the generated `database_id`:
```bash
npx wrangler d1 create time_master_db
```
Initialize the database schema:
```bash
npx wrangler d1 execute time_master_db --remote --file="./schema.sql"
```

### 3. Deploy Backend (Cloudflare Worker)
```bash
cd timetracker
npx wrangler deploy
```

### 4. Deploy Frontend (React)
```bash
cd ..
npm run build
npx wrangler deploy
```

## 📡 API Reference

| Endpoint | Method | Description |
| :--- | :--- | :--- |
| `/api/timer` | `POST` | Starts/stops the timer, recording timestamp and strict geolocation (via `request.cf` or GPS). |
| `/api/status` | `GET` | Fetches the active timer and efficient SQL-aggregated daily totals for cross-device state hydration. |
| `/api/ask` | `POST` | RAG endpoint. Queries the latest D1 logs and feeds them as context to Llama 3.3. |

## 🧠 Prompt Engineering
AI-assisted coding and design were utilized throughout this project. Please refer to [PROMPTS.md](./PROMPTS.md) for the complete log of prompts used for UI generation and architectural troubleshooting.