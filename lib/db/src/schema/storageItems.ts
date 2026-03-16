import { pgTable, serial, text, integer, real } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const storageItemsTable = pgTable("storage_items", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  location: text("location").notNull(),
  shelf: text("shelf").notNull(),
  expiryDate: text("expiry_date").notNull(),
  daysLeft: integer("days_left").notNull().default(0),
  quantity: integer("quantity").default(1),
  emoji: text("emoji"),
  estimatedPrice: real("estimated_price"),
});

export const insertStorageItemSchema = createInsertSchema(storageItemsTable).omit({ id: true });
export type InsertStorageItem = z.infer<typeof insertStorageItemSchema>;
export type StorageItem = typeof storageItemsTable.$inferSelect;
