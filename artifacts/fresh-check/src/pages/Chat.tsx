import { useRef, useState } from "react";
import { Header } from "@/components/layout/Header";
import { MobileContainer } from "@/components/layout/MobileContainer";
import { BottomNav } from "@/components/layout/BottomNav";
import { Sidebar } from "@/components/layout/Sidebar";
import { useLocalStore } from "@/hooks/use-local-store";
import { Camera, Check, Image, Mic, Receipt, ScanLine, Send } from "lucide-react";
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
  | { step: "await_expiry"; itemName: string; location: "fridge" | "pantry" };

// ─── Helpers ──────────────────────────────────────────────────────────────────

const EMOJI_MAP: Record<string, string> = {
  milk: "🥛", cottage: "🧀", cheese: "🧀", butter: "🧈", eggs: "🥚",
  egg: "🥚", tomato: "🍅", tomatoes: "🍅", cucumber: "🥒", onion: "🧅",
  bread: "🍞", pasta: "🍝", rice: "🍚", corn: "🌽", tuna: "🐟",
  chickpeas: "🧆", oil: "🫒", sugar: "🧂", chicken: "🍗", beef: "🥩",
  fish: "🐟", yogurt: "🥛", cream: "🫙", juice: "🧃", apple: "🍎",
  banana: "🍌", orange: "🍊", lemon: "🍋", carrot: "🥕", lettuce: "🥬",
  spinach: "🥬", pepper: "🫑", avocado: "🥑", mushroom: "🍄", garlic: "🧄",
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
    return { date: d.toISOString().split("T")[0], daysLeft: n };
  };

  if (t === "tomorrow") return addDays(1);
  if (t.includes("next week")) return addDays(7);

  const daysMatch = t.match(/^in\s+(\d+)\s+days?$/);
  if (daysMatch) return addDays(parseInt(daysMatch[1]));

  // DD/MM/YYYY or MM/DD/YYYY or YYYY-MM-DD
  const slashMatch = text.trim().match(/^(\d{1,2})[\/\-](\d{1,2})(?:[\/\-](\d{2,4}))?$/);
  if (slashMatch) {
    const [, a, b, y] = slashMatch;
    const year = y ? (y.length === 2 ? "20" + y : y) : today.getFullYear().toString();
    // Treat as DD/MM
    const d = new Date(`${year}-${b.padStart(2, "0")}-${a.padStart(2, "0")}`);
    if (!isNaN(d.getTime())) {
      const diff = Math.round((d.getTime() - today.getTime()) / 86400000);
      return { date: d.toISOString().split("T")[0], daysLeft: Math.max(0, diff) };
    }
  }

  // "May 12" / "12 May" / "12 may 2025"
  const MONTHS: Record<string, string> = {
    jan: "01", feb: "02", mar: "03", apr: "04", may: "05", jun: "06",
    jul: "07", aug: "08", sep: "09", oct: "10", nov: "11", dec: "12",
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
      return { date: d.toISOString().split("T")[0], daysLeft: Math.max(0, diff) };
    }
  }

  return null;
}

function detectAddCommand(text: string): { itemName: string; location?: "fridge" | "pantry" } | null {
  const t = text.toLowerCase().trim();
  // Must contain "add" keyword
  if (!t.includes("add") && !t.includes("put") && !t.includes("insert") && !t.includes("place")) return null;

  let location: "fridge" | "pantry" | undefined;
  if (/fridge|refrigerator|frig/.test(t)) location = "fridge";
  else if (/pantry|shelf|cabinet|cabinet|cupboard/.test(t)) location = "pantry";

  // Extract item name: text between add/put and to/in/into
  const nameMatch = t.match(/(?:add|put|insert|place)\s+(.+?)(?:\s+(?:to|in|into|the|at)\s+(?:the\s+)?(?:fridge|pantry|refrigerator|shelf|cupboard|cabinet)|$)/);
  if (!nameMatch) return null;

  const itemName = nameMatch[1]
    .replace(/^(the|a|an|my|some)\s+/i, "")
    .replace(/\s+(to|in|into|the|at)$/, "")
    .trim();

  if (!itemName) return null;
  return { itemName, location };
}

// ─── Capitalize helper ─────────────────────────────────────────────────────────
const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

// ─── Component ────────────────────────────────────────────────────────────────

export function ChatPage() {
  const { addStorageItem, addGroceryItem } = useLocalStore();
  const [view, setView] = useState<"chat" | "scan">("chat");
  const [conv, setConv] = useState<ConvState>({ step: "idle" });
  const [messages, setMessages] = useState<Msg[]>([
    {
      id: 1,
      sender: "bot",
      text: "Hey! 👋 I'm your FreshCheck assistant.\n\nI can help you manage your fridge & pantry. Try saying:\n• \"Add cottage cheese to the fridge\"\n• \"Add eggs to the pantry\"\n• \"Add milk to my list\"",
      suggestions: ["Add cottage cheese to fridge", "Add eggs to pantry", "What's expiring soon?"],
    },
  ]);
  const [input, setInput] = useState("");

  const expiryInputRef = useRef<HTMLInputElement>(null);
  const receiptInputRef = useRef<HTMLInputElement>(null);

  const pushMsg = (msg: Omit<Msg, "id">) =>
    setMessages(prev => [...prev, { id: Date.now() + Math.random(), ...msg }]);

  const botReply = (text: string, suggestions?: string[]) => {
    setTimeout(() => pushMsg({ sender: "bot", text, suggestions }), 500);
  };

  // ── Handle a fully-resolved add: item + location + expiry ──────────────────
  const finalizeAdd = (itemName: string, location: "fridge" | "pantry", expiry: { date: string; daysLeft: number }) => {
    const label = capitalize(itemName);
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
      `✅ Done! **${label}** has been added to your ${location} ${icon}\n\nExpiry: ${expiry.date} (${expiry.daysLeft} day${expiry.daysLeft !== 1 ? "s" : ""} left)`,
      ["Add another item", "Check storage", "Done, thanks!"],
    );
  };

  // ── Process user message ───────────────────────────────────────────────────
  const processMessage = (text: string) => {
    const t = text.trim();
    if (!t) return;

    pushMsg({ sender: "user", text: t });

    // ── State: waiting for expiry date ──────────────────────────────────────
    if (conv.step === "await_expiry") {
      const expiry = parseExpiry(t);
      if (!expiry) {
        botReply(
          `Hmm, I couldn't read that date. Try formats like:\n• "May 25"\n• "25/05"\n• "in 7 days"\n• "tomorrow"`,
        );
        return;
      }
      finalizeAdd(conv.itemName, conv.location, expiry);
      return;
    }

    // ── State: waiting for location ──────────────────────────────────────────
    if (conv.step === "await_location") {
      const tl = t.toLowerCase();
      if (/fridge|refrigerator|cold/.test(tl)) {
        setConv({ step: "await_expiry", itemName: conv.itemName, location: "fridge" });
        botReply(`Great! What's the expiry date for **${capitalize(conv.itemName)}**?\n(e.g. "May 25", "in 7 days", "25/05")`);
      } else if (/pantry|shelf|cabinet|cupboard|dry/.test(tl)) {
        setConv({ step: "await_expiry", itemName: conv.itemName, location: "pantry" });
        botReply(`Got it! What's the expiry date for **${capitalize(conv.itemName)}**?\n(e.g. "Nov 2025", "in 180 days")`);
      } else {
        botReply("Please say **fridge** or **pantry**.", ["Fridge", "Pantry"]);
      }
      return;
    }

    // ── Idle: detect commands ────────────────────────────────────────────────
    const tl = t.toLowerCase();

    // Add to grocery list
    if (/add .+ (to |)(my |the |)(grocery |shopping |)list/.test(tl) || /put .+ on.*(list)/.test(tl)) {
      const nameMatch = tl.match(/(?:add|put)\s+(.+?)(?:\s+(?:to|on)\s+(?:my\s+|the\s+)?(?:grocery|shopping)?\s*list|$)/);
      if (nameMatch) {
        const name = capitalize(nameMatch[1].replace(/^(a|an|the|some)\s+/i, "").trim());
        addGroceryItem({ name, checked: false, estimatedPrice: Math.round(Math.random() * 12 + 2), emoji: getEmoji(name) });
        botReply(`🛒 **${name}** has been added to your grocery list!`, ["Add another", "View list"]);
        return;
      }
    }

    // Add to fridge/pantry
    const addCmd = detectAddCommand(t);
    if (addCmd) {
      const { itemName, location } = addCmd;
      if (!location) {
        setConv({ step: "await_location", itemName });
        botReply(`Where should I put **${capitalize(itemName)}**?`, ["Fridge 🧊", "Pantry 📦"]);
      } else {
        setConv({ step: "await_expiry", itemName, location });
        botReply(`Got it! What's the expiry date for **${capitalize(itemName)}**?\n(e.g. "May 25", "in 7 days", "25/05")`);
      }
      return;
    }

    // What's expiring?
    if (/expir|soon|urgent|spoil/.test(tl)) {
      botReply("🔴 Items expiring in the next 2 days:\n\n• Milk (1 day)\n• Sourdough (2 days)\n• Tomatoes (2 days)\n\nWant me to find recipes that use these?", ["Yes, find recipes!", "Delete expired items"]);
      return;
    }

    // Generic fallback
    botReply("I can help you add items to your fridge or pantry, or add things to your grocery list. Try:\n\n• \"Add cottage cheese to fridge\"\n• \"Add pasta to pantry\"\n• \"Add apples to my list\"");
  };

  const handleSend = () => {
    const text = input.trim();
    setInput("");
    processMessage(text);
  };

  const handleSuggestion = (sug: string) => {
    processMessage(sug);
  };

  // ─── Scan Data screen ────────────────────────────────────────────────────────
  const handleScanExpiry = () => expiryInputRef.current?.click();
  const handleScanReceipt = () => receiptInputRef.current?.click();

  const handleExpiryFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) {
      setView("chat");
      botReply("📷 Photo received! I detected:\n\n• Product: Tnuva Milk 3%\n• Expiry: 05/25/2025 (9 days)\n\nShould I add this to your fridge?", ["Yes, add to fridge!", "No thanks"]);
    }
    e.target.value = "";
  };

  const handleReceiptFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) {
      setView("chat");
      botReply("🧾 Receipt scanned! I found:\n\n• Store: Rami Levy\n• Total: $47.80\n• 8 items detected\n\nShould I save this receipt?", ["Yes, save it!", "No thanks"]);
    }
    e.target.value = "";
  };

  return (
    <MobileContainer>
      <Header title={view === "chat" ? "Assistant" : "Scan Data"} />
      <Sidebar />

      {/* Hidden file inputs */}
      <input ref={expiryInputRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={handleExpiryFile} />
      <input ref={receiptInputRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={handleReceiptFile} />

      {/* Toggle */}
      <div className="px-4 py-2 bg-background z-20">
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

      <main className="flex-1 flex flex-col overflow-hidden relative">
        <AnimatePresence mode="wait">

          {/* ── Chat view ── */}
          {view === "chat" && (
            <motion.div
              key="chat"
              initial={{ opacity: 0, x: -16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -16 }}
              className="flex-1 flex flex-col pb-24"
            >
              <div className="flex-1 overflow-y-auto px-4 py-3 space-y-4 hide-scrollbar">
                {messages.map((msg) => (
                  <div key={msg.id} className={`flex gap-2.5 ${msg.sender === "user" ? "flex-row-reverse" : ""}`}>
                    <div className="w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center text-base bg-card border border-white/10 shadow-sm mt-0.5">
                      {msg.sender === "bot" ? "🍋" : "👤"}
                    </div>
                    <div className="space-y-2 max-w-[80%]">
                      <div className={`px-4 py-3 rounded-2xl text-sm leading-relaxed ${msg.sender === "user" ? "bg-primary text-primary-foreground rounded-tr-sm" : "bg-card border border-white/5 rounded-tl-sm"}`}>
                        {msg.text.split("\n").map((line, i) => (
                          <p key={i} className={line === "" ? "h-2" : ""}>
                            {line.replace(/\*\*(.*?)\*\*/g, "$1")}
                          </p>
                        ))}
                      </div>
                      {msg.suggestions && (
                        <div className="flex flex-wrap gap-1.5">
                          {msg.suggestions.map((sug, i) => (
                            <button
                              key={i}
                              onClick={() => handleSuggestion(sug)}
                              className={`text-xs font-semibold px-3 py-1.5 rounded-full border transition-colors active:scale-95 ${i === 0 ? "bg-primary/20 text-primary border-primary/30 hover:bg-primary/30" : "bg-card text-white/70 border-white/10 hover:bg-white/5"}`}
                            >
                              {sug}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* Input bar */}
              <div className="px-4 py-3 bg-background border-t border-white/5">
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
                    placeholder="Type a message..."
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

          {/* ── Scan Data view ── */}
          {view === "scan" && (
            <motion.div
              key="scan"
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 16 }}
              className="flex-1 flex flex-col bg-black relative pb-24"
            >
              {/* Camera viewfinder background */}
              <img
                src="https://images.unsplash.com/photo-1550583724-b2692b85b150?w=800&h=1200&fit=crop"
                className="absolute inset-0 w-full h-full object-cover opacity-40"
                alt="camera view"
              />

              {/* Corner brackets */}
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <div className="w-60 h-44 border border-primary/30 relative">
                  <div className="absolute -top-0.5 -left-0.5 w-6 h-6 border-t-[3px] border-l-[3px] border-primary" />
                  <div className="absolute -top-0.5 -right-0.5 w-6 h-6 border-t-[3px] border-r-[3px] border-primary" />
                  <div className="absolute -bottom-0.5 -left-0.5 w-6 h-6 border-b-[3px] border-l-[3px] border-primary" />
                  <div className="absolute -bottom-0.5 -right-0.5 w-6 h-6 border-b-[3px] border-r-[3px] border-primary" />
                  <motion.div
                    animate={{ top: ["0%", "100%", "0%"] }}
                    transition={{ repeat: Infinity, duration: 2.5, ease: "linear" }}
                    className="absolute left-0 right-0 h-0.5 bg-primary shadow-[0_0_12px_rgba(44,182,138,0.9)]"
                  />
                </div>
              </div>

              {/* Instruction label */}
              <div className="absolute top-6 left-0 right-0 flex justify-center pointer-events-none">
                <div className="bg-black/60 backdrop-blur-sm rounded-full px-4 py-1.5 text-xs font-semibold text-white/80 border border-white/10">
                  Point camera at product or receipt
                </div>
              </div>

              {/* Two action buttons at the bottom */}
              <div className="absolute bottom-24 left-4 right-4 flex gap-3">
                {/* Scan Expiry */}
                <button
                  onClick={handleScanExpiry}
                  className="flex-1 bg-card/90 backdrop-blur-xl border border-primary/30 rounded-2xl p-4 flex flex-col items-center gap-2 active:scale-95 transition-transform shadow-xl"
                >
                  <div className="w-12 h-12 rounded-full bg-primary/20 border border-primary/40 flex items-center justify-center">
                    <ScanLine className="w-6 h-6 text-primary" />
                  </div>
                  <div className="text-center">
                    <p className="text-sm font-bold text-white">Scan Expiry</p>
                    <p className="text-[11px] text-muted-foreground mt-0.5">Read expiry date</p>
                  </div>
                </button>

                {/* Scan Receipt */}
                <button
                  onClick={handleScanReceipt}
                  className="flex-1 bg-card/90 backdrop-blur-xl border border-white/10 rounded-2xl p-4 flex flex-col items-center gap-2 active:scale-95 transition-transform shadow-xl"
                >
                  <div className="w-12 h-12 rounded-full bg-white/10 border border-white/20 flex items-center justify-center">
                    <Receipt className="w-6 h-6 text-white/80" />
                  </div>
                  <div className="text-center">
                    <p className="text-sm font-bold text-white">Scan Receipt</p>
                    <p className="text-[11px] text-muted-foreground mt-0.5">Upload receipt photo</p>
                  </div>
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
      <BottomNav />
    </MobileContainer>
  );
}
