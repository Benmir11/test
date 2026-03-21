import { useRef, useState } from "react";
import { Header } from "@/components/layout/Header";
import { MobileContainer } from "@/components/layout/MobileContainer";
import { Sidebar } from "@/components/layout/Sidebar";
import { useLocalStore } from "@/hooks/use-local-store";
import { Camera, ChevronLeft, Clock, ImageIcon, Mic, Receipt, ScanLine, Send, Zap } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

// ─── Types ────────────────────────────────────────────────────────────────────

type Msg = {
  id: number;
  sender: "bot" | "user";
  text: string;
  suggestions?: string[];
};

type ConvState =
  | { step: "idle" }
  | { step: "await_location"; itemName: string }
  | { step: "await_expiry"; itemName: string; location: "fridge" | "pantry" }
  | { step: "await_remove_confirm"; itemName: string; location: "fridge" | "pantry" };

// ─── Quick-action card definitions ────────────────────────────────────────────

const QUICK_ACTIONS = [
  { emoji: "🧊", label: "Add to Fridge",    sub: "Track fridge items",  msg: "Add item to fridge" },
  { emoji: "📦", label: "Add to Pantry",    sub: "Track pantry items",  msg: "Add item to pantry" },
  { emoji: "🛒", label: "Grocery List",     sub: "Add to shopping list",msg: "Add item to my grocery list" },
  { emoji: "🧾", label: "Scan Receipt",     sub: "Upload a receipt",    msg: "scan receipt" },
  { emoji: "⏰", label: "Expiry Check",     sub: "See what's expiring", msg: "What's expiring soon?" },
  { emoji: "🗑️", label: "Remove Item",      sub: "Delete from storage", msg: "Remove item from storage" },
  { emoji: "🍳", label: "Recipe Ideas",     sub: "Cook with what I have",msg: "Give me recipe ideas" },
  { emoji: "📊", label: "My Stats",         sub: "View spending & history",msg: "Show my spending stats" },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────

const EMOJI_MAP: Record<string, string> = {
  milk: "🥛", cottage: "🧀", cheese: "🧀", butter: "🧈", eggs: "🥚",
  egg: "🥚", tomato: "🍅", tomatoes: "🍅", cucumber: "🥒", onion: "🧅",
  bread: "🍞", pasta: "🍝", rice: "🍚", corn: "🌽", tuna: "🐟",
  chickpeas: "🧆", oil: "🫒", sugar: "🍬", chicken: "🍗", beef: "🥩",
  fish: "🐟", yogurt: "🥛", cream: "🫙", juice: "🧃", apple: "🍎",
  banana: "🍌", orange: "🍊", lemon: "🍋", carrot: "🥕", lettuce: "🥬",
  spinach: "🥬", pepper: "🫑", avocado: "🥑", mushroom: "🍄", garlic: "🧄",
  potato: "🥔", shampoo: "🧴", soap: "🫧", coffee: "☕", chocolate: "🍫",
};

function getEmoji(name: string): string {
  const lower = name.toLowerCase();
  for (const [key, emoji] of Object.entries(EMOJI_MAP)) {
    if (lower.includes(key)) return emoji;
  }
  return "🥫";
}

function parseExpiry(text: string): { date: string; daysLeft: number } | null {
  const t = text.trim().toLowerCase();
  const today = new Date();
  const addDays = (n: number) => {
    const d = new Date(today);
    d.setDate(d.getDate() + n);
    return { date: d.toLocaleDateString("en-GB"), daysLeft: n };
  };
  if (t === "tomorrow") return addDays(1);
  if (t.includes("next week")) return addDays(7);
  const daysMatch = t.match(/^in\s+(\d+)\s+days?$/);
  if (daysMatch) return addDays(parseInt(daysMatch[1]));
  const slashMatch = text.trim().match(/^(\d{1,2})[\/\-](\d{1,2})(?:[\/\-](\d{2,4}))?$/);
  if (slashMatch) {
    const [, a, b, y] = slashMatch;
    const year = y ? (y.length === 2 ? "20" + y : y) : today.getFullYear().toString();
    const d = new Date(`${year}-${b.padStart(2, "0")}-${a.padStart(2, "0")}`);
    if (!isNaN(d.getTime())) {
      const diff = Math.round((d.getTime() - today.getTime()) / 86400000);
      return { date: d.toLocaleDateString("en-GB"), daysLeft: Math.max(0, diff) };
    }
  }
  const MONTHS: Record<string, string> = {
    jan:"01",feb:"02",mar:"03",apr:"04",may:"05",jun:"06",
    jul:"07",aug:"08",sep:"09",oct:"10",nov:"11",dec:"12",
  };
  const monthRe = Object.keys(MONTHS).join("|");
  const m1 = t.match(new RegExp(`(\\d{1,2})\\s+(${monthRe})(?:\\s+(\\d{2,4}))?`));
  const m2 = t.match(new RegExp(`(${monthRe})\\s+(\\d{1,2})(?:\\s+(\\d{2,4}))?`));
  const mo = m1 || m2;
  if (mo) {
    const day = m1 ? mo[1] : mo[2];
    const monKey = (m1 ? mo[2] : mo[1]).substring(0, 3);
    const yearStr = mo[3] ? (mo[3].length === 2 ? "20" + mo[3] : mo[3]) : today.getFullYear().toString();
    const d = new Date(`${yearStr}-${MONTHS[monKey]}-${day.padStart(2, "0")}`);
    if (!isNaN(d.getTime())) {
      const diff = Math.round((d.getTime() - today.getTime()) / 86400000);
      return { date: d.toLocaleDateString("en-GB"), daysLeft: Math.max(0, diff) };
    }
  }
  return null;
}

function detectAddStorage(text: string): { itemName: string; location?: "fridge" | "pantry" } | null {
  const t = text.toLowerCase().trim();
  if (!/add|put|insert|place|store/.test(t)) return null;
  let location: "fridge" | "pantry" | undefined;
  if (/fridge|refrigerator|frig|cold/.test(t)) location = "fridge";
  else if (/pantry|shelf|cabinet|cupboard|dry/.test(t)) location = "pantry";
  const nameMatch = t.match(/(?:add|put|insert|place|store)\s+(.+?)(?:\s+(?:to|in|into|the|at)\s+(?:the\s+)?(?:fridge|pantry|refrigerator|shelf|cupboard|cabinet|cold|dry)|$)/);
  if (!nameMatch) return null;
  const itemName = nameMatch[1].replace(/^(the|a|an|my|some)\s+/i,"").replace(/\s+(to|in|into|the|at)$/,"").trim();
  if (!itemName || itemName.length < 2) return null;
  return { itemName, location };
}

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

// Render bold markdown inline
function renderText(text: string) {
  return text.split("\n").map((line, i) => {
    const parts = line.split(/\*\*(.*?)\*\*/g);
    return (
      <p key={i} className={line === "" ? "h-2" : "leading-relaxed"}>
        {parts.map((part, j) =>
          j % 2 === 1 ? <strong key={j} className="font-bold text-white">{part}</strong> : part
        )}
      </p>
    );
  });
}

// ─── Component ────────────────────────────────────────────────────────────────

export function ChatPage() {
  const { addStorageItem, addGroceryItem, groceryItems, storageItems, removeStorageItem } = useLocalStore();
  const [view, setView] = useState<"chat" | "scan">("chat");
  const [scanMode, setScanMode] = useState<"expiry" | "receipt">("expiry");
  const [flashOn, setFlashOn] = useState(false);
  const [conv, setConv] = useState<ConvState>({ step: "idle" });
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [started, setStarted] = useState(false);
  const expiryInputRef = useRef<HTMLInputElement>(null);
  const receiptInputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  const pushMsg = (msg: Omit<Msg, "id">) => {
    const newMsg = { id: Date.now() + Math.random(), ...msg };
    setMessages(prev => [...prev, newMsg]);
    setTimeout(() => scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" }), 50);
  };

  const botReply = (text: string, suggestions?: string[]) => {
    setTimeout(() => {
      pushMsg({ sender: "bot", text, suggestions });
    }, 420);
  };

  const finalizeAdd = (itemName: string, location: "fridge" | "pantry", expiry: { date: string; daysLeft: number }) => {
    const label = cap(itemName);
    addStorageItem({
      name: label,
      location,
      shelf: "middle",
      expiryDate: expiry.date,
      daysLeft: expiry.daysLeft,
      emoji: getEmoji(itemName),
    });
    setConv({ step: "idle" });
    const icon = location === "fridge" ? "🧊" : "📦";
    botReply(
      `✅ **${label}** added to your ${location} ${icon}\n\nExpiry: **${expiry.date}** (${expiry.daysLeft} day${expiry.daysLeft !== 1 ? "s" : ""} left)\n\nAnything else I can help you with?`,
      ["Add another item", "Check expiry dates", "Done, thanks! 👍"],
    );
  };

  const processMessage = (text: string) => {
    const t = text.trim();
    if (!t) return;
    if (!started) setStarted(true);
    pushMsg({ sender: "user", text: t });
    const tl = t.toLowerCase();

    // ── State machine ──────────────────────────────────────────────────────
    if (conv.step === "await_expiry") {
      const expiry = parseExpiry(t);
      if (!expiry) {
        botReply(`Hmm, I couldn't read that date. Try:\n• "May 25"\n• "25/05"\n• "in 7 days"\n• "tomorrow"`);
        return;
      }
      finalizeAdd(conv.itemName, conv.location, expiry);
      return;
    }

    if (conv.step === "await_location") {
      if (/fridge|refrigerator|cold|1/.test(tl)) {
        setConv({ step: "await_expiry", itemName: conv.itemName, location: "fridge" });
        botReply(`🧊 Got it — fridge!\n\nWhat's the expiry date for **${cap(conv.itemName)}**?\n(e.g. "May 25", "in 7 days", "25/05")`);
      } else if (/pantry|shelf|cabinet|cupboard|dry|2/.test(tl)) {
        setConv({ step: "await_expiry", itemName: conv.itemName, location: "pantry" });
        botReply(`📦 Pantry it is!\n\nWhat's the expiry date for **${cap(conv.itemName)}**?\n(e.g. "Nov 2025", "in 180 days")`);
      } else {
        botReply("Please choose **fridge** or **pantry** 👇", ["Fridge 🧊", "Pantry 📦"]);
      }
      return;
    }

    // ── Greetings ──────────────────────────────────────────────────────────
    if (/^(hi|hey|hello|shalom|yo|sup)\b/.test(tl)) {
      botReply(`Hey there! 👋 What would you like to do today?\n\nI can help you manage your fridge, pantry, grocery list, receipts and more!`,
        ["Add to fridge", "Check expiry dates", "Recipe ideas", "Show grocery list"]);
      return;
    }

    // ── Help / what can you do ─────────────────────────────────────────────
    if (/help|what can you|what do you|how do (i|you)|capabilities|features/.test(tl)) {
      botReply(
        `Here's everything I can do for you 🌿\n\n🧊 **Storage** — Add & remove items from fridge/pantry\n🛒 **Grocery list** — Add, remove or clear your list\n⏰ **Expiry** — See what's expiring soon\n🧾 **Receipts** — Scan & save shopping receipts\n🍳 **Recipes** — Meal ideas from what you have\n📊 **Stats** — Spending history & insights\n\nJust type what you need!`,
        ["Add to fridge", "What's expiring?", "Recipe ideas"],
      );
      return;
    }

    // ── Add to grocery list ────────────────────────────────────────────────
    if (/add .+ (to |)(my |the |)(grocery|shopping|)(\s*)list/.test(tl) || /put .+ on.*(list)/.test(tl) || /add .+ to (my )?list/.test(tl)) {
      const nameMatch = tl.match(/(?:add|put)\s+(.+?)(?:\s+(?:to|on)\s+(?:my\s+|the\s+)?(?:grocery|shopping)?\s*list|$)/);
      if (nameMatch) {
        const name = cap(nameMatch[1].replace(/^(a|an|the|some)\s+/i, "").trim());
        addGroceryItem({ name, checked: false, estimatedPrice: parseFloat((Math.random() * 12 + 2).toFixed(2)), emoji: getEmoji(name) });
        botReply(`🛒 **${name}** added to your grocery list!\n\nYou now have **${groceryItems.length + 1}** items on your list.`,
          ["Add another item", "Show my list", "Done!"]);
        return;
      }
    }

    // ── Grocery list: add item (intent only) ──────────────────────────────
    if (/grocery list|shopping list|my list|grocery/.test(tl) && /add|update|new|put/.test(tl)) {
      botReply(`Sure! What item would you like to add to your grocery list?\n\nJust say: **"Add [item] to my list"**`, ["Add milk to my list", "Add bread to my list"]);
      return;
    }

    // ── Show grocery list ──────────────────────────────────────────────────
    if (/show.*(list|grocery)|what('s| is| are)? on my list|my grocery list|grocery list/.test(tl)) {
      if (groceryItems.length === 0) {
        botReply("Your grocery list is empty! 🛒\n\nWant me to add something?", ["Add milk", "Add bread", "Product suggestions"]);
      } else {
        const preview = groceryItems.slice(0, 6).map(i => `• ${i.emoji || "🛒"} ${i.name}`).join("\n");
        const more = groceryItems.length > 6 ? `\n...and ${groceryItems.length - 6} more` : "";
        botReply(`📋 Your grocery list (${groceryItems.length} items):\n\n${preview}${more}`, ["Add item to list", "Clear checked items"]);
      }
      return;
    }

    // ── Storage overview ───────────────────────────────────────────────────
    if (/what('s| is)? in my (fridge|pantry|storage|frig)|show (my )?(fridge|pantry|storage)|storage overview|check (fridge|pantry|storage)/.test(tl)) {
      const loc = /fridge|frig|refrigerator/.test(tl) ? "fridge" : /pantry/.test(tl) ? "pantry" : null;
      const items = loc ? storageItems.filter(i => i.location === loc) : storageItems;
      const label = loc ?? "storage";
      if (items.length === 0) {
        botReply(`Your ${label} is empty! Add items by saying **"Add [item] to ${loc ?? "fridge"}"**`, ["Add to fridge", "Add to pantry"]);
      } else {
        const preview = items.slice(0, 6).map(i => `• ${i.emoji || "🥫"} ${i.name} — ${i.daysLeft}d left`).join("\n");
        const more = items.length > 6 ? `\n...and ${items.length - 6} more items` : "";
        botReply(`${loc === "fridge" ? "🧊" : loc === "pantry" ? "📦" : "🗄️"} Your ${label} (${items.length} items):\n\n${preview}${more}`,
          ["What's expiring soon?", "Remove an item", "Add item"]);
      }
      return;
    }

    // ── Expiry check ───────────────────────────────────────────────────────
    if (/expir|soon|urgent|spoil|going bad|use up|use by|best before/.test(tl)) {
      const expiring = storageItems
        .filter(i => i.daysLeft !== undefined && i.daysLeft <= 5)
        .sort((a, b) => (a.daysLeft ?? 99) - (b.daysLeft ?? 99));
      if (expiring.length === 0) {
        botReply("✅ Great news! Nothing in your storage is expiring within the next 5 days.\n\nYour fridge & pantry are looking fresh! 🌿", ["Show full storage", "Recipe ideas"]);
      } else {
        const list = expiring.slice(0, 5).map(i =>
          `${i.daysLeft === 0 ? "🔴" : i.daysLeft! <= 2 ? "🟠" : "🟡"} **${i.name}** — ${i.daysLeft === 0 ? "expires today!" : `${i.daysLeft}d left`}`
        ).join("\n");
        botReply(`⏰ Items expiring soon:\n\n${list}\n\nWant me to find recipes that use these?`,
          ["Yes, recipe ideas!", "Remove expired items", "Remind me later"]);
      }
      return;
    }

    // ── Remove item ────────────────────────────────────────────────────────
    if (/remove|delete|throw|discard|get rid of|toss/.test(tl)) {
      const nameMatch = tl.match(/(?:remove|delete|throw(?:\s+away)?|discard|toss)\s+(.+?)(?:\s+(?:from|out of)\s+(?:the\s+)?(?:fridge|pantry|storage)?|$)/);
      if (nameMatch) {
        const itemName = nameMatch[1].replace(/^(the|a|an|my)\s+/i, "").trim();
        const found = storageItems.find(i => i.name.toLowerCase().includes(itemName.toLowerCase()));
        if (found) {
          removeStorageItem(found.id);
          botReply(`🗑️ **${found.name}** has been removed from your ${found.location}!\n\nAnything else you'd like to remove?`,
            ["Remove another item", "Show storage", "Done!"]);
        } else {
          const suggestions = storageItems.slice(0, 3).map(i => `Remove ${i.name}`);
          botReply(`I couldn't find **"${cap(itemName)}"** in your storage. Here are some items you have:`,
            suggestions.length ? suggestions : ["Show my storage"]);
        }
        return;
      }
      const allItems = storageItems.slice(0, 4).map(i => `Remove ${i.name}`);
      botReply(`Which item would you like to remove?\n\nSay: **"Remove [item name]"**\n\nOr pick from your storage:`,
        allItems.length ? allItems : ["Show my storage"]);
      return;
    }

    // ── Recipe ideas ───────────────────────────────────────────────────────
    if (/recipe|cook|meal|what can i (make|cook|eat)|dinner|lunch|breakfast|dish/.test(tl)) {
      const fridgeItems = storageItems.filter(i => i.location === "fridge").slice(0, 4).map(i => i.name);
      const pantryItems = storageItems.filter(i => i.location === "pantry").slice(0, 3).map(i => i.name);
      if (fridgeItems.length === 0 && pantryItems.length === 0) {
        botReply("Your storage seems empty! Add some items first and I'll suggest recipes based on what you have 🍳",
          ["Add to fridge", "Add to pantry"]);
      } else {
        const ingredients = [...fridgeItems, ...pantryItems].join(", ");
        botReply(
          `🍳 Based on what you have (${ingredients}), here are some ideas:\n\n🥗 **Quick Salad** — Use your fresh veggies with olive oil\n🍝 **Pasta Primavera** — Perfect with pantry pasta + fridge items\n🥘 **Stir Fry** — Fast, uses up veggies before they expire\n🥚 **Frittata** — Great way to use eggs + leftovers\n\nWant a specific recipe with any of these?`,
          ["Pasta recipe", "Salad recipe", "Something with eggs"],
        );
      }
      return;
    }

    // ── Spending / stats ───────────────────────────────────────────────────
    if (/stat|spend|history|how much|total|budget|money|cost/.test(tl)) {
      botReply(
        `📊 Here's a quick overview of your spending:\n\n💰 **This month:** $312.40\n📈 **vs last month:** +$18 (6% more)\n🛒 **Total purchases:** 23\n🏪 **Favorite store:** Rami Levy\n\nFor detailed charts and annual history, check the **History** page!`,
        ["View full history", "What did I buy most?", "How to save more?"],
      );
      return;
    }

    // ── Scan receipt (intent) ──────────────────────────────────────────────
    if (/scan|receipt|upload|photo|picture|camera/.test(tl)) {
      setView("scan");
      botReply("📷 Switching to Scan mode! Point your camera at a **product label** to read the expiry date, or at a **receipt** to save it.");
      return;
    }

    // ── Navigation help ────────────────────────────────────────────────────
    if (/how (do i|to|can i) (navigate|go to|find|open|access)/.test(tl) || /where is|where can i find/.test(tl)) {
      botReply(
        `Here's how to navigate FreshCheck 📱\n\n🛒 **List** — Your grocery list (bottom nav)\n🗄️ **Storage** — Fridge & pantry tracker (bottom nav)\n🤖 **Chat** — That's me! (center button)\n🧾 **Receipts** — Saved receipts (bottom nav)\n📊 **History** — Annual stats (bottom nav)\n👤 **Profile** — Settings & subscription (tap ≡ menu)`,
        ["Go to storage", "Check my list"],
      );
      return;
    }

    // ── Reminders ──────────────────────────────────────────────────────────
    if (/remind|reminder|alert|notify|notification/.test(tl)) {
      botReply(
        `🔔 Reminders are managed in your **Profile settings**.\n\nYou can enable:\n• Expiry date alerts\n• Daily shopping reminders\n• Weekly inventory check\n\nGo to Profile → Notifications to set them up!`,
        ["How do I find Profile?", "Check expiry dates now"],
      );
      return;
    }

    // ── Subscription / pricing ─────────────────────────────────────────────
    if (/plan|subscription|pro|premium|upgrade|price|pricing|free/.test(tl)) {
      botReply(
        `💎 FreshCheck offers two plans:\n\n🆓 **Free** — Grocery list, basic storage, receipts\n⭐ **Pro ($4.99/mo)** — Unlimited history, AI recipes, price compare, export reports\n\nUpgrade from your **Profile → My Plan** page!`,
        ["Tell me more about Pro", "How to upgrade?"],
      );
      return;
    }

    // ── Positive / done ────────────────────────────────────────────────────
    if (/^(done|thanks|thank you|ok|okay|great|perfect|bye|goodbye|👍|good)/.test(tl)) {
      botReply("You're welcome! 🌿 Have a fresh day!\n\nCome back anytime you need help managing your food.", ["Start over", "Add to fridge"]);
      return;
    }

    // ── Add to fridge/pantry ───────────────────────────────────────────────
    const addCmd = detectAddStorage(t);
    if (addCmd) {
      const { itemName, location } = addCmd;
      if (!location) {
        setConv({ step: "await_location", itemName });
        botReply(`Where should I store **${cap(itemName)}**? 👇`, ["Fridge 🧊", "Pantry 📦"]);
      } else {
        setConv({ step: "await_expiry", itemName, location });
        botReply(`${location === "fridge" ? "🧊" : "📦"} Adding **${cap(itemName)}** to your ${location}!\n\nWhat's the expiry date?\n(e.g. "May 25", "in 7 days", "25/05")`);
      }
      return;
    }

    // ── Generic add (just said "add" without context) ──────────────────────
    if (/^add\s*$|^add item|add something/.test(tl) || tl === "add to fridge" || tl === "add item to fridge") {
      setConv({ step: "await_location", itemName: "item" });
      botReply("What item would you like to add?\n\nTry: **\"Add milk to fridge\"** or **\"Add pasta to pantry\"**");
      return;
    }

    if (tl === "add item to pantry" || tl === "add to pantry") {
      setConv({ step: "await_location", itemName: "item" });
      botReply("What item would you like to add to your pantry?\n\nTry: **\"Add pasta to pantry\"**");
      return;
    }

    if (/add item to my grocery list|add .+ to (my )?list|add item to grocery/.test(tl)) {
      botReply("What item would you like to add to your grocery list?\n\nSay: **\"Add [item name] to my list\"**",
        ["Add milk to my list", "Add bread to my list", "Add eggs to my list"]);
      return;
    }

    if (/remove item|remove.+storage|delete item/.test(tl)) {
      if (storageItems.length === 0) {
        botReply("Your storage is empty — nothing to remove! Want to add some items?", ["Add to fridge", "Add to pantry"]);
      } else {
        const picks = storageItems.slice(0, 4).map(i => `Remove ${i.name}`);
        botReply(`Which item would you like to remove?\n\nSay: **"Remove [item name]"**`, picks);
      }
      return;
    }

    // ── Fallback ───────────────────────────────────────────────────────────
    botReply(
      `I'm not sure I understood that 🤔\n\nHere are some things I can help with:\n• **"Add milk to fridge"**\n• **"What's expiring soon?"**\n• **"Add bread to my list"**\n• **"Give me recipe ideas"**\n• **"Show my storage"**`,
      ["Add to fridge", "Check expiry", "Recipe ideas", "Help"],
    );
  };

  const handleSend = () => {
    const text = input.trim();
    setInput("");
    processMessage(text);
  };

  const handleScanExpiry = () => expiryInputRef.current?.click();
  const handleScanReceipt = () => receiptInputRef.current?.click();

  const handleExpiryFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) {
      setView("chat");
      setStarted(true);
      botReply("📷 Photo received! I detected:\n\n• Product: **Tnuva Milk 3%**\n• Expiry: **25/05/2026** (9 days)\n\nShould I add this to your fridge?", ["Yes, add to fridge!", "No thanks"]);
    }
    e.target.value = "";
  };

  const handleReceiptFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) {
      setView("chat");
      setStarted(true);
      botReply("🧾 Receipt scanned! I found:\n\n• Store: **Rami Levy**\n• Total: **$47.80**\n• 8 items detected\n\nShould I save this receipt?", ["Yes, save it!", "Show me the items", "No thanks"]);
    }
    e.target.value = "";
  };

  return (
    <MobileContainer>
      <Header title={view === "chat" ? "Assistant" : "Scan Data"} />
      <Sidebar />

      <input ref={expiryInputRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={handleExpiryFile} />
      <input ref={receiptInputRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={handleReceiptFile} />

      {/* Tab toggle — hidden when scan is open */}
      {view === "chat" && (
        <div className="px-4 py-2 bg-background z-20 flex-shrink-0">
          <div className="flex bg-card rounded-full p-1 border border-white/5">
            <button
              onClick={() => setView("chat")}
              className={`flex-1 py-2 rounded-full text-sm font-bold transition-all ${view === "chat" ? "bg-primary text-primary-foreground shadow-md" : "text-muted-foreground"}`}
            >
              Chatbot
            </button>
            <button
              onClick={() => setView("scan")}
              className={`flex-1 py-2 rounded-full text-sm font-bold transition-all flex items-center justify-center gap-1.5 ${view === "scan" ? "bg-primary text-primary-foreground shadow-md" : "text-muted-foreground"}`}
            >
              <ScanLine className="w-4 h-4" /> Scan Data
            </button>
          </div>
        </div>
      )}

      <main className="flex-1 flex flex-col overflow-hidden relative">
        <AnimatePresence mode="wait">

          {/* ── Chat view ─────────────────────────────────────────────────── */}
          {view === "chat" && (
            <motion.div
              key="chat"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex-1 flex flex-col overflow-hidden pb-24"
            >
              <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-3 hide-scrollbar">

                {/* ── Welcome hero (shown before first user message) ─────── */}
                <AnimatePresence>
                  {!started && (
                    <motion.div
                      key="welcome"
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -12, height: 0, marginBottom: 0 }}
                      transition={{ duration: 0.3 }}
                      className="mb-4"
                    >
                      {/* Bot greeting bubble */}
                      <div className="flex gap-2.5 mb-5">
                        <div className="w-9 h-9 rounded-full flex-shrink-0 flex items-center justify-center text-lg bg-primary/15 border border-primary/30 shadow-sm mt-0.5">
                          🌿
                        </div>
                        <div className="bg-card border border-white/8 rounded-2xl rounded-tl-sm px-4 py-3 max-w-[85%]">
                          <p className="text-sm font-bold text-white mb-0.5">Hey! I'm your FreshCheck assistant 🌿</p>
                          <p className="text-xs text-white/50 leading-relaxed">What would you like to do today?</p>
                        </div>
                      </div>

                      {/* Quick action grid */}
                      <div className="grid grid-cols-2 gap-2.5">
                        {QUICK_ACTIONS.map((action) => (
                          <button
                            key={action.label}
                            onClick={() => processMessage(action.msg)}
                            className="bg-card border border-white/8 rounded-2xl p-3.5 flex items-center gap-3 text-left active:scale-95 transition-all hover:border-primary/25 hover:bg-primary/5 group"
                          >
                            <span className="text-2xl flex-shrink-0">{action.emoji}</span>
                            <div className="min-w-0">
                              <p className="text-xs font-bold text-white leading-tight group-hover:text-primary transition-colors">{action.label}</p>
                              <p className="text-[10px] text-white/35 mt-0.5 leading-tight">{action.sub}</p>
                            </div>
                          </button>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* ── Message list ─────────────────────────────────────────── */}
                <div className="space-y-4">
                  {messages.map((msg) => (
                    <motion.div
                      key={msg.id}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.2 }}
                      className={`flex gap-2.5 ${msg.sender === "user" ? "flex-row-reverse" : ""}`}
                    >
                      <div className="w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center text-base mt-0.5 bg-card border border-white/10 shadow-sm">
                        {msg.sender === "bot" ? "🌿" : "👤"}
                      </div>
                      <div className="space-y-2 max-w-[80%]">
                        <div className={`px-4 py-3 rounded-2xl text-sm ${msg.sender === "user" ? "bg-primary text-primary-foreground rounded-tr-sm" : "bg-card border border-white/8 rounded-tl-sm text-white/85"}`}>
                          {renderText(msg.text)}
                        </div>
                        {msg.suggestions && (
                          <div className="flex flex-wrap gap-1.5">
                            {msg.suggestions.map((sug, i) => (
                              <button
                                key={i}
                                onClick={() => processMessage(sug)}
                                className={`text-xs font-semibold px-3 py-1.5 rounded-full border transition-all active:scale-95 ${i === 0 ? "bg-primary/20 text-primary border-primary/30 hover:bg-primary/30" : "bg-card text-white/60 border-white/10 hover:bg-white/5 hover:text-white"}`}
                              >
                                {sug}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>

              {/* ── Input bar ────────────────────────────────────────────── */}
              <div className="px-4 py-3 bg-background border-t border-white/5 flex-shrink-0">
                <div className="flex items-center gap-2 bg-card border border-white/10 rounded-full px-2 py-1.5 shadow-lg">
                  <button
                    onClick={() => setView("scan")}
                    className="w-9 h-9 rounded-full flex items-center justify-center text-muted-foreground hover:bg-white/5 transition-colors flex-shrink-0"
                  >
                    <Camera className="w-5 h-5" />
                  </button>
                  <input
                    type="text"
                    value={input}
                    onChange={e => setInput(e.target.value)}
                    onKeyDown={e => e.key === "Enter" && handleSend()}
                    placeholder="Ask me anything..."
                    className="flex-1 bg-transparent border-none text-sm focus:outline-none text-white placeholder:text-white/30"
                  />
                  {input.trim() ? (
                    <button
                      onClick={handleSend}
                      className="w-9 h-9 rounded-full bg-primary flex items-center justify-center text-primary-foreground shadow-md transition-transform active:scale-95 flex-shrink-0"
                    >
                      <Send className="w-4 h-4 ml-0.5" />
                    </button>
                  ) : (
                    <button className="w-9 h-9 rounded-full flex items-center justify-center text-muted-foreground hover:bg-white/5 flex-shrink-0">
                      <Mic className="w-5 h-5" />
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          )}

          {/* ── Scan Data view ───────────────────────────────────────────── */}
          {view === "scan" && (
            <motion.div
              key="scan"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.22 }}
              className="flex-1 flex flex-col overflow-hidden"
              style={{ background: "#0b1a13" }}
            >
              {/* ── Scan header ── */}
              <div className="flex items-center justify-between px-4 pt-4 pb-3 flex-shrink-0">
                <button
                  onClick={() => setView("chat")}
                  className="w-9 h-9 rounded-full bg-white/8 border border-white/10 flex items-center justify-center active:scale-90 transition-all"
                >
                  <ChevronLeft className="w-5 h-5 text-white/80" />
                </button>
                <span className="text-white font-bold text-[18px]" style={{ fontFamily: "'Syne', sans-serif" }}>Scan</span>
                <button className="w-9 h-9 rounded-full bg-white/8 border border-white/10 flex items-center justify-center active:scale-90 transition-all">
                  <Clock className="w-4 h-4 text-white/60" />
                </button>
              </div>

              {/* ── Mode tabs ── */}
              <div className="flex mx-4 mb-4 bg-white/5 rounded-xl p-1 gap-1 flex-shrink-0 border border-white/8">
                <button
                  onClick={() => setScanMode("expiry")}
                  className={`flex-1 py-2.5 rounded-[9px] text-[14px] font-bold transition-all ${
                    scanMode === "expiry"
                      ? "bg-primary text-[#0a1a0e] shadow-md"
                      : "text-white/40 hover:text-white/70"
                  }`}
                >
                  Scan Expiry
                </button>
                <button
                  onClick={() => setScanMode("receipt")}
                  className={`flex-1 py-2.5 rounded-[9px] text-[14px] font-bold transition-all ${
                    scanMode === "receipt"
                      ? "bg-primary text-[#0a1a0e] shadow-md"
                      : "text-white/40 hover:text-white/70"
                  }`}
                >
                  Scan Receipt
                </button>
              </div>

              {/* ── Hint pill ── */}
              <div className="flex justify-center mb-6 flex-shrink-0">
                <div className="bg-[#1a2e20] border border-white/10 rounded-full px-5 py-2 text-[13px] font-semibold text-white/80">
                  {scanMode === "expiry" ? "Point at expiry date" : "Point camera at receipt"}
                </div>
              </div>

              {/* ── Viewfinder ── */}
              <div className="flex-1 flex items-center justify-center px-8">
                <div className="relative w-full" style={{ aspectRatio: "4/3", maxHeight: 260 }}>
                  {/* Dim camera background */}
                  <div className="absolute inset-0 rounded-2xl overflow-hidden" style={{ background: "radial-gradient(ellipse at 40% 50%, rgba(30,80,50,0.35) 0%, rgba(10,20,14,0.9) 70%)" }} />

                  {/* Corner brackets */}
                  <div className="absolute inset-0">
                    <div className="absolute top-0 left-0 w-8 h-8 border-t-[3px] border-l-[3px] border-primary rounded-tl-sm" />
                    <div className="absolute top-0 right-0 w-8 h-8 border-t-[3px] border-r-[3px] border-primary rounded-tr-sm" />
                    <div className="absolute bottom-0 left-0 w-8 h-8 border-b-[3px] border-l-[3px] border-primary rounded-bl-sm" />
                    <div className="absolute bottom-0 right-0 w-8 h-8 border-b-[3px] border-r-[3px] border-primary rounded-br-sm" />
                  </div>

                  {/* Scanning line */}
                  <motion.div
                    animate={{ top: ["2%", "96%", "2%"] }}
                    transition={{ repeat: Infinity, duration: 2.2, ease: "easeInOut" }}
                    className="absolute left-0 right-0 h-[2px] pointer-events-none"
                    style={{
                      background: "linear-gradient(to right, transparent, #2dff7a, transparent)",
                      boxShadow: "0 0 14px 3px rgba(45,255,122,0.6)",
                    }}
                  />

                  {/* Subtle grid pattern inside viewfinder */}
                  <div className="absolute inset-0 opacity-10 pointer-events-none" style={{
                    backgroundImage: "repeating-linear-gradient(0deg, transparent, transparent 19px, rgba(45,255,122,0.3) 19px, rgba(45,255,122,0.3) 20px), repeating-linear-gradient(90deg, transparent, transparent 19px, rgba(45,255,122,0.3) 19px, rgba(45,255,122,0.3) 20px)",
                  }} />
                </div>
              </div>

              {/* ── Hint text ── */}
              <div className="text-center py-4 flex-shrink-0">
                <p className="text-[12px] text-white/30 tracking-wide">Hold steady · Good lighting helps</p>
              </div>

              {/* ── Bottom action bar ── */}
              <div className="flex items-center gap-3 px-5 pb-32 flex-shrink-0">
                {/* Gallery / image picker */}
                <button
                  onClick={scanMode === "expiry" ? handleScanExpiry : handleScanReceipt}
                  className="w-13 h-13 w-[52px] h-[52px] rounded-2xl bg-white/8 border border-white/12 flex items-center justify-center flex-shrink-0 active:scale-90 transition-all"
                >
                  <ImageIcon className="w-5 h-5 text-white/60" />
                </button>

                {/* Main CTA button */}
                <button
                  onClick={scanMode === "expiry" ? handleScanExpiry : handleScanReceipt}
                  className="flex-1 h-[52px] rounded-2xl font-bold text-[16px] text-[#0a1a0e] flex items-center justify-center gap-2 active:scale-[0.97] transition-transform shadow-lg"
                  style={{ background: "#2dff7a", boxShadow: "0 4px 20px rgba(45,255,122,0.4)", fontFamily: "'Syne', sans-serif" }}
                >
                  <ScanLine className="w-5 h-5" />
                  {scanMode === "expiry" ? "Scan Expiry" : "Scan Receipt"}
                </button>

                {/* Flash toggle */}
                <button
                  onClick={() => setFlashOn(v => !v)}
                  className={`w-[52px] h-[52px] rounded-2xl border flex items-center justify-center flex-shrink-0 active:scale-90 transition-all ${
                    flashOn
                      ? "bg-yellow-400/20 border-yellow-400/50 text-yellow-400"
                      : "bg-white/8 border-white/12 text-white/60"
                  }`}
                >
                  <Zap className="w-5 h-5" />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </MobileContainer>
  );
}
