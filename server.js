// ─── VitaLens Local Proxy Server ─────────────────────────────────────────────
// Keeps your Anthropic API key safe on the server side.
// The React frontend calls http://localhost:3001/api/chat instead of
// hitting Anthropic directly (which would expose your key in the browser).

const express = require("express");
const cors = require("cors");
require("dotenv").config();

const app = express();
const PORT = process.env.PORT || 3001;

// Allow CORS from localhost on any dev port (5173, 5174, etc.)
app.use(cors({ 
  origin: (origin, callback) => {
    if (!origin || origin.match(/^http:\/\/localhost:\d+$/)) {
      callback(null, true);
    } else {
      callback(new Error("Not allowed by CORS"));
    }
  }
}));
app.use(express.json());

// ── Root endpoint ─────────────────────────────────────────────────────────────
app.get("/", (req, res) => {
  res.json({
    status: "VitaLens Backend is Running ✅",
    endpoints: {
      health: "/api/health",
      chat: "/api/chat (POST)"
    },
    timestamp: new Date().toISOString()
  });
});

// ── Health check ──────────────────────────────────────────────────────────────
app.get("/api/health", (req, res) => {
  const hasORKey = !!process.env.OPENROUTER_API_KEY;
  const hasAnthropicKey = !!process.env.ANTHROPIC_API_KEY;
  res.json({
    status: "ok",
    openrouter: hasORKey ? "✅" : "❌",
    anthropic: hasAnthropicKey ? "✅" : "❌",
    keyConfigured: hasORKey || hasAnthropicKey,
  });
});

// ── Chat endpoint — proxies to OpenRouter (or Anthropic fallback) ─────────────
app.post("/api/chat", async (req, res) => {
  const orKey = process.env.OPENROUTER_API_KEY;
  const anthropicKey = process.env.ANTHROPIC_API_KEY;

  if (!orKey && !anthropicKey) {
    return res.status(500).json({
      error: "No API keys configured. Please set OPENROUTER_API_KEY or ANTHROPIC_API_KEY in .env",
    });
  }

  try {
    const { messages, max_tokens = 1024, stream = true } = req.body;

    if (!messages?.length) {
      return res.status(400).json({ error: "messages array required" });
    }

    // Try OpenRouter first if key is available
    if (orKey) {
      try {
        console.log("[Proxy] Attempting OpenRouter...");
        const orRes = await fetch("https://openrouter.ai/api/v1/chat/completions", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${orKey}`,
            "HTTP-Referer": "http://localhost:5173",
            "X-Title": "VitaLens",
          },
          body: JSON.stringify({
            model: "openai/gpt-3.5-turbo",
            messages,
            max_tokens,
            stream: false,
          }),
        });

        if (orRes.ok) {
          const data = await orRes.json();
          const reply = data.choices?.[0]?.message?.content || "";
          console.log("[Proxy] OpenRouter success!");
          return res.json({ text: reply });
        } else {
          const err = await orRes.text();
          console.warn("[Proxy] OpenRouter failed:", orRes.status);
          console.warn("[Proxy] Response:", err);
        }
      } catch (e) {
        console.error("[Proxy] OpenRouter error:", e.message);
        console.error("[Proxy] Stack:", e.stack);
      }
    }

    // Fallback to Anthropic if available
    if (anthropicKey) {
      console.log("[Proxy] Attempting Anthropic fallback...");
      const anthropicRes = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": anthropicKey,
          "anthropic-version": "2023-06-01",
        },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens,
          stream: false,
          messages,
        }),
      });

      if (!anthropicRes.ok) {
        const err = await anthropicRes.text();
        console.error("[Proxy] Anthropic error:", err);
        return res.status(anthropicRes.status).json({ error: err });
      }

      const data = await anthropicRes.json();
      const reply = data.content?.[0]?.text || "";
      console.log("[Proxy] Anthropic success!");
      return res.json({ text: reply });
    }

    return res.status(500).json({ error: "All AI services failed" });
  } catch (err) {
    console.error("[Proxy] Server error:", err.message);
    res.status(500).json({ error: err.message });
  }
});

app.listen(PORT, () => {
  const hasORKey = !!process.env.OPENROUTER_API_KEY;
  const hasAnthropicKey = !!process.env.ANTHROPIC_API_KEY;
  console.log(`\n🟢 VitaLens proxy running at http://localhost:${PORT}`);
  console.log(`   Health: http://localhost:${PORT}/api/health`);
  console.log(`   OpenRouter: ${hasORKey ? "✅ configured" : "❌ missing"}`);
  console.log(`   Anthropic:  ${hasAnthropicKey ? "✅ configured" : "❌ missing"}`);
  console.log(`   Status: ${hasORKey || hasAnthropicKey ? "✅ Ready" : "⚠️  No API key configured"}\n`);
});
