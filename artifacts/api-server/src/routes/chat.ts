import { Router, type IRouter } from "express";
import { SendChatMessageBody } from "@workspace/api-zod";

const router: IRouter = Router();

const responses = [
  { reply: "✅ Done! Added to your list. 💡 You usually buy bread too — want to add it?", suggestions: ["Yes, add it", "No thanks"] },
  { reply: "🎉 Your shopping list is ready. 4 items totaling ₪43.60", suggestions: [] },
  { reply: "🥛 Milk expires today — want me to add it to your shopping list?", suggestions: ["Yes, add it", "No thanks"] },
  { reply: "Here are some recipe suggestions based on what's expiring soon: 🍅 Tomato pasta, 🧀 Cheese omelette", suggestions: ["Show recipes", "Not now"] },
];

let responseIndex = 0;

router.post("/chat", async (req, res) => {
  const { message } = SendChatMessageBody.parse(req.body);
  const lower = message.toLowerCase();

  let reply = responses[responseIndex % responses.length];
  responseIndex++;

  if (lower.includes("milk") || lower.includes("add")) {
    reply = { reply: "✅ Milk added to your shopping list! 💡 You usually buy bread too — want to add it?", suggestions: ["Yes, add it", "No thanks"] };
  } else if (lower.includes("yes") || lower.includes("add")) {
    reply = { reply: "🎉 Great! Your shopping list is ready. 4 items totaling ₪43.60", suggestions: [] };
  } else if (lower.includes("recipe") || lower.includes("cook")) {
    reply = { reply: "Here are some recipe suggestions based on what's expiring soon: 🍅 Tomato pasta, 🧀 Cheese omelette, 🥚 Egg salad", suggestions: ["Show recipes", "Not now"] };
  }

  res.json(reply);
});

export default router;
