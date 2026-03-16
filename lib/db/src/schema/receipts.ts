import { pgTable, serial, text, real, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const receiptsTable = pgTable("receipts", {
  id: serial("id").primaryKey(),
  receiptNumber: text("receipt_number").notNull(),
  storeName: text("store_name").notNull(),
  totalPrice: real("total_price").notNull(),
  date: text("date").notNull(),
  time: text("time"),
  itemCount: integer("item_count"),
});

export const insertReceiptSchema = createInsertSchema(receiptsTable).omit({ id: true });
export type InsertReceipt = z.infer<typeof insertReceiptSchema>;
export type Receipt = typeof receiptsTable.$inferSelect;
