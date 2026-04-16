import { Router } from "express";
import { openai } from "@workspace/integrations-openai-ai-server";

const router = Router();

router.post("/openai/chat", async (req, res) => {
  try {
    const { messages = [], context = {} } = req.body as {
      messages: { role: "user" | "assistant"; content: string }[];
      context: {
        fridge?: { name: string; daysLeft?: number }[];
        pantry?: { name: string; daysLeft?: number }[];
        groceryList?: { name: string; checked?: boolean }[];
      };
    };

    const fridgeList =
      context.fridge && context.fridge.length > 0
        ? context.fridge
            .map((i) => `  - ${i.name}${i.daysLeft !== undefined ? ` (${i.daysLeft} days left)` : ""}`)
            .join("\n")
        : "  (empty)";

    const pantryList =
      context.pantry && context.pantry.length > 0
        ? context.pantry
            .map((i) => `  - ${i.name}${i.daysLeft !== undefined ? ` (${i.daysLeft} days left)` : ""}`)
            .join("\n")
        : "  (empty)";

    const groceryList =
      context.groceryList && context.groceryList.length > 0
        ? context.groceryList.map((i) => `  - ${i.name}${i.checked ? " ✓" : ""}`).join("\n")
        : "  (empty)";

    const systemPrompt = `You are Foody AI, a friendly and helpful food management assistant built into the FreshCheck app.

You help users manage their fridge, pantry, and grocery list. You can answer questions about their food inventory, suggest recipes based on what they have, warn about expiring items, and give general food and cooking advice.

Here is the user's current food inventory:

**Fridge:**
${fridgeList}

**Pantry:**
${pantryList}

**Grocery List:**
${groceryList}

Guidelines:
- Be friendly, concise, and helpful.
- Use the inventory data above to give personalized answers.
- When suggesting recipes, prioritize ingredients the user already has.
- Warn about items expiring within 3 days.
- Use emojis sparingly to keep the tone warm.
- Keep responses focused and not too long.
- If the user asks to add/remove items, explain that they should use the quick action buttons or type the command (the app will handle it), since you cannot modify their inventory directly.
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
