import { useState } from "react";
import { MobileContainer } from "@/components/layout/MobileContainer";
import { Header } from "@/components/layout/Header";
import { Sidebar } from "@/components/layout/Sidebar";
import {
  Mail, MessageCircle, ChevronDown, ChevronRight,
  ShoppingCart, Package, Receipt, BarChart3, Bot,
  Star, Bell, HelpCircle, ExternalLink,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

const SUPPORT_EMAIL = "ksotechskin@gmail.com";

// ─── FAQ Data ─────────────────────────────────────────────────────────────────
type FAQ = { q: string; a: string };

type FaqSection = {
  icon: React.ElementType;
  color: string;
  bg: string;
  title: string;
  items: FAQ[];
};

const FAQ_SECTIONS: FaqSection[] = [
  {
    icon: ShoppingCart,
    color: "text-blue-400",
    bg: "bg-blue-500/15",
    title: "Grocery List",
    items: [
      { q: "How do I add items to my grocery list?", a: "Tap the pencil ✏️ icon at the top of the List page to open the add-item input. Type the item name and press Enter or tap Add. You can also use the Quick Suggestions banner below the list." },
      { q: "Can I share my list with a partner or family member?", a: "Yes! Tap 'Share with partner' at the top of the List page to sync your grocery list in real time with another household member." },
      { q: "How do I check off an item?", a: "Simply tap on any item in the list to mark it as purchased. Tap it again to uncheck it." },
    ],
  },
  {
    icon: Package,
    color: "text-teal-400",
    bg: "bg-teal-500/15",
    title: "Storage & Expiry",
    items: [
      { q: "How do I add items to my fridge or pantry?", a: "Go to the Storage page, tap the + button, fill in the item name, category (Fridge / Freezer / Pantry), quantity and expiry date, then tap Save." },
      { q: "How does the expiry tracking work?", a: "Fresh Check calculates the days remaining until each item's expiry date and color-codes them: red for urgent (≤ 2 days), yellow for soon (≤ 5 days), and green for fresh." },
      { q: "Can I edit an item's expiry date?", a: "Yes — tap any item in Storage to open its detail card, then tap the expiry date field to update it." },
      { q: "Will I get alerts before items expire?", a: "Yes, enable Expiry Alerts in Profile → Notifications. You'll receive an in-app notification when items are about to expire." },
    ],
  },
  {
    icon: Receipt,
    color: "text-green-400",
    bg: "bg-green-500/15",
    title: "Receipts",
    items: [
      { q: "How do I add a receipt?", a: "On the Receipts page tap 'Upload Receipt', then either take a photo or choose an image from your gallery. The app will parse the total and store name automatically." },
      { q: "Can I search through my receipts?", a: "Yes — use the search bar on the Receipts page to filter by store name or date." },
      { q: "How far back does my receipt history go?", a: "Fresh Check stores all receipts on your device. The History page lets you view annual summaries going back to 2025." },
    ],
  },
  {
    icon: Bot,
    color: "text-primary",
    bg: "bg-primary/15",
    title: "AI Assistant",
    items: [
      { q: "What can the AI assistant do?", a: "The assistant (Chat page) can help you check expiry dates, find recipes, manage your grocery list, navigate the app, give spending stats, set reminders, and answer general food questions." },
      { q: "Does the assistant use my real data?", a: "Yes — it reads your live storage and grocery list to give personalized answers, like 'what's expiring soon' or 'what can I cook tonight'." },
    ],
  },
  {
    icon: BarChart3,
    color: "text-purple-400",
    bg: "bg-purple-500/15",
    title: "History & Reports",
    items: [
      { q: "What does the Annual Report include?", a: "Each year's report shows total spending, number of purchases, average per month, stores visited, a monthly spending chart, most-bought products, store breakdown, and environmental impact." },
      { q: "Can I export my data?", a: "Yes — on the History page tap 'Export PDF' or 'Download Excel' to save your annual report." },
    ],
  },
  {
    icon: Star,
    color: "text-yellow-400",
    bg: "bg-yellow-500/15",
    title: "Subscription",
    items: [
      { q: "What's included in the free plan?", a: "The Free plan includes up to 20 storage items, basic grocery list, manual receipt entry and 5 AI chat messages per day." },
      { q: "How do I upgrade to Premium?", a: "Go to the Subscription page (sidebar → Subscription) and choose a plan. Premium unlocks unlimited storage, AI recipes, expiry alerts and partner sharing." },
      { q: "How do I cancel my subscription?", a: "You can cancel anytime from Profile → Subscription. Your Premium access remains active until the end of the billing period." },
    ],
  },
];

// ─── FAQ Accordion Item ───────────────────────────────────────────────────────
function FaqItem({ faq }: { faq: FAQ }) {
  const [open, setOpen] = useState(false);
  return (
    <div
      className="border-b border-white/5 last:border-none"
      onClick={() => setOpen(o => !o)}
    >
      <div className="flex items-center justify-between py-3.5 cursor-pointer gap-3">
        <p className={cn("text-sm font-medium leading-snug", open ? "text-white" : "text-white/75")}>
          {faq.q}
        </p>
        <ChevronDown
          className={cn("w-4 h-4 text-white/30 flex-shrink-0 transition-transform duration-200", open && "rotate-180")}
        />
      </div>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: "easeInOut" }}
            className="overflow-hidden"
          >
            <p className="text-sm text-white/50 leading-relaxed pb-4">{faq.a}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── FAQ Section ─────────────────────────────────────────────────────────────
function FaqSection({ section }: { section: FaqSection }) {
  const [open, setOpen] = useState(false);
  const Icon = section.icon;
  return (
    <div className="bg-card border border-white/5 rounded-2xl overflow-hidden">
      <button
        onClick={() => setOpen(o => !o)}
        className="w-full flex items-center justify-between px-4 py-3.5 text-left"
      >
        <div className="flex items-center gap-3">
          <div className={cn("w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0", section.bg)}>
            <Icon className={cn("w-4 h-4", section.color)} />
          </div>
          <span className="text-sm font-semibold text-white">{section.title}</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[11px] text-white/25">{section.items.length} questions</span>
          <ChevronRight
            className={cn("w-4 h-4 text-white/25 transition-transform duration-200", open && "rotate-90")}
          />
        </div>
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0 }}
            animate={{ height: "auto" }}
            exit={{ height: 0 }}
            transition={{ duration: 0.22, ease: "easeInOut" }}
            className="overflow-hidden"
          >
            <div className="px-4 border-t border-white/5">
              {section.items.map((faq, i) => (
                <FaqItem key={i} faq={faq} />
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────
export function HelpPage() {
  return (
    <MobileContainer>
      <Header title="Help & Support" />
      <Sidebar />

      <main className="flex-1 overflow-y-auto pb-28 hide-scrollbar">

        {/* Hero */}
        <div className="px-4 pt-5 pb-4">
          <div className="bg-gradient-to-br from-primary/20 to-teal-900/20 border border-primary/20 rounded-3xl p-5 flex flex-col items-center text-center">
            <div className="w-14 h-14 rounded-2xl bg-primary/20 border border-primary/30 flex items-center justify-center mb-3">
              <HelpCircle className="w-7 h-7 text-primary" />
            </div>
            <h2 className="text-base font-bold text-white mb-1">How can we help you?</h2>
            <p className="text-xs text-white/45 leading-relaxed">
              Browse the FAQ below or reach out to our support team directly — we usually reply within 24 hours.
            </p>
          </div>
        </div>

        {/* Contact card */}
        <div className="px-4 mb-5">
          <p className="text-[11px] font-bold text-white/30 uppercase tracking-widest mb-2 px-1">Contact Us</p>
          <div className="space-y-2">

            {/* Email */}
            <a
              href={`mailto:${SUPPORT_EMAIL}`}
              className="flex items-center gap-4 bg-card border border-white/8 rounded-2xl px-4 py-3.5 active:bg-white/5 transition-colors"
            >
              <div className="w-10 h-10 rounded-xl bg-primary/15 border border-primary/20 flex items-center justify-center flex-shrink-0">
                <Mail className="w-5 h-5 text-primary" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-white">Email Support</p>
                <p className="text-xs text-white/40 truncate">{SUPPORT_EMAIL}</p>
              </div>
              <ExternalLink className="w-4 h-4 text-white/20 flex-shrink-0" />
            </a>

            {/* Chat */}
            <a
              href="/chat"
              className="flex items-center gap-4 bg-card border border-white/8 rounded-2xl px-4 py-3.5 active:bg-white/5 transition-colors"
            >
              <div className="w-10 h-10 rounded-xl bg-teal-500/15 border border-teal-500/20 flex items-center justify-center flex-shrink-0">
                <Bot className="w-5 h-5 text-teal-400" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-white">AI Assistant</p>
                <p className="text-xs text-white/40">Ask anything — available 24/7</p>
              </div>
              <ChevronRight className="w-4 h-4 text-white/20 flex-shrink-0" />
            </a>

          </div>
        </div>

        {/* Expected response time */}
        <div className="px-4 mb-5">
          <div className="flex items-center gap-3 bg-white/[0.03] border border-white/5 rounded-2xl px-4 py-3">
            <Bell className="w-4 h-4 text-yellow-400 flex-shrink-0" />
            <p className="text-xs text-white/45 leading-relaxed">
              We typically respond to email inquiries within <span className="text-white/70 font-semibold">24 hours</span>, Monday–Friday.
            </p>
          </div>
        </div>

        {/* FAQ */}
        <div className="px-4">
          <p className="text-[11px] font-bold text-white/30 uppercase tracking-widest mb-2 px-1">
            Frequently Asked Questions
          </p>
          <div className="space-y-2">
            {FAQ_SECTIONS.map((section, i) => (
              <FaqSection key={i} section={section} />
            ))}
          </div>
        </div>

        {/* Bottom email nudge */}
        <div className="px-4 mt-6">
          <div className="bg-card border border-white/5 rounded-2xl px-4 py-4 flex items-center gap-3">
            <MessageCircle className="w-5 h-5 text-primary flex-shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-white">Still need help?</p>
              <a
                href={`mailto:${SUPPORT_EMAIL}`}
                className="text-xs text-primary underline underline-offset-2 break-all"
              >
                {SUPPORT_EMAIL}
              </a>
            </div>
          </div>
        </div>

      </main>
    </MobileContainer>
  );
}
