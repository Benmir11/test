import { pgTable, serial, text, boolean, real } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const groceryItemsTable = pgTable("grocery_items", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  checked: boolean("checked").notNull().default(false),
  estimatedPrice: real("estimated_price"),
  emoji: text("emoji"),
});

export const insertGroceryItemSchema = createInsertSchema(groceryItemsTable).omit({ id: true });
export type InsertGroceryItem = z.infer<typeof insertGroceryItemSchema>;
export type GroceryItem = typeof groceryItemsTable.$inferSelect;
