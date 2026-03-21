import { useState, useMemo } from "react";
import { MobileContainer } from "@/components/layout/MobileContainer";
import { Header } from "@/components/layout/Header";
import { Sidebar } from "@/components/layout/Sidebar";
import { useLocalStore } from "@/hooks/use-local-store";
import {
  Download, ChevronDown, TrendingUp,
  BarChart3, Leaf, Share2, FileText, ChevronRight,
} from "lucide-react";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { useLanguage } from "@/contexts/LanguageContext";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from "recharts";
import { cn } from "@/lib/utils";

// ─── Types / helpers ──────────────────────────────────────────────────────────
type Period = "1M" | "3M" | "6M" | "All";
const PERIODS: Period[] = ["1M", "3M", "6M", "All"];

function parseReceiptDate(s: string): Date {
  if (!s) return new Date(0);
  // Handles both YYYY-MM-DD and DD/MM/YYYY
  if (s.includes("-")) return new Date(s);
  const [d, m, y] = s.split("/").map(Number);
  if (!d || !m || !y) return new Date(0);
  return new Date(y, m - 1, d);
}

function filterByPeriod<T extends { date: string }>(items: T[], period: Period): T[] {
  if (period === "All") return items;
  const now = new Date();
  const cutoff = new Date(now);
  if (period === "1M") cutoff.setMonth(now.getMonth() - 1);
  else if (period === "3M") cutoff.setMonth(now.getMonth() - 3);
  else if (period === "6M") cutoff.setMonth(now.getMonth() - 6);
  return items.filter(r => parseReceiptDate(r.date) >= cutoff);
}

// ─── Store badge styling ──────────────────────────────────────────────────────
const STORE_PALETTE: Record<string, { bg: string; text: string; border: string; bar: string }> = {
  Yochananof: { bg: "bg-violet-600/20", text: "text-violet-400", border: "border-l-violet-500",  bar: "#a855f7" },
  Victory:    { bg: "bg-blue-600/20",   text: "text-blue-400",   border: "border-l-blue-500",    bar: "#3b82f6" },
  "Rami Levy":{ bg: "bg-green-600/20",  text: "text-green-400",  border: "border-l-green-500",   bar: "#22c55e" },
  Shufersal:  { bg: "bg-orange-500/20", text: "text-orange-400", border: "border-l-orange-500",  bar: "#f97316" },
  Mega:       { bg: "bg-red-600/20",    text: "text-red-400",    border: "border-l-red-500",     bar: "#ef4444" },
};

function storeStyle(name: string) {
  return STORE_PALETTE[name] ?? {
    bg: "bg-white/10", text: "text-white/60", border: "border-l-white/20", bar: "#666",
  };
}
function storeInitials(name: string) {
  return name.split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase();
}

// ─── Monthly chart builder ────────────────────────────────────────────────────
function buildMonthly(receipts: { date: string; totalPrice: number }[]) {
  const months: Record<string, number> = {};
  for (const r of receipts) {
    const d = parseReceiptDate(r.date);
    if (!d.getFullYear()) continue;
    const key = d.toLocaleString("en-US", { month: "short", year: "2-digit" });
    months[key] = (months[key] ?? 0) + r.totalPrice;
  }
  return Object.entries(months)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([month, spent]) => ({ month, spent: Math.round(spent) }));
}

// ─── Store breakdown builder ──────────────────────────────────────────────────
function buildStores(receipts: { storeName: string; totalPrice: number }[]) {
  const map: Record<string, number> = {};
  for (const r of receipts) map[r.storeName] = (map[r.storeName] ?? 0) + r.totalPrice;
  const total = Object.values(map).reduce((s, v) => s + v, 0) || 1;
  return Object.entries(map)
    .map(([name, amount]) => ({ name, amount, pct: Math.round((amount / total) * 100) }))
    .sort((a, b) => b.amount - a.amount);
}

// ─── Component ────────────────────────────────────────────────────────────────
export function HistoryPage() {
  const { receipts } = useLocalStore();
  const { t } = useLanguage();
  const [, setLocation] = useLocation();

  const [period, setPeriod] = useState<Period>("1M");
  const [showStats, setShowStats] = useState(false);

  const sorted = useMemo(
    () => [...receipts].sort((a, b) => parseReceiptDate(b.date).getTime() - parseReceiptDate(a.date).getTime()),
    [receipts],
  );

  const filtered = useMemo(() => filterByPeriod(sorted, period), [sorted, period]);

  const totalSpent = useMemo(() => filtered.reduce((s, r) => s + r.totalPrice, 0), [filtered]);
  const storesCount = useMemo(() => new Set(filtered.map(r => r.storeName)).size, [filtered]);

  const monthly   = useMemo(() => buildMonthly(filtered), [filtered]);
  const storeRows = useMemo(() => buildStores(filtered),  [filtered]);

  return (
    <MobileContainer>
      <Header />
      <Sidebar />

      <main className="flex-1 overflow-y-auto pb-28 hide-scrollbar">

        {/* ── Period pills ─────────────────────────────────────────────────── */}
        <div className="px-4 pt-4">
          <div className="flex gap-2">
            {PERIODS.map(p => (
              <button
                key={p}
                onClick={() => setPeriod(p)}
                className={cn(
                  "flex-1 py-2 rounded-full text-sm font-semibold transition-all",
                  p === period
                    ? "bg-primary text-black shadow-lg shadow-primary/30"
                    : "bg-card border border-white/10 text-white/55 hover:border-primary/30",
                )}
              >
                {p}
              </button>
            ))}
          </div>

          {/* Annual Report link */}
          <button onClick={() => setLocation("/annual")}
            className="w-full mt-2.5 flex items-center justify-between px-4 py-3 rounded-2xl bg-primary/8 border border-primary/20 hover:bg-primary/12 active:scale-[0.98] transition-all">
            <div className="flex items-center gap-2.5">
              <BarChart3 className="w-4 h-4 text-primary" />
              <span className="text-sm font-semibold text-white">{t("history_annual_stats")}</span>
            </div>
            <ChevronRight className="w-4 h-4 text-primary/60" />
          </button>
        </div>

        {/* ── Summary card ─────────────────────────────────────────────────── */}
        <motion.div
          key={period}
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.2 }}
          className="mx-4 mt-4 bg-card border border-white/8 rounded-2xl p-5 text-center"
        >
          <p className="text-xs text-white/35 mb-1 tracking-wide">{t("history_total_spent")}</p>
          <p className="text-4xl font-bold text-primary mb-2.5">
            ${totalSpent.toLocaleString("en-US", { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
          </p>
          <p className="text-sm text-white/35">
            {filtered.length} Purchases &nbsp;•&nbsp; {storesCount} Store{storesCount !== 1 ? "s" : ""}
          </p>
        </motion.div>

        {/* ── Export button ─────────────────────────────────────────────────── */}
        <div className="mx-4 mt-3">
          <button className="w-full py-3.5 rounded-2xl bg-primary font-bold text-black text-sm flex items-center justify-center gap-2 active:scale-[0.98] transition-transform shadow-lg shadow-primary/25">
            <Download className="w-4 h-4" /> {t("history_export_excel")}
          </button>
        </div>

        {/* ── Receipt cards ────────────────────────────────────────────────── */}
        <div className="px-4 mt-4 space-y-2.5">
          <AnimatePresence mode="popLayout">
            {filtered.length === 0 && (
              <motion.p
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="py-16 text-center text-white/25 text-sm"
              >
                {t("history_no_receipts")}
              </motion.p>
            )}

            {filtered.map((receipt, i) => {
              const s = storeStyle(receipt.storeName);
              return (
                <motion.div
                  key={receipt.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: Math.min(i * 0.025, 0.3) }}
                  className={cn(
                    "bg-card border border-white/6 border-l-4 rounded-2xl px-4 py-3.5 cursor-pointer active:bg-white/5 transition-colors",
                    s.border,
                  )}
                >
                  {/* Top row */}
                  <div className="flex items-center justify-between mb-2.5">
                    <div className="flex items-center gap-3">
                      <div className={cn("w-9 h-9 rounded-xl flex items-center justify-center text-[11px] font-bold flex-shrink-0", s.bg, s.text)}>
                        {storeInitials(receipt.storeName)}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-white leading-tight">{receipt.storeName}</p>
                        <p className="text-[11px] text-white/35 mt-0.5">
                          {receipt.date}{receipt.time ? ` · ${receipt.time}` : ""}
                        </p>
                      </div>
                    </div>
                    <p className={cn("text-[11px] font-bold font-mono tracking-wider", s.text)}>
                      {receipt.receiptNumber}
                    </p>
                  </div>

                  {/* Bottom row */}
                  <div className="flex items-center justify-between">
                    <p className="text-lg font-bold text-white">
                      ${receipt.totalPrice.toFixed(2)}
                    </p>
                    <p className="text-[11px] text-white/35">
                      {receipt.itemCount ?? "?"} items
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>

        {/* ── Collapsible Analytics ─────────────────────────────────────────── */}
        <div className="mx-4 mt-5">
          <button
            onClick={() => setShowStats(v => !v)}
            className="w-full flex items-center justify-between py-3 px-4 bg-card border border-white/8 rounded-2xl"
          >
            <div className="flex items-center gap-2.5">
              <BarChart3 className="w-4 h-4 text-primary" />
              <span className="text-sm font-semibold text-white">Spending Analytics</span>
            </div>
            <ChevronDown className={cn("w-4 h-4 text-white/30 transition-transform duration-200", showStats && "rotate-180")} />
          </button>

          <AnimatePresence>
            {showStats && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.25, ease: "easeInOut" }}
                className="overflow-hidden"
              >
                <div className="pt-3 space-y-4">

                  {/* Spending trend chart */}
                  {monthly.length > 1 && (
                    <div className="bg-card border border-white/8 rounded-2xl p-4">
                      <div className="flex items-center gap-2 mb-3">
                        <TrendingUp className="w-4 h-4 text-primary" />
                        <p className="text-sm font-bold text-white">Spending Trend</p>
                      </div>
                      <ResponsiveContainer width="100%" height={130}>
                        <LineChart data={monthly} margin={{ top: 4, right: 8, bottom: 0, left: -18 }}>
                          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                          <XAxis dataKey="month" tick={{ fill: "rgba(255,255,255,0.35)", fontSize: 9 }} axisLine={false} tickLine={false} />
                          <YAxis tick={{ fill: "rgba(255,255,255,0.35)", fontSize: 9 }} axisLine={false} tickLine={false} />
                          <Tooltip
                            contentStyle={{ background: "#1a2a24", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 10, fontSize: 11 }}
                            labelStyle={{ color: "#fff" }}
                            formatter={(v: number) => [`$${v}`, "Spent"]}
                          />
                          <Line type="monotone" dataKey="spent" stroke="#10b981" strokeWidth={2.5} dot={{ fill: "#10b981", r: 3 }} activeDot={{ r: 5 }} />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  )}

                  {/* Store breakdown */}
                  {storeRows.length > 0 && (
                    <div className="bg-card border border-white/8 rounded-2xl p-4">
                      <div className="flex items-center gap-2 mb-3">
                        <span className="text-base">🏪</span>
                        <p className="text-sm font-bold text-white">Where You Shopped</p>
                      </div>
                      <div className="space-y-3">
                        {storeRows.map(store => {
                          const s = storeStyle(store.name);
                          return (
                            <div key={store.name}>
                              <div className="flex items-center justify-between mb-1">
                                <div className="flex items-center gap-2">
                                  <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: s.bar as string }} />
                                  <span className="text-sm font-semibold text-white">{store.name}</span>
                                </div>
                                <span className="text-sm font-bold text-white">${store.amount.toFixed(0)}</span>
                              </div>
                              <div className="h-1.5 rounded-full bg-white/8 overflow-hidden">
                                <motion.div
                                  initial={{ width: 0 }}
                                  animate={{ width: `${store.pct}%` }}
                                  transition={{ duration: 0.5, ease: "easeOut" }}
                                  className="h-full rounded-full"
                                  style={{ backgroundColor: s.bar as string }}
                                />
                              </div>
                              <p className="text-[10px] text-white/30 mt-0.5">{store.pct}% of total</p>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Environmental impact */}
                  <div className="bg-gradient-to-br from-[#0f3d2a] to-[#0d2b1e] border border-emerald-700/30 rounded-2xl p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <Leaf className="w-4 h-4 text-emerald-400" />
                      <p className="text-sm font-bold text-white">Your Impact</p>
                    </div>
                    <p className="text-xs text-white/40 mb-2">Based on your tracked expiry savings</p>
                    <div className="grid grid-cols-3 gap-2 text-center">
                      {[
                        { emoji: "🥗", value: "23 kg", label: "Food Saved" },
                        { emoji: "🌍", value: "52 kg", label: "CO₂ Prevented" },
                        { emoji: "💧", value: "11.5k L", label: "Water Saved" },
                      ].map(stat => (
                        <div key={stat.label} className="bg-black/20 rounded-xl py-2.5">
                          <p className="text-lg mb-0.5">{stat.emoji}</p>
                          <p className="text-xs font-bold text-emerald-400">{stat.value}</p>
                          <p className="text-[9px] text-white/30 mt-0.5">{stat.label}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Export PDF */}
                  <div className="flex gap-2.5">
                    <button className="flex-1 py-3 rounded-2xl flex items-center justify-center gap-2 text-sm font-bold text-white active:scale-95 transition-transform"
                      style={{ background: "linear-gradient(135deg, #1a8a5e, #0f6b48)" }}>
                      <FileText className="w-4 h-4" /> PDF Report
                    </button>
                    <button className="flex-1 py-3 rounded-2xl flex items-center justify-center gap-2 text-sm font-bold text-white active:scale-95 transition-transform"
                      style={{ background: "linear-gradient(135deg, #10b981, #059669)" }}>
                      <Share2 className="w-4 h-4" /> Share
                    </button>
                  </div>

                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

      </main>
    </MobileContainer>
  );
}
