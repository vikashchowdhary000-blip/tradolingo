import { Router, type IRouter } from "express";
import { db, usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router: IRouter = Router();

// POST /api/users — upsert user by email, return profile
router.post("/users", async (req, res) => {
  const { email } = req.body as { email?: string };

  if (!email || typeof email !== "string" || !email.includes("@")) {
    res.status(400).json({ error: "Valid email is required" });
    return;
  }

  try {
    // Try to find existing user
    const existing = await db
      .select()
      .from(usersTable)
      .where(eq(usersTable.email, email.toLowerCase().trim()))
      .limit(1);

    if (existing.length > 0) {
      req.log.info({ userId: existing[0].id }, "User login");
      res.json({ user: existing[0] });
      return;
    }

    // Create new user
    const [created] = await db
      .insert(usersTable)
      .values({ email: email.toLowerCase().trim(), xp: 0, streak: 0 })
      .returning();

    req.log.info({ userId: created.id }, "User created");
    res.status(201).json({ user: created });
  } catch (err) {
    req.log.error({ err }, "Failed to upsert user");
    res.status(500).json({ error: "Database error" });
  }
});

// GET /api/users/:id — get user profile
router.get("/users/:id", async (req, res) => {
  const id = parseInt(req.params.id, 10);
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid user id" });
    return;
  }

  try {
    const [user] = await db
      .select()
      .from(usersTable)
      .where(eq(usersTable.id, id))
      .limit(1);

    if (!user) {
      res.status(404).json({ error: "User not found" });
      return;
    }

    res.json({ user });
  } catch (err) {
    req.log.error({ err }, "Failed to get user");
    res.status(500).json({ error: "Database error" });
  }
});

export default router;
