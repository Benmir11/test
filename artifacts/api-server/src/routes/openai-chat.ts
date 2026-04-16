import { Router } from "express";
import { openai } from "@workspace/integrations-openai-ai-server";

const router = Router();

const MAX_MESSAGES = 20;
const MAX_CONTEXT_ITEMS = 100;
const MAX_RECEIPTS = 60;

router.post("/openai/chat", async (req, res) => {
  try {
    const body = req.body;

    if (!body || typeof body !== "object") {
      res.status(400).json({ error: "Invalid request body" });
      return;
    }

    const rawMessages: unknown = body.messages;
    const rawContext: unknown = body.context;

    if (rawMessages !== undefined && !Array.isArray(rawMessages)) {
      res.status(400).json({ error: "messages must be an array" });
      return;
    }

    const messages: { role: "user" | "assistant"; content: string }[] = (
      Array.isArray(rawMessages) ? rawMessages : []
    )
      .filter(
        (m): m is { role: "user" | "assistant"; content: string } =>
          m !== null &&
          typeof m === "object" &&
          (m.role === "user" || m.role === "assistant") &&
          typeof m.content === "string",
      )
      .slice(-MAX_MESSAGES);

    const ctx = rawContext && typeof rawContext === "object" ? (rawContext as Record<string, unknown>) : {};

    const toNamedList = (arr: unknown): { name: string; daysLeft?: number }[] =>
      Array.isArray(arr)
        ? arr
            .filter(
              (i): i is { name: string } =>
                i !== null && typeof i === "object" && typeof (i as Record<string, unknown>).name === "string",
            )
            .slice(0, MAX_CONTEXT_ITEMS)
        : [];

    const toCheckedList = (arr: unknown): { name: string; checked?: boolean }[] =>
      Array.isArray(arr)
        ? arr
            .filter(
              (i): i is { name: string } =>
                i !== null && typeof i === "object" && typeof (i as Record<string, unknown>).name === "string",
            )
            .slice(0, MAX_CONTEXT_ITEMS)
        : [];

    type ReceiptEntry = { date: string; storeName: string; totalPrice: number; itemCount: number; receiptNumber?: string };
    const toReceiptList = (arr: unknown): ReceiptEntry[] =>
      Array.isArray(arr)
        ? arr
            .filter(
              (i): i is ReceiptEntry =>
                i !== null &&
                typeof i === "object" &&
                typeof (i as Record<string, unknown>).date === "string" &&
                typeof (i as Record<string, unknown>).storeName === "string" &&
                typeof (i as Record<string, unknown>).totalPrice === "number",
            )
            .slice(0, MAX_RECEIPTS)
        : [];

    const fridge = toNamedList(ctx.fridge);
    const pantry = toNamedList(ctx.pantry);
    const groceryList = toCheckedList(ctx.groceryList);
    const receiptHistory = toReceiptList(ctx.receiptHistory);
    const today = typeof ctx.today === "string" ? ctx.today : new Date().toISOString().split("T")[0];

    // ── Format inventory sections ─────────────────────────────────────────────

    const fridgeStr =
      fridge.length > 0
        ? fridge.map((i) => `  - ${i.name}${i.daysLeft !== undefined ? ` (${i.daysLeft} days left)` : ""}`).join("\n")
        : "  (empty)";

    const pantryStr =
      pantry.length > 0
        ? pantry.map((i) => `  - ${i.name}${i.daysLeft !== undefined ? ` (${i.daysLeft} days left)` : ""}`).join("\n")
        : "  (empty)";

    const groceryStr =
      groceryList.length > 0
        ? groceryList.map((i) => `  - ${i.name}${(i as { checked?: boolean }).checked ? " ✓" : ""}`).join("\n")
        : "  (empty)";

    // ── Pre-compute receipt analytics ─────────────────────────────────────────

    let receiptsStr = "  (no receipts)";
    let spendingInsights = "";

    if (receiptHistory.length > 0) {
      // Sort descending by date
      const sorted = [...receiptHistory].sort((a, b) => b.date.localeCompare(a.date));

      // Format receipt list
      receiptsStr = sorted
        .map(
          (r) =>
            `  ${r.date} | ${r.storeName.padEnd(12)} | $${r.totalPrice.toFixed(2).padStart(7)} | ${r.itemCount} items`,
        )
        .join("\n");

      // Monthly spending totals
      const byMonth: Record<string, number> = {};
      for (const r of sorted) {
        const ym = r.date.substring(0, 7);
        byMonth[ym] = (byMonth[ym] ?? 0) + r.totalPrice;
      }
      const monthLines = Object.entries(byMonth)
        .sort(([a], [b]) => b.localeCompare(a))
        .map(([ym, total]) => `  ${ym}: $${total.toFixed(2)}`)
        .join("\n");

      // Per-store totals and visit counts
      const byStore: Record<string, { total: number; visits: number; items: number }> = {};
      for (const r of sorted) {
        if (!byStore[r.storeName]) byStore[r.storeName] = { total: 0, visits: 0, items: 0 };
        byStore[r.storeName].total += r.totalPrice;
        byStore[r.storeName].visits += 1;
        byStore[r.storeName].items += r.itemCount;
      }
      const storeLines = Object.entries(byStore)
        .sort(([, a], [, b]) => b.total - a.total)
        .map(([name, s]) => {
          const avgPerItem = s.items > 0 ? (s.total / s.items).toFixed(2) : "N/A";
          return `  ${name}: $${s.total.toFixed(2)} total, ${s.visits} visits, avg $${avgPerItem}/item`;
        })
        .join("\n");

      // Cheapest basket = lowest average price per item across all receipts at that store
      const cheapestStore = Object.entries(byStore)
        .filter(([, s]) => s.items > 0)
        .sort(([, a], [, b]) => a.total / a.items - b.total / b.items)[0];

      const cheapestLine = cheapestStore
        ? `  Cheapest basket (avg per item): ${cheapestStore[0]} at $${(cheapestStore[1].total / cheapestStore[1].items).toFixed(2)}/item`
        : "";

      // 3-month spending
      const todayDate = new Date(today);
      const threeMonthsAgo = new Date(todayDate);
      threeMonthsAgo.setMonth(threeMonthsAgo.getMonth() - 3);
      const recent3m = sorted.filter((r) => new Date(r.date) >= threeMonthsAgo);
      const total3m = recent3m.reduce((s, r) => s + r.totalPrice, 0);
      const recent1m = sorted.filter((r) => {
        const d = new Date(todayDate);
        d.setMonth(d.getMonth() - 1);
        return new Date(r.date) >= d;
      });
      const total1m = recent1m.reduce((s, r) => s + r.totalPrice, 0);

      spendingInsights = `
**Spending summary (computed):**
  Today's date: ${today}
  Last 3 months total: $${total3m.toFixed(2)} (${recent3m.length} receipts)
  Last 1 month total: $${total1m.toFixed(2)} (${recent1m.length} receipts)

**Monthly breakdown:**
${monthLines}

**Per-store breakdown:**
${storeLines}

**Basket value insight:**
${cheapestLine}`;
    }

    // ── System prompt ─────────────────────────────────────────────────────────

    const systemPrompt = `You are Foody AI, a friendly and knowledgeable food management assistant inside the FreshCheck app.

Today's date: ${today}

You have full access to the user's data: fridge/pantry inventory, grocery list, and complete shopping receipt history. Use this data to give precise, personalised answers.

═══════════════════════════════════════
CURRENT INVENTORY
═══════════════════════════════════════
**Fridge:**
${fridgeStr}

**Pantry:**
${pantryStr}

**Grocery List:**
${groceryStr}

═══════════════════════════════════════
RECEIPT HISTORY (${receiptHistory.length} receipts)
format: date | store | total | items
═══════════════════════════════════════
${receiptsStr}

${spendingInsights}

═══════════════════════════════════════
CAPABILITIES & GUIDELINES
═══════════════════════════════════════
You CAN answer accurately:
- "How much did I spend in the last 3/6/12 months?" → use the computed totals above
- "Which store did I visit most?" → count visits per store
- "Where is the cheapest basket?" → use avg price-per-item per store
- "What's expiring soon?" → check fridge/pantry daysLeft
- "Give me recipe ideas" → use current inventory
- "Which month was most expensive?" → use monthly breakdown

Important limitations to be upfront about:
- Receipts contain store name, date, total, and item COUNT only. Individual product names per receipt are NOT available, so you CANNOT say exactly which product was bought most. However, you can report which store was visited most and spending patterns.

General guidelines:
- Be friendly, concise, and precise — use the actual numbers from the data.
- Format money answers clearly (e.g. "$312.40").
- Use the inventory daysLeft values for expiry answers.
- Respond in the same language as the user.
- If the user asks to add/remove items, tell them to type "Add [item] to fridge/pantry" or "Remove [item]".`;

    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Connection", "keep-alive");
    res.setHeader("Access-Control-Allow-Origin", "*");

    const chatMessages: { role: "system" | "user" | "assistant"; content: string }[] = [
      { role: "system", content: systemPrompt },
      ...messages,
    ];

    const stream = await openai.chat.completions.create({
      model: "gpt-5.2",
      max_completion_tokens: 8192,
      messages: chatMessages,
      stream: true,
    });

    for await (const chunk of stream) {
      const content = chunk.choices[0]?.delta?.content;
      if (content) {
        res.write(`data: ${JSON.stringify({ content })}\n\n`);
      }
    }

    res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
    res.end();
  } catch (err) {
    console.error("OpenAI chat error:", err);
    if (!res.headersSent) {
      res.status(500).json({ error: "AI service unavailable" });
    } else {
      res.write(`data: ${JSON.stringify({ error: "AI service error" })}\n\n`);
      res.end();
    }
  }
});

export default router;
