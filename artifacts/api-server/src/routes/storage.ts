import { Router, type IRouter } from "express";
import { db, storageItemsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import {
  CreateStorageItemBody,
  UpdateStorageItemBody,
  UpdateStorageItemParams,
  DeleteStorageItemParams,
  GetStorageItemsQueryParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/storage", async (req, res) => {
  const query = GetStorageItemsQueryParams.parse(req.query);
  let items;
  if (query.location) {
    items = await db
      .select()
      .from(storageItemsTable)
      .where(eq(storageItemsTable.location, query.location))
      .orderBy(storageItemsTable.shelf, storageItemsTable.id);
  } else {
    items = await db.select().from(storageItemsTable).orderBy(storageItemsTable.shelf, storageItemsTable.id);
  }
  res.json(items);
});

router.post("/storage", async (req, res) => {
  const body = CreateStorageItemBody.parse(req.body);
  const [item] = await db.insert(storageItemsTable).values(body).returning();
  res.status(201).json(item);
});

router.put("/storage/:id", async (req, res) => {
  const { id } = UpdateStorageItemParams.parse(req.params);
  const body = UpdateStorageItemBody.parse(req.body);
  const [item] = await db
    .update(storageItemsTable)
    .set(body)
    .where(eq(storageItemsTable.id, id))
    .returning();
  res.json(item);
});

router.delete("/storage/:id", async (req, res) => {
  const { id } = DeleteStorageItemParams.parse(req.params);
  await db.delete(storageItemsTable).where(eq(storageItemsTable.id, id));
  res.status(204).send();
});

export default router;
