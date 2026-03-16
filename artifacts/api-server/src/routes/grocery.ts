import { Router, type IRouter } from "express";
import { db, groceryItemsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import {
  CreateGroceryItemBody,
  UpdateGroceryItemBody,
  UpdateGroceryItemParams,
  DeleteGroceryItemParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/grocery", async (_req, res) => {
  const items = await db.select().from(groceryItemsTable).orderBy(groceryItemsTable.id);
  res.json(items);
});

router.post("/grocery", async (req, res) => {
  const body = CreateGroceryItemBody.parse(req.body);
  const [item] = await db.insert(groceryItemsTable).values(body).returning();
  res.status(201).json(item);
});

router.put("/grocery/:id", async (req, res) => {
  const { id } = UpdateGroceryItemParams.parse(req.params);
  const body = UpdateGroceryItemBody.parse(req.body);
  const [item] = await db
    .update(groceryItemsTable)
    .set(body)
    .where(eq(groceryItemsTable.id, id))
    .returning();
  res.json(item);
});

router.delete("/grocery/:id", async (req, res) => {
  const { id } = DeleteGroceryItemParams.parse(req.params);
  await db.delete(groceryItemsTable).where(eq(groceryItemsTable.id, id));
  res.status(204).send();
});

export default router;
