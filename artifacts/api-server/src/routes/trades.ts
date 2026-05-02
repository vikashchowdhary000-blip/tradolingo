import { Router, type IRouter } from "express";
import { db, usersTable, tradesTable } from "@workspace/db";
import { eq, sql } from "drizzle-orm";

const router: IRouter = Router();

// POST /api/trades — save trade result, update XP + streak
router.post("/trades", async (req, res) => {
  const { user_id, symbol, direction, entry_price, sl_price, tp_price, exit_price, outcome } = req.body as {
    user_id?: number;
    symbol?: string;
    direction?: string;
    entry_price?: number;
    sl_price?: number;
    tp_price?: number;
    exit_price?: number;
    outcome?: "WIN" | "LOSS";
  };

  if (
    typeof symbol !== "string" ||
    (direction !== "BUY" && direction !== "SELL") ||
    typeof entry_price !== "number" ||
    typeof sl_price !== "number" ||
    typeof tp_price !== "number" ||
    typeof exit_price !== "number" ||
    (outcome !== "WIN" && outcome !== "LOSS")
  ) {
    res.status(400).json({ error: "Missing or invalid fields" });
    return;
  }

  const win = outcome === "WIN";
  // WIN: +25 XP, streak +1 | LOSS: -10 XP (floor 0), streak reset
  const xpChange = win ? 25 : -10;

  try {
    const [trade] = await db
      .insert(tradesTable)
      .values({
        userId: typeof user_id === "number" ? user_id : null,
        symbol,
        direction,
        entryPrice: String(entry_price),
        slPrice: String(sl_price),
        tpPrice: String(tp_price),
        exitPrice: String(exit_price),
        outcome,
        xpChange: win ? 25 : -10,
      })
      .returning();

    // Only update user stats if a real user is logged in
    let updatedUser = null;
    if (typeof user_id === "number" && user_id > 0) {
      const rows = await db
        .update(usersTable)
        .set({
          xp: win
            ? sql`${usersTable.xp} + 25`
            : sql`GREATEST(${usersTable.xp} - 10, 0)`,
          streak: win
            ? sql`${usersTable.streak} + 1`
            : sql`0`,
          updatedAt: new Date(),
        })
        .where(eq(usersTable.id, user_id))
        .returning();
      updatedUser = rows[0] ?? null;
    }

    req.log.info(
      { tradeId: trade.id, userId: user_id ?? null, outcome, xpChange },
      "Trade saved",
    );

    res.status(201).json({
      trade,
      user: updatedUser
        ? { id: updatedUser.id, xp: updatedUser.xp, streak: updatedUser.streak }
        : null,
    });
  } catch (err) {
    req.log.error({ err }, "Failed to save trade");
    res.status(500).json({ error: "Database error" });
  }
});

export default router;
