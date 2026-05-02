import { Router, type IRouter } from "express";
import { db, usersTable, answersTable } from "@workspace/db";
import { eq, sql } from "drizzle-orm";

const router: IRouter = Router();

// POST /api/answers — save answer, update XP + streak, return updated user
router.post("/answers", async (req, res) => {
  const { user_id, question_id, selected_answer, correct } = req.body as {
    user_id?: number;
    question_id?: string;
    selected_answer?: number;
    correct?: boolean;
  };

  if (
    typeof user_id !== "number" ||
    typeof question_id !== "string" ||
    typeof selected_answer !== "number" ||
    typeof correct !== "boolean"
  ) {
    res.status(400).json({ error: "Missing or invalid fields" });
    return;
  }

  try {
    // Insert the answer record
    const [answer] = await db
      .insert(answersTable)
      .values({ userId: user_id, questionId: question_id, selectedAnswer: selected_answer, correct })
      .returning();

    // Update XP and streak atomically
    // XP: +10 if correct, -5 if wrong (floor at 0)
    // streak: +1 if correct, reset to 0 if wrong
    const [updatedUser] = await db
      .update(usersTable)
      .set({
        xp: correct
          ? sql`${usersTable.xp} + 10`
          : sql`GREATEST(${usersTable.xp} - 5, 0)`,
        streak: correct
          ? sql`${usersTable.streak} + 1`
          : sql`0`,
        updatedAt: new Date(),
      })
      .where(eq(usersTable.id, user_id))
      .returning();

    if (!updatedUser) {
      res.status(404).json({ error: "User not found" });
      return;
    }

    req.log.info({ userId: user_id, correct, xp: updatedUser.xp, streak: updatedUser.streak }, "Answer saved");

    res.status(201).json({
      answer,
      user: {
        id: updatedUser.id,
        xp: updatedUser.xp,
        streak: updatedUser.streak,
      },
    });
  } catch (err) {
    req.log.error({ err }, "Failed to save answer");
    res.status(500).json({ error: "Database error" });
  }
});

export default router;
