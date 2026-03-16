import { Router, type IRouter } from "express";
import { db, receiptsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import {
  CreateReceiptBody,
  GetReceiptParams,
  DeleteReceiptParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/receipts", async (_req, res) => {
  const items = await db.select().from(receiptsTable).orderBy(receiptsTable.id);
  res.json(items);
});

router.post("/receipts", async (req, res) => {
  const body = CreateReceiptBody.parse(req.body);
  const count = await db.select().from(receiptsTable);
  const receiptNumber = `RC-${String(count.length + 1).padStart(3, "0")}`;
  const [item] = await db.insert(receiptsTable).values({ ...body, receiptNumber }).returning();
  res.status(201).json(item);
});

router.get("/receipts/:id", async (req, res) => {
  const { id } = GetReceiptParams.parse(req.params);
  const [item] = await db.select().from(receiptsTable).where(eq(receiptsTable.id, id));
  if (!item) return res.status(404).json({ error: "Not found" });
  res.json(item);
});

router.delete("/receipts/:id", async (req, res) => {
  const { id } = DeleteReceiptParams.parse(req.params);
  await db.delete(receiptsTable).where(eq(receiptsTable.id, id));
  res.status(204).send();
});

export default router;
