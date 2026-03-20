import { useMemo, useState } from "react";
import { MobileContainer } from "@/components/layout/MobileContainer";
import { Sidebar } from "@/components/layout/Sidebar";
import { Header } from "@/components/layout/Header";
import { useLocalStore } from "@/hooks/use-local-store";
import { cn } from "@/lib/utils";
import { ChevronDown, ChevronRight, Download, Share2, FileText, Table } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from "recharts";

// ── Store badge config ────────────────────────────────────────────────────────
const STORE_COLORS: Record<string, { bg: string; text: string; initials: string }> = {
  "Yochananof": { bg: "bg-blue-600/20",   text: "text-blue-400",   initials: "YO" },
  "Victory":    { bg: "bg-purple-600/20", text: "text-purple-400", initials: "VI" },
  "Rami Levy":  { bg: "bg-green-600/20",  text: "text-green-400",  initials: "RL" },
  "Shufersal":  { bg: "bg-orange-600/20", text: "text-orange-400", initials: "SH" },
  "Mega":       { bg: "bg-red-600/20",    text: "text-red-400",    initials: "ME" },
};
function storeStyle(name: string) {
  return STORE_COLORS[name] ?? { bg: "bg-white/10", text: "text-white/60", initials: name.slice(0,2).toUpperCase() };
}

// ── Period filter ─────────────────────────────────────────────────────────────
type Period = "1M" | "3M" | "6M" | "1Y" | "All";
const PERIODS: Period[] = ["1M", "3M", "6M", "1Y", "All"];

function filterByPeriod(receipts: { date: string }[], period: Period) {
  const now = new Date();
  const cutoff = new Date(now);
  if (period === "1M") cutoff.setMonth(now.getMonth() - 1);
  else if (period === "3M") cutoff.setMonth(now.getMonth() - 3);
  else if (period === "6M") cutoff.setMonth(now.getMonth() - 6);
  else if (period === "1Y") cutoff.setFullYear(now.getFullYear() - 1);
  else return receipts; // All
  return receipts.filter(r => new Date(r.date) >= cutoff);
}

function formatDate(iso: string) {
  const d = new Date(iso);
  return d.toLocaleDateString("en-GB", { day: "2-digit", month: "2-digit", year: "numeric" }).replace(/\//g, "/");
}

// ── Annual data ───────────────────────────────────────────────────────────────
const ANNUAL_DATA: Record<number, {
  totalSpent: number; purchases: number; avgPerMonth: number; storesVisited: number;
  monthly: { month: string; spent: number }[];
  mostBought: { rank: number; emoji: string; name: string; times: number; total: number }[];
  stores: { name: string; color: string; pct: number; total: number; count: number }[];
  savedKg: number; meals: number; moneySaved: number; co2: number; water: number;
  monthlyBreakdown: { label: string; spent: number; purchases: number; topItem: string; mainStore: string }[];
}> = {
  2026: {
    totalSpent: 8440, purchases: 156, avgPerMonth: 703, storesVisited: 8,
    monthly: [
      { month: "Jan", spent: 720 }, { month: "Feb", spent: 580 }, { month: "Mar", spent: 850 },
      { month: "Apr", spent: 780 }, { month: "May", spent: 650 }, { month: "Jun", spent: 720 },
      { month: "Jul", spent: 800 }, { month: "Aug", spent: 760 }, { month: "Sep", spent: 700 },
      { month: "Oct", spent: 820 }, { month: "Nov", spent: 750 }, { month: "Dec", spent: 670 },
    ],
    mostBought: [
      { rank: 1, emoji: "🥛", name: "Milk", times: 52, total: 468 },
      { rank: 2, emoji: "🍞", name: "Bread", times: 48, total: 240 },
      { rank: 3, emoji: "🥚", name: "Eggs", times: 24, total: 432 },
      { rank: 4, emoji: "🧀", name: "Cheese", times: 20, total: 340 },
      { rank: 5, emoji: "🍅", name: "Tomatoes", times: 18, total: 171 },
      { rank: 6, emoji: "🧈", name: "Butter", times: 14, total: 126 },
      { rank: 7, emoji: "🫒", name: "Olive Oil", times: 10, total: 85 },
      { rank: 8, emoji: "🍝", name: "Pasta", times: 9, total: 54 },
      { rank: 9, emoji: "🍚", name: "Rice", times: 8, total: 62 },
      { rank: 10, emoji: "🥒", name: "Cucumber", times: 7, total: 35 },
    ],
    stores: [
      { name: "Victory", color: "#a855f7", pct: 66, total: 5570, count: 94 },
      { name: "Shufersal", color: "#3b82f6", pct: 32, total: 2700, count: 48 },
      { name: "Rami Levy", color: "#22c55e", pct: 2, total: 670, count: 14 },
    ],
    savedKg: 23, meals: 46, moneySaved: 920, co2: 52, water: 11500,
    monthlyBreakdown: [
      { label: "March 2026", spent: 962, purchases: 4, topItem: "Yochananof items", mainStore: "Yochananof" },
      { label: "February 2026", spent: 774, purchases: 4, topItem: "Milk (5×)", mainStore: "Victory" },
      { label: "January 2026", spent: 726, purchases: 4, topItem: "Bread (4×)", mainStore: "Shufersal" },
      { label: "December 2025", spent: 670, purchases: 3, topItem: "Cheese (3×)", mainStore: "Yochananof" },
      { label: "November 2025", spent: 450, purchases: 3, topItem: "Bread (5×)", mainStore: "Rami Levy" },
      { label: "October 2025", spent: 390, purchases: 2, topItem: "Eggs (3×)", mainStore: "Yochananof" },
      { label: "September 2025", spent: 376, purchases: 2, topItem: "Milk (4×)", mainStore: "Victory" },
      { label: "August 2025", spent: 365, purchases: 2, topItem: "Pasta (3×)", mainStore: "Shufersal" },
      { label: "July 2025", spent: 392, purchases: 2, topItem: "Oil (2×)", mainStore: "Yochananof" },
      { label: "June 2025", spent: 396, purchases: 2, topItem: "Cheese (2×)", mainStore: "Shufersal" },
      { label: "May 2025", spent: 232, purchases: 2, topItem: "Milk (3×)", mainStore: "Rami Levy" },
      { label: "April 2025", spent: 255, purchases: 2, topItem: "Eggs (4×)", mainStore: "Victory" },
    ],
  },
  2025: {
    totalSpent: 7920, purchases: 143, avgPerMonth: 660, storesVisited: 7,
    monthly: [
      { month: "Jan", spent: 680 }, { month: "Feb", spent: 540 }, { month: "Mar", spent: 780 },
      { month: "Apr", spent: 720 }, { month: "May", spent: 610 }, { month: "Jun", spent: 680 },
      { month: "Jul", spent: 750 }, { month: "Aug", spent: 710 }, { month: "Sep", spent: 660 },
      { month: "Oct", spent: 780 }, { month: "Nov", spent: 700 }, { month: "Dec", spent: 710 },
    ],
    mostBought: [
      { rank: 1, emoji: "🥛", name: "Milk", times: 52, total: 468 },
      { rank: 2, emoji: "🍞", name: "Bread", times: 48, total: 240 },
      { rank: 3, emoji: "🥚", name: "Eggs", times: 24, total: 432 },
      { rank: 4, emoji: "🧀", name: "Cheese", times: 20, total: 340 },
      { rank: 5, emoji: "🍅", name: "Tomatoes", times: 18, total: 171 },
    ],
    stores: [
      { name: "Victory", color: "#a855f7", pct: 60, total: 4752, count: 86 },
      { name: "Shufersal", color: "#3b82f6", pct: 35, total: 2772, count: 51 },
      { name: "Rami Levy", color: "#22c55e", pct: 5, total: 396, count: 6 },
    ],
    savedKg: 19, meals: 38, moneySaved: 760, co2: 43, water: 9500,
    monthlyBreakdown: [
      { label: "December 2025", spent: 670, purchases: 11, topItem: "Milk (4×)", mainStore: "Victory" },
      { label: "November 2025", spent: 700, purchases: 13, topItem: "Bread (5×)", mainStore: "Shufersal" },
      { label: "October 2025", spent: 780, purchases: 15, topItem: "Eggs (3×)", mainStore: "Victory" },
      { label: "September 2025", spent: 660, purchases: 12, topItem: "Cheese (2×)", mainStore: "Rami Levy" },
    ],
  },
  2024: {
    totalSpent: 6800, purchases: 128, avgPerMonth: 567, storesVisited: 6,
    monthly: [
      { month: "Jan", spent: 520 }, { month: "Feb", spent: 490 }, { month: "Mar", spent: 680 },
      { month: "Apr", spent: 610 }, { month: "May", spent: 540 }, { month: "Jun", spent: 580 },
      { month: "Jul", spent: 650 }, { month: "Aug", spent: 620 }, { month: "Sep", spent: 560 },
      { month: "Oct", spent: 700 }, { month: "Nov", spent: 630 }, { month: "Dec", spent: 620 },
    ],
    mostBought: [
      { rank: 1, emoji: "🥛", name: "Milk", times: 45, total: 405 },
      { rank: 2, emoji: "🍞", name: "Bread", times: 40, total: 200 },
      { rank: 3, emoji: "🥚", name: "Eggs", times: 20, total: 360 },
      { rank: 4, emoji: "🧀", name: "Cheese", times: 16, total: 272 },
      { rank: 5, emoji: "🍅", name: "Tomatoes", times: 14, total: 140 },
    ],
    stores: [
      { name: "Victory", color: "#a855f7", pct: 55, total: 3740, count: 70 },
      { name: "Shufersal", color: "#3b82f6", pct: 38, total: 2584, count: 49 },
      { name: "Rami Levy", color: "#22c55e", pct: 7, total: 476, count: 9 },
    ],
    savedKg: 15, meals: 30, moneySaved: 600, co2: 34, water: 7500,
    monthlyBreakdown: [
      { label: "December 2024", spent: 620, purchases: 10, topItem: "Milk (3×)", mainStore: "Victory" },
      { label: "November 2024", spent: 630, purchases: 11, topItem: "Bread (4×)", mainStore: "Shufersal" },
      { label: "October 2024", spent: 700, purchases: 13, topItem: "Eggs (2×)", mainStore: "Victory" },
    ],
  },
  2023: {
    totalSpent: 5900, purchases: 110, avgPerMonth: 492, storesVisited: 5,
    monthly: [
      { month: "Jan", spent: 450 }, { month: "Feb", spent: 420 }, { month: "Mar", spent: 580 },
      { month: "Apr", spent: 530 }, { month: "May", spent: 460 }, { month: "Jun", spent: 490 },
      { month: "Jul", spent: 550 }, { month: "Aug", spent: 520 }, { month: "Sep", spent: 480 },
      { month: "Oct", spent: 610 }, { month: "Nov", spent: 540 }, { month: "Dec", spent: 270 },
    ],
    mostBought: [
      { rank: 1, emoji: "🥛", name: "Milk", times: 40, total: 360 },
      { rank: 2, emoji: "🍞", name: "Bread", times: 36, total: 180 },
      { rank: 3, emoji: "🥚", name: "Eggs", times: 18, total: 324 },
      { rank: 4, emoji: "🧀", name: "Cheese", times: 14, total: 238 },
      { rank: 5, emoji: "🍅", name: "Tomatoes", times: 10, total: 100 },
    ],
    stores: [
      { name: "Shufersal", color: "#3b82f6", pct: 50, total: 2950, count: 55 },
      { name: "Victory", color: "#a855f7", pct: 40, total: 2360, count: 44 },
      { name: "Rami Levy", color: "#22c55e", pct: 10, total: 590, count: 11 },
    ],
    savedKg: 12, meals: 24, moneySaved: 480, co2: 27, water: 6000,
    monthlyBreakdown: [
      { label: "December 2023", spent: 270, purchases: 8, topItem: "Milk (3×)", mainStore: "Shufersal" },
      { label: "November 2023", spent: 540, purchases: 10, topItem: "Bread (4×)", mainStore: "Shufersal" },
    ],
  },
};

const YEARS = [2026, 2025, 2024, 2023, 2022, 2021];
const PRO_YEARS = [2022, 2021];

// ── Simple SVG Pie ────────────────────────────────────────────────────────────
function SimplePie({ data }: { data: { pct: number; color: string; name: string }[] }) {
  let cumulative = 0;
  const r = 70; const cx = 90; const cy = 90;
  const slices = data.map(d => {
    const start = cumulative;
    const end = cumulative + (d.pct / 100) * 360;
    cumulative = end;
    const toRad = (deg: number) => ((deg - 90) * Math.PI) / 180;
    const x1 = cx + r * Math.cos(toRad(start)), y1 = cy + r * Math.sin(toRad(start));
    const x2 = cx + r * Math.cos(toRad(end)),   y2 = cy + r * Math.sin(toRad(end));
    const midRad = toRad(start + (end - start) / 2);
    return { ...d, path: `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${d.pct > 50 ? 1 : 0} 1 ${x2} ${y2} Z`, midRad };
  });
  return (
    <svg viewBox="0 0 180 180" className="w-40 h-40 mx-auto">
      {slices.map((s, i) => <path key={i} d={s.path} fill={s.color} stroke="#111a17" strokeWidth={2} />)}
      {slices.map((s, i) => s.pct >= 8 ? (
        <text key={i} x={cx + r * 0.65 * Math.cos(s.midRad)} y={cy + r * 0.65 * Math.sin(s.midRad)}
          textAnchor="middle" dominantBaseline="middle" fontSize={9} fill="white" fontWeight="bold">
          {s.pct}%
        </text>
      ) : null)}
    </svg>
  );
}

// ── Main Component ────────────────────────────────────────────────────────────
export function HistoryPage() {
  const { receipts } = useLocalStore();
  const [tab, setTab] = useState<"history" | "annual">("history");

  // ── History tab state ─────────────────────────────────────────────────────
  const [period, setPeriod] = useState<Period>("1M");

  const filtered = useMemo(() => {
    const sorted = [...receipts].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    return filterByPeriod(sorted, period);
  }, [receipts, period]);

  const totalSpent = useMemo(() => filtered.reduce((s, r) => s + (r.totalPrice ?? 0), 0), [filtered]);
  const uniqueStores = useMemo(() => new Set(filtered.map(r => r.storeName)).size, [filtered]);

  // ── Annual tab state ──────────────────────────────────────────────────────
  const [year, setYear] = useState(2026);
  const [showAllBought, setShowAllBought] = useState(false);
  const [showAllMonths, setShowAllMonths] = useState(false);
  const [expandedMonth, setExpandedMonth] = useState<string | null>("March 2026");

  const data = ANNUAL_DATA[year] ?? ANNUAL_DATA[2026];
  const visibleBought = showAllBought ? data.mostBought : data.mostBought.slice(0, 5);
  const visibleMonths = showAllMonths ? data.monthlyBreakdown : data.monthlyBreakdown.slice(0, 3);
  const maxBought = data.mostBought[0]?.times ?? 1;

  return (
    <MobileContainer>
      <Header />
      <Sidebar />

      {/* ── Tab strip ── */}
      <div className="flex mx-4 mt-3 mb-1 bg-[#0e1a16] rounded-2xl p-1 gap-1 flex-shrink-0">
        {(["history", "annual"] as const).map(t => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={cn(
              "flex-1 py-2.5 rounded-xl text-sm font-semibold transition-all",
              tab === t ? "bg-primary text-black shadow" : "text-muted-foreground hover:text-white"
            )}
          >
            {t === "history" ? "History" : "Annual Reports"}
          </button>
        ))}
      </div>

      <main className="flex-1 overflow-y-auto pb-28 hide-scrollbar">
        <AnimatePresence mode="wait">

          {/* ══════════════ HISTORY TAB ══════════════ */}
          {tab === "history" && (
            <motion.div key="history" initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }} transition={{ duration: 0.18 }}>

              {/* Period filters */}
              <div className="flex gap-2 px-4 mt-3 overflow-x-auto hide-scrollbar">
                {PERIODS.map(p => (
                  <button
                    key={p}
                    onClick={() => setPeriod(p)}
                    className={cn(
                      "flex-shrink-0 px-4 py-1.5 rounded-full border text-sm font-bold transition-all",
                      period === p
                        ? "bg-primary text-black border-primary"
                        : "bg-card border-white/10 text-white/55 hover:border-primary/30"
                    )}
                  >
                    {p}
                  </button>
                ))}
              </div>

              {/* Summary card */}
              <div className="mx-4 mt-3 bg-card border border-white/8 rounded-2xl p-5 text-center">
                <p className="text-xs text-white/45 mb-1">Total Spent</p>
                <p className="text-4xl font-bold text-white tracking-tight">${totalSpent.toLocaleString("en-US", { minimumFractionDigits: 0, maximumFractionDigits: 0 })}</p>
                <p className="text-xs text-white/40 mt-1.5">{filtered.length} Purchases • {uniqueStores} Store{uniqueStores !== 1 ? "s" : ""}</p>
              </div>

              {/* Export button */}
              <div className="mx-4 mt-3">
                <button className="w-full py-3.5 rounded-2xl font-bold text-white flex items-center justify-center gap-2 active:scale-95 transition-transform"
                  style={{ background: "linear-gradient(135deg, #10b981, #059669)" }}>
                  <Download className="w-4 h-4" /> Export to Excel
                </button>
              </div>

              {/* Receipt list */}
              <div className="px-4 mt-3 space-y-3 pb-2">
                {filtered.length === 0 ? (
                  <div className="text-center py-12 text-white/30">
                    <p className="text-4xl mb-3">🧾</p>
                    <p className="font-semibold">No receipts in this period</p>
                    <p className="text-xs mt-1">Try selecting a longer time range</p>
                  </div>
                ) : filtered.map(r => {
                  const s = storeStyle(r.storeName ?? "");
                  return (
                    <motion.div
                      key={r.id}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="bg-card border border-white/8 rounded-2xl px-4 py-3.5"
                    >
                      {/* Top row */}
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                          <div className={cn("w-8 h-8 rounded-full flex items-center justify-center text-[10px] font-bold flex-shrink-0", s.bg, s.text)}>
                            {s.initials}
                          </div>
                          <div>
                            <p className="text-sm font-bold text-white leading-tight">{r.storeName}</p>
                            <p className="text-[11px] text-white/35 mt-0.5">{formatDate(r.date!)} • {r.time}</p>
                          </div>
                        </div>
                        <span className="text-[11px] text-white/30 font-mono">{r.receiptNumber}</span>
                      </div>
                      {/* Bottom row */}
                      <div className="flex items-center justify-between mt-2.5 pt-2.5 border-t border-white/[0.07]">
                        <span className="text-base font-bold text-primary">${(r.totalPrice ?? 0).toFixed(2)}</span>
                        <span className="text-[11px] text-white/35">{r.itemCount} items</span>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </motion.div>
          )}

          {/* ══════════════ ANNUAL REPORTS TAB ══════════════ */}
          {tab === "annual" && (
            <motion.div key="annual" initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 10 }} transition={{ duration: 0.18 }}>

              {/* Year pills */}
              <div className="flex flex-wrap gap-2 px-4 mt-3">
                {YEARS.map(y => {
                  const isPro = PRO_YEARS.includes(y);
                  return (
                    <button
                      key={y}
                      onClick={() => !isPro && setYear(y)}
                      className={cn(
                        "relative px-4 py-2 rounded-full border font-semibold text-sm transition-all",
                        y === year
                          ? "bg-primary text-black border-primary"
                          : isPro
                          ? "border-white/10 text-white/30 bg-white/5 cursor-not-allowed"
                          : "border-white/15 text-white/70 bg-card hover:border-primary/40"
                      )}
                    >
                      {y}
                      {isPro && (
                        <span className="absolute -top-2 left-1/2 -translate-x-1/2 text-[8px] bg-primary text-black font-bold px-1.5 py-0.5 rounded-full">
                          PRO
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Overview stats */}
              <div className="mx-4 mt-4 bg-card rounded-2xl border border-white/8 p-4">
                <div className="flex items-center gap-2 mb-4">
                  <span className="text-lg">📊</span>
                  <h2 className="font-bold text-white text-base">{year} Overview</h2>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { label: "Total Spent", value: `$${data.totalSpent.toLocaleString()}` },
                    { label: "Purchases", value: data.purchases.toString() },
                    { label: "Avg Per Month", value: `$${data.avgPerMonth.toLocaleString()}` },
                    { label: "Stores Visited", value: data.storesVisited.toString() },
                  ].map(stat => (
                    <div key={stat.label} className="bg-[#0d1a15] rounded-xl p-3.5 border border-white/5">
                      <p className="text-2xl font-bold text-primary mb-1">{stat.value}</p>
                      <p className="text-xs text-muted-foreground">{stat.label}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Spending trend */}
              <div className="mx-4 mt-4 bg-card rounded-2xl border border-white/8 p-4">
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-lg">📈</span>
                  <h2 className="font-bold text-white text-base">Monthly Spending Trend</h2>
                </div>
                <ResponsiveContainer width="100%" height={150}>
                  <LineChart data={data.monthly} margin={{ top: 4, right: 8, bottom: 0, left: -10 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                    <XAxis dataKey="month" tick={{ fill: "rgba(255,255,255,0.4)", fontSize: 10 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fill: "rgba(255,255,255,0.4)", fontSize: 10 }} axisLine={false} tickLine={false} />
                    <Tooltip
                      contentStyle={{ background: "#1a2a24", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 10, fontSize: 12 }}
                      labelStyle={{ color: "#fff" }}
                      formatter={(v: number) => [`$${v}`, "Spent"]}
                    />
                    <Line type="monotone" dataKey="spent" stroke="#10b981" strokeWidth={2.5} dot={{ fill: "#10b981", r: 4 }} activeDot={{ r: 6 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>

              {/* Most bought */}
              <div className="mx-4 mt-4 bg-card rounded-2xl border border-white/8 p-4">
                <div className="flex items-center gap-2 mb-4">
                  <span className="text-lg">🥇</span>
                  <h2 className="font-bold text-white text-base">Most Bought in {year}</h2>
                </div>
                <div className="space-y-4">
                  {visibleBought.map(item => (
                    <div key={item.rank} className="flex items-start gap-3">
                      <span className="text-sm font-bold text-muted-foreground w-5 flex-shrink-0 pt-0.5">{item.rank}.</span>
                      <span className="text-xl flex-shrink-0">{item.emoji}</span>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-bold text-white text-sm">{item.name}</span>
                        </div>
                        <p className="text-xs text-muted-foreground mb-1.5">{item.times}× purchased · ${item.total}</p>
                        <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                          <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${(item.times / maxBought) * 100}%` }} />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                {data.mostBought.length > 5 && (
                  <button onClick={() => setShowAllBought(v => !v)}
                    className="w-full mt-4 py-2.5 rounded-xl border border-dashed border-white/20 text-white/50 text-xs hover:text-primary hover:border-primary/30 transition-colors">
                    {showAllBought ? "− Show less" : `+ Show ${data.mostBought.length - 5} more`}
                  </button>
                )}
              </div>

              {/* Stores */}
              <div className="mx-4 mt-4 bg-card rounded-2xl border border-white/8 p-4">
                <div className="flex items-center gap-2 mb-4">
                  <span className="text-lg">🏪</span>
                  <h2 className="font-bold text-white text-base">Where You Shopped</h2>
                </div>
                <SimplePie data={data.stores} />
                <div className="mt-4 space-y-4">
                  {data.stores.map(store => (
                    <div key={store.name}>
                      <div className="flex items-center justify-between mb-1">
                        <div className="flex items-center gap-2">
                          <span className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: store.color }} />
                          <span className="font-bold text-white text-sm">{store.name}</span>
                        </div>
                        <span className="font-bold text-white text-sm">${store.total.toLocaleString()}</span>
                      </div>
                      <div className="h-1.5 rounded-full bg-white/10 overflow-hidden mb-1">
                        <div className="h-full rounded-full transition-all" style={{ width: `${store.pct}%`, backgroundColor: store.color }} />
                      </div>
                      <p className="text-xs text-muted-foreground">{store.count} purchases</p>
                    </div>
                  ))}
                </div>
                <div className="mt-4 p-3 rounded-xl bg-primary/10 border border-primary/20">
                  <p className="text-xs text-primary font-semibold">💡 Smart Insight</p>
                  <p className="text-xs text-white/70 mt-0.5">Shopping more at Rami Levy could save you up to $420/year on the same basket.</p>
                </div>
              </div>

              {/* Environmental impact */}
              <div className="mx-4 mt-4 bg-gradient-to-br from-[#0f3d2a] to-[#0d2b1e] rounded-2xl border border-emerald-700/30 p-4">
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-lg">🌱</span>
                  <h2 className="font-bold text-white text-base">Your Environmental Impact</h2>
                </div>
                <p className="text-xs text-white/50 mb-3">Food saved from trash in {year}:</p>
                <p className="text-2xl font-bold text-emerald-400 mb-4">{data.savedKg} kg = {data.meals} meals</p>
                <div className="border-t border-dashed border-emerald-700/40 pt-3 space-y-2 text-sm">
                  <p className="text-white/70">💰 Money saved: <span className="text-white font-semibold">${data.moneySaved}</span></p>
                  <p className="text-white/70">🌍 CO₂ prevented: <span className="text-white font-semibold">{data.co2} kg</span></p>
                  <p className="text-white/70">💧 Water saved: <span className="text-white font-semibold">{data.water.toLocaleString()} L</span></p>
                </div>
              </div>

              {/* Monthly breakdown */}
              <div className="mx-4 mt-4 bg-card rounded-2xl border border-white/8 p-4">
                <div className="flex items-center gap-2 mb-4">
                  <span className="text-lg">📅</span>
                  <h2 className="font-bold text-white text-base">Monthly Breakdown</h2>
                </div>
                <div className="space-y-1">
                  {visibleMonths.map(m => {
                    const isOpen = expandedMonth === m.label;
                    return (
                      <div key={m.label} className="border-b border-white/[0.07] last:border-0">
                        <button onClick={() => setExpandedMonth(isOpen ? null : m.label)}
                          className="w-full flex items-center justify-between py-3 text-left">
                          <span className="font-semibold text-sm text-white">{m.label}</span>
                          {isOpen
                            ? <ChevronDown className="w-4 h-4 text-primary flex-shrink-0" />
                            : <ChevronRight className="w-4 h-4 text-muted-foreground flex-shrink-0" />}
                        </button>
                        <AnimatePresence>
                          {isOpen && (
                            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.18 }} className="overflow-hidden">
                              <div className="pb-3 pl-2 space-y-1 text-sm text-white/60">
                                <p>Spent: <span className="text-white font-semibold">${m.spent.toLocaleString()}</span></p>
                                <p>Purchases: <span className="text-white font-semibold">{m.purchases}</span></p>
                                <p>Top item: <span className="text-white font-semibold">{m.topItem}</span></p>
                                <p>Main store: <span className="text-white font-semibold">{m.mainStore}</span></p>
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    );
                  })}
                </div>
                {data.monthlyBreakdown.length > 3 && (
                  <button onClick={() => setShowAllMonths(v => !v)}
                    className="w-full mt-3 py-2.5 rounded-xl border border-dashed border-white/20 text-white/50 text-xs hover:text-primary hover:border-primary/30 transition-colors">
                    {showAllMonths ? "− Show less" : `+ Show all ${data.monthlyBreakdown.length} months`}
                  </button>
                )}
              </div>

              {/* Export buttons */}
              <div className="mx-4 mt-4 space-y-3 pb-2">
                <button className="w-full py-4 rounded-2xl font-bold text-white flex items-center justify-center gap-2 active:scale-95 transition-transform"
                  style={{ background: "linear-gradient(135deg, #10b981, #059669)" }}>
                  <Share2 className="w-5 h-5" /> Share My {year}
                </button>
                <button className="w-full py-4 rounded-2xl font-bold text-white flex items-center justify-center gap-2 active:scale-95 transition-transform"
                  style={{ background: "linear-gradient(135deg, #1a8a5e, #0f6b48)" }}>
                  <FileText className="w-5 h-5" /> Export PDF Report
                </button>
                <button className="w-full py-4 rounded-2xl font-bold text-white flex items-center justify-center gap-2 active:scale-95 transition-transform"
                  style={{ background: "linear-gradient(135deg, #2563eb, #1d4ed8)" }}>
                  <Table className="w-5 h-5" /> Download Excel
                </button>
              </div>

            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </MobileContainer>
  );
}
