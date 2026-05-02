import { pgTable, serial, integer, varchar, numeric, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { usersTable } from "./users";

export const tradesTable = pgTable("trades", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => usersTable.id, { onDelete: "cascade" }),
  symbol: varchar("symbol", { length: 20 }).notNull(),
  direction: varchar("direction", { length: 4 }).notNull(),
  entryPrice: numeric("entry_price", { precision: 14, scale: 5 }).notNull(),
  slPrice: numeric("sl_price", { precision: 14, scale: 5 }).notNull(),
  tpPrice: numeric("tp_price", { precision: 14, scale: 5 }).notNull(),
  exitPrice: numeric("exit_price", { precision: 14, scale: 5 }).notNull(),
  outcome: varchar("outcome", { length: 4 }).notNull(),
  xpChange: integer("xp_change").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertTradeSchema = createInsertSchema(tradesTable).omit({
  id: true,
  createdAt: true,
});
export type InsertTrade = z.infer<typeof insertTradeSchema>;
export type Trade = typeof tradesTable.$inferSelect;
