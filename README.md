# VitaLens AI — Local Setup

## Prerequisites
- Node.js 18+
- An Anthropic API key → https://console.anthropic.com/settings/keys

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Create your .env file
cp .env.example .env
# Then open .env and replace sk-ant-YOUR_KEY_HERE with your real key

# 3. Start everything (proxy server + Vite dev server)
npm start
```

Open http://localhost:5173 — done.

## How It Works

```
Browser (localhost:5173)
        ↓  /api/chat
Express Proxy (localhost:3001)   ← holds your API key securely
        ↓
api.anthropic.com/v1/messages
        ↓
Claude Sonnet streams back
```

The Vite proxy config forwards all `/api/*` requests from port 5173 → 3001,
so the browser never touches Anthropic directly and your key stays on the server.

## Scripts

| Command | What it does |
|---------|-------------|
| `npm start` | Starts both proxy server + Vite dev server |
| `npm run server` | Proxy server only (port 3001) |
| `npm run dev` | Vite dev server only (port 5173) |
| `npm run build` | Production build → dist/ |

## Production Deployment

For Vercel/Railway/Render:
1. Set `ANTHROPIC_API_KEY` as an environment variable in the dashboard
2. Deploy — the proxy runs as a serverless function or Node service
3. Update CORS in server.js to your production domain

## Features
- 🫀 Facial Vitals Scanner (rPPG via webcam)
- 🎤 Voice Symptom Reporter with AI triage
- 📊 Predictive Risk Engine
- 💬 AI Health Advisor (streaming chat)
- 💊 Medication Adherence Tracker
- 📋 AI Health Report Generator
- 🌐 4 languages: English, Hindi, Telugu, Tamil
