import { Router, type IRouter } from "express";
import { db, receiptsTable } from "@workspace/db";
import { GetPurchaseHistoryQueryParams } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/history", async (req, res) => {
  const query = GetPurchaseHistoryQueryParams.parse(req.query);
  const period = query.period || "1M";

  const now = new Date();
  let cutoffDate = new Date();
  if (period === "1M") cutoffDate.setMonth(now.getMonth() - 1);
  else if (period === "3M") cutoffDate.setMonth(now.getMonth() - 3);
  else if (period === "6M") cutoffDate.setMonth(now.getMonth() - 6);

  const allReceipts = await db.select().from(receiptsTable).orderBy(receiptsTable.id);

  const filtered = allReceipts.filter((r) => {
    try {
      const parts = r.date.split("/");
      if (parts.length === 3) {
        const d = new Date(`${parts[2]}-${parts[1]}-${parts[0]}`);
        return d >= cutoffDate;
      }
    } catch {}
    return true;
  });

  const totalSpent = filtered.reduce((sum, r) => sum + r.totalPrice, 0);
  const stores = new Set(filtered.map((r) => r.storeName));

  const entries = filtered.map((r) => ({
    id: r.id,
    storeName: r.storeName,
    receiptNumber: r.receiptNumber,
    date: r.date,
    time: r.time || "",
    amount: r.totalPrice,
    itemCount: r.itemCount || 0,
  }));

  res.json({
    totalSpent,
    purchaseCount: filtered.length,
    storeCount: stores.size,
    entries,
  });
});

export default router;
