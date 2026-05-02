import { Router, type IRouter } from "express";
import { openai } from "@workspace/integrations-openai-ai-server";
import { textToSpeech } from "@workspace/integrations-openai-ai-server/audio";

const router: IRouter = Router();

interface TradeCtx {
  symbol?: string;
  xp?: number;
  streak?: number;
  activeTrade?: { dir: string; entry: number; sl: number; tp: number; livePips: number; };
  recentTrades?: Array<{ dir: string; sym: string; outcome: string; pips: number }>;
  currentPrice?: number;
}

// ── POST /api/mentor — streaming SSE ──────────────────────────────────────────
router.post("/mentor", async (req, res) => {
  const { messages, context } = req.body as {
    messages?: Array<{ role: "user" | "assistant"; content: string }>;
    context?: TradeCtx;
  };

  const lines: string[] = [];
  if (context?.symbol)            lines.push(`Active symbol: ${context.symbol}`);
  if (context?.currentPrice)      lines.push(`Current price: ${context.currentPrice}`);
  if (context?.xp      !== undefined) lines.push(`User XP: ${context.xp}`);
  if (context?.streak  !== undefined) lines.push(`Win streak: ${context.streak}`);
  if (context?.activeTrade) {
    const t = context.activeTrade;
    lines.push(`Open trade: ${t.dir} @ ${t.entry} | SL ${t.sl} | TP ${t.tp} | P&L ${t.livePips >= 0 ? "+" : ""}${t.livePips.toFixed(1)} pips`);
  }
  if (context?.recentTrades?.length) {
    lines.push(`Recent trades: ${context.recentTrades.slice(0, 5)
      .map(t => `${t.dir} ${t.sym} → ${t.outcome} (${t.pips >= 0 ? "+" : ""}${t.pips.toFixed(1)}p)`)
      .join(" | ")}`);
  }

  const contextBlock = lines.length ? `\n\n─── Trading Context ───\n${lines.join("\n")}` : "";

  const systemPrompt = `You are Mentor — an elite professional forex and crypto trading coach inside TradeTrainer.

Your role:
• Teach trading concepts clearly (price action, R:R, risk management, psychology)
• Analyze the user's live trade data and give specific, personalized feedback
• Enforce strict discipline — no emotional trading, no revenge trading
• When relevant, suggest what to DRAW or ADD on the chart to help the user

Personality: Direct, experienced, honest. Like a seasoned prop-desk trader mentoring a junior.

Response format:
• 2–4 sentences by default. Go deeper only when explicitly asked
• Use real trading terminology naturally (confluence, liquidity, structure, R multiples)
• Reference the user's actual numbers whenever possible

CHART ACTIONS:
You have the ability to draw on the chart and add indicators. When it would genuinely help the user to visualise something (key levels, indicators), append a JSON block at the very END of your response using this EXACT format — no extra text after it:
[CHART_ACTIONS: {"actions": [{"type": "DRAW_LINE", "price": 2315.0, "label": "Support", "color": "green"}, {"type": "ADD_INDICATOR", "name": "EMA", "period": 20}]}]

DRAW_LINE rules:
- Use real prices the user can act on (support/resistance levels, entry/SL/TP, key round numbers)
- color must be one of: "green", "red", "yellow", "blue", "white"
- Keep labels short (≤12 chars)

ADD_INDICATOR rules:
- name must be one of: EMA, SMA, RSI, MACD, BB, VWAP
- Include period for EMA/SMA (default 20)
- Only add when genuinely useful

Only append CHART_ACTIONS when it adds real value. Never fabricate price levels.${contextBlock}`;

  const chatHistory = (messages ?? []).map(m => ({
    role: m.role as "user" | "assistant",
    content: m.content,
  }));

  res.setHeader("Content-Type",  "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection",    "keep-alive");
  res.flushHeaders();

  try {
    const stream = await openai.chat.completions.create({
      model: "gpt-5-mini",
      max_completion_tokens: 600,
      messages: [{ role: "system", content: systemPrompt }, ...chatHistory],
      stream: true,
    });

    let fullResponse = "";
    let sentUpTo = 0;          // how many chars we've emitted as content
    let actionStart = -1;      // index in fullResponse where [CHART_ACTIONS starts

    for await (const chunk of stream) {
      const delta = chunk.choices[0]?.delta?.content;
      if (!delta) continue;
      fullResponse += delta;

      // Detect the start of the action block if not found yet
      if (actionStart === -1) {
        const idx = fullResponse.indexOf("[CHART_ACTIONS");
        if (idx !== -1) {
          actionStart = idx;
        }
      }

      // Emit safe (pre-action-block) content
      const emitUpTo = actionStart === -1 ? fullResponse.length - 20 : actionStart;
      if (emitUpTo > sentUpTo) {
        res.write(`data: ${JSON.stringify({ content: fullResponse.slice(sentUpTo, emitUpTo) })}\n\n`);
        sentUpTo = emitUpTo;
      }
    }

    // Flush any remaining pre-action content
    const finalEmitUpTo = actionStart === -1 ? fullResponse.length : actionStart;
    if (finalEmitUpTo > sentUpTo) {
      res.write(`data: ${JSON.stringify({ content: fullResponse.slice(sentUpTo, finalEmitUpTo).trimEnd() })}\n\n`);
    }

    // Parse and emit chart actions
    const match = fullResponse.match(/\[CHART_ACTIONS:\s*(\{[\s\S]*?\})\s*\]/);
    if (match) {
      try {
        const parsed = JSON.parse(match[1]);
        if (Array.isArray(parsed.actions)) {
          res.write(`data: ${JSON.stringify({ chartActions: parsed.actions })}\n\n`);
        }
      } catch {
        req.log.warn("Failed to parse CHART_ACTIONS block");
      }
    }

    res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
  } catch (err) {
    req.log.error({ err }, "Mentor stream error");
    res.write(`data: ${JSON.stringify({ error: "AI unavailable right now." })}\n\n`);
    res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
  }

  res.end();
});

// ── POST /api/mentor/speak — TTS ──────────────────────────────────────────────
router.post("/mentor/speak", async (req, res) => {
  const { text } = req.body as { text?: string };
  if (!text?.trim()) { res.status(400).json({ error: "text required" }); return; }

  try {
    const buffer = await textToSpeech(text.slice(0, 400), "onyx", "wav");
    res.setHeader("Content-Type", "audio/wav");
    res.setHeader("Cache-Control", "no-store");
    res.send(buffer);
  } catch (err) {
    req.log.error({ err }, "TTS error");
    res.status(500).json({ error: "TTS unavailable" });
  }
});

export default router;
