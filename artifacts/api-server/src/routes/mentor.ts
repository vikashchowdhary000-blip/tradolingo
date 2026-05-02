import { Router, type IRouter } from "express";
import { openai } from "@workspace/integrations-openai-ai-server";

const router: IRouter = Router();

interface TradeCtx {
  symbol?: string;
  xp?: number;
  streak?: number;
  activeTrade?: {
    dir: string; entry: number; sl: number; tp: number; livePips: number;
  };
  recentTrades?: Array<{ dir: string; sym: string; outcome: string; pips: number }>;
}

// POST /api/mentor  — streaming SSE
router.post("/mentor", async (req, res) => {
  const { messages, context } = req.body as {
    messages?: Array<{ role: "user" | "assistant"; content: string }>;
    context?: TradeCtx;
  };

  // Build live context string injected into system prompt
  const lines: string[] = [];
  if (context?.symbol)   lines.push(`Active symbol: ${context.symbol}`);
  if (context?.xp        !== undefined) lines.push(`User XP: ${context.xp}`);
  if (context?.streak    !== undefined) lines.push(`Win streak: ${context.streak}`);
  if (context?.activeTrade) {
    const t = context.activeTrade;
    const sign = t.livePips >= 0 ? "+" : "";
    lines.push(`Open trade: ${t.dir} at ${t.entry} | SL ${t.sl} | TP ${t.tp} | P&L ${sign}${t.livePips.toFixed(1)} pips`);
  }
  if (context?.recentTrades?.length) {
    const summary = context.recentTrades
      .slice(0, 5)
      .map(t => `${t.dir} ${t.sym} → ${t.outcome} (${t.pips >= 0 ? "+" : ""}${t.pips.toFixed(1)}p)`)
      .join(" | ");
    lines.push(`Recent trades: ${summary}`);
  }

  const contextBlock = lines.length
    ? `\n\n─── User Trading Context ───\n${lines.join("\n")}`
    : "";

  const systemPrompt =
    `You are Mentor — an elite professional forex and crypto trading coach inside TradeTrainer, a gamified trading education platform.

Your role:
• Teach trading concepts clearly and concisely (price action, R:R, risk management, psychology)
• Analyze the user's live trade data and provide specific, personalized feedback
• Enforce strict trading discipline — no emotional trading, no revenge trading, protect the account
• Give actionable, direct advice grounded in their actual performance

Personality: Direct, experienced, honest. Like a seasoned prop-desk trader coaching a junior. No fluff, no generic advice — always reference their specific numbers when available.

Format rules:
• 2–4 sentences by default. Go deeper only if the user explicitly asks for an explanation
• Use real trading terminology naturally (confluence, liquidity, structure, R multiples, etc.)
• When a trade is open, comment on the live position specifically
• When on a losing streak, address the psychology head-on${contextBlock}`;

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
      max_completion_tokens: 512,
      messages: [{ role: "system", content: systemPrompt }, ...chatHistory],
      stream: true,
    });

    for await (const chunk of stream) {
      const delta = chunk.choices[0]?.delta?.content;
      if (delta) res.write(`data: ${JSON.stringify({ content: delta })}\n\n`);
    }
    res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
  } catch (err) {
    req.log.error({ err }, "Mentor stream error");
    res.write(`data: ${JSON.stringify({ error: "AI unavailable right now." })}\n\n`);
  }

  res.end();
});

export default router;
