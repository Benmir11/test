import { Router } from "express";
import { openai } from "@workspace/integrations-openai-ai-server";

const router = Router();

const MAX_MESSAGES = 20;
const MAX_CONTEXT_ITEMS = 100;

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
            .filter((i): i is { name: string } => i !== null && typeof i === "object" && typeof (i as Record<string, unknown>).name === "string")
            .slice(0, MAX_CONTEXT_ITEMS)
        : [];

    const toCheckedList = (arr: unknown): { name: string; checked?: boolean }[] =>
      Array.isArray(arr)
        ? arr
            .filter((i): i is { name: string } => i !== null && typeof i === "object" && typeof (i as Record<string, unknown>).name === "string")
            .slice(0, MAX_CONTEXT_ITEMS)
        : [];

    const fridge = toNamedList(ctx.fridge);
    const pantry = toNamedList(ctx.pantry);
    const groceryList = toCheckedList(ctx.groceryList);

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

    const systemPrompt = `You are Foody AI, a friendly and helpful food management assistant built into the FreshCheck app.

You help users manage their fridge, pantry, and grocery list. You can answer questions about their food inventory, suggest recipes based on what they have, warn about expiring items, and give general food and cooking advice.

Here is the user's current food inventory:

**Fridge:**
${fridgeStr}

**Pantry:**
${pantryStr}

**Grocery List:**
${groceryStr}

Guidelines:
- Be friendly, concise, and helpful.
- Use the inventory data above to give personalized answers.
- When suggesting recipes, prioritize ingredients the user already has.
- Warn about items expiring within 3 days.
- Use emojis sparingly to keep the tone warm.
- Keep responses focused and not too long.
- If the user asks to add/remove items, explain that they should type a command like "Add milk to fridge" or "Remove eggs" since you cannot modify inventory directly.
- Always respond in the same language the user is writing in.`;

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
