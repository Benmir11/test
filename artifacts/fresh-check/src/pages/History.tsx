import { useState } from "react";
import { MobileContainer } from "@/components/layout/MobileContainer";
import { BottomNav } from "@/components/layout/BottomNav";
import { Sidebar } from "@/components/layout/Sidebar";
import { Header } from "@/components/layout/Header";
import { cn } from "@/lib/utils";
import { ChevronDown, ChevronRight, Share2, FileText, Table } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell, Legend,
} from "recharts";

// ── Static annual data per year ──────────────────────────────────────────────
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
      { rank: 11, emoji: "🧅", name: "Onion", times: 6, total: 18 },
      { rank: 12, emoji: "🐟", name: "Tuna", times: 5, total: 22 },
    ],
    stores: [
      { name: "Victory", color: "#a855f7", pct: 66, total: 5570, count: 94 },
      { name: "Shufersal", color: "#3b82f6", pct: 32, total: 2700, count: 48 },
      { name: "Rami Levy", color: "#22c55e", pct: 2, total: 670, count: 14 },
    ],
    savedKg: 23, meals: 46, moneySaved: 920, co2: 52, water: 11500,
    monthlyBreakdown: [
      { label: "December 2026", spent: 670, purchases: 11, topItem: "Milk (4×)", mainStore: "Victory" },
      { label: "November 2026", spent: 750, purchases: 13, topItem: "Bread (5×)", mainStore: "Shufersal" },
      { label: "October 2026", spent: 820, purchases: 15, topItem: "Eggs (3×)", mainStore: "Victory" },
      { label: "September 2026", spent: 700, purchases: 12, topItem: "Cheese (2×)", mainStore: "Rami Levy" },
      { label: "August 2026", spent: 760, purchases: 14, topItem: "Milk (5×)", mainStore: "Victory" },
      { label: "July 2026", spent: 800, purchases: 16, topItem: "Tomatoes (4×)", mainStore: "Shufersal" },
      { label: "June 2026", spent: 720, purchases: 12, topItem: "Milk (3×)", mainStore: "Victory" },
      { label: "May 2026", spent: 650, purchases: 10, topItem: "Bread (4×)", mainStore: "Victory" },
      { label: "April 2026", spent: 780, purchases: 13, topItem: "Eggs (4×)", mainStore: "Shufersal" },
      { label: "March 2026", spent: 850, purchases: 17, topItem: "Milk (6×)", mainStore: "Victory" },
      { label: "February 2026", spent: 580, purchases: 9, topItem: "Bread (3×)", mainStore: "Rami Levy" },
      { label: "January 2026", spent: 720, purchases: 14, topItem: "Cheese (3×)", mainStore: "Victory" },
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
      { label: "December 2025", spent: 2420, purchases: 11, topItem: "Milk (4×)", mainStore: "Victory" },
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
      { label: "October 2023", spent: 610, purchases: 12, topItem: "Eggs (2×)", mainStore: "Victory" },
    ],
  },
};

const YEARS = [2026, 2025, 2024, 2023, 2022, 2021];
const PRO_YEARS = [2022, 2021];

// ── Tiny SVG Pie ─────────────────────────────────────────────────────────────
function SimplePie({ data }: { data: { pct: number; color: string; name: string }[] }) {
  let cumulative = 0;
  const r = 70;
  const cx = 90;
  const cy = 90;

  const slices = data.map(d => {
    const start = cumulative;
    const end = cumulative + (d.pct / 100) * 360;
    cumulative = end;
    const startRad = ((start - 90) * Math.PI) / 180;
    const endRad = ((end - 90) * Math.PI) / 180;
    const x1 = cx + r * Math.cos(startRad);
    const y1 = cy + r * Math.sin(startRad);
    const x2 = cx + r * Math.cos(endRad);
    const y2 = cy + r * Math.sin(endRad);
    const largeArc = d.pct > 50 ? 1 : 0;
    const midRad = ((start + (end - start) / 2 - 90) * Math.PI) / 180;
    return { ...d, path: `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2} Z`, midRad };
  });

  return (
    <svg viewBox="0 0 180 180" className="w-40 h-40 mx-auto">
      {slices.map((s, i) => (
        <path key={i} d={s.path} fill={s.color} stroke="#111a17" strokeWidth={2} />
      ))}
      {slices.map((s, i) => {
        const tx = cx + (r * 0.65) * Math.cos(s.midRad);
        const ty = cy + (r * 0.65) * Math.sin(s.midRad);
        return s.pct >= 8 ? (
          <text key={i} x={tx} y={ty} textAnchor="middle" dominantBaseline="middle"
            fontSize={9} fill="white" fontWeight="bold">{s.pct}%</text>
        ) : null;
      })}
    </svg>
  );
}

// ── Main Component ────────────────────────────────────────────────────────────
export function HistoryPage() {
  const [tab, setTab] = useState<"quarterly" | "annual">("annual");
  const [year, setYear] = useState(2026);
  const [showAllBought, setShowAllBought] = useState(false);
  const [showAllMonths, setShowAllMonths] = useState(false);
  const [expandedMonth, setExpandedMonth] = useState<string | null>("December 2026");

  const data = ANNUAL_DATA[year] ?? ANNUAL_DATA[2026];
  const visibleBought = showAllBought ? data.mostBought : data.mostBought.slice(0, 5);
  const visibleMonths = showAllMonths ? data.monthlyBreakdown : data.monthlyBreakdown.slice(0, 3);
  const maxBought = data.mostBought[0]?.times ?? 1;

  return (
    <MobileContainer>
      <Header />
      <Sidebar />

      <main className="flex-1 overflow-y-auto pb-28 hide-scrollbar">

        {/* ── Tab strip ── */}
        <div className="flex mx-4 mt-3 bg-[#0e1a16] rounded-2xl p-1 gap-1">
          {(["quarterly", "annual"] as const).map(t => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={cn(
                "flex-1 py-2.5 rounded-xl text-sm font-semibold capitalize transition-all",
                tab === t ? "bg-primary text-black shadow" : "text-muted-foreground hover:text-white"
              )}
            >
              {t === "quarterly" ? "Quarterly" : "Annual"}
            </button>
          ))}
        </div>

        {/* ── Year pills ── */}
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

        {/* ── Overview ── */}
        <div className="mx-4 mt-4 bg-card rounded-2xl border border-white/8 p-4">
          <div className="flex items-center gap-2 mb-4">
            <span className="text-lg">📊</span>
            <h2 className="font-bold text-white text-base">{year} Overview</h2>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {[
              { label: "Total Spent", value: `$${data.totalSpent.toLocaleString()}` },
              { label: "Purchases", value: data.purchases.toString() },
              { label: "Average Per Month", value: `$${data.avgPerMonth.toLocaleString()}` },
              { label: "Stores Visited", value: data.storesVisited.toString() },
            ].map(stat => (
              <div key={stat.label} className="bg-[#0d1a15] rounded-xl p-3.5 border border-white/5">
                <p className="text-2xl font-bold text-primary mb-1">{stat.value}</p>
                <p className="text-xs text-muted-foreground">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* ── Monthly Spending Trend ── */}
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

        {/* ── Most Bought ── */}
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
                    <div
                      className="h-full rounded-full bg-primary transition-all"
                      style={{ width: `${(item.times / maxBought) * 100}%` }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
          {data.mostBought.length > 5 && (
            <button
              onClick={() => setShowAllBought(v => !v)}
              className="w-full mt-4 py-2.5 rounded-xl border border-dashed border-white/20 text-white/50 text-xs hover:text-primary hover:border-primary/30 transition-colors"
            >
              {showAllBought ? "− Show less" : `+ Show ${data.mostBought.length - 5} more items`}
            </button>
          )}
        </div>

        {/* ── Where You Shopped ── */}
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

          {/* Smart insight */}
          <div className="mt-4 p-3 rounded-xl bg-primary/10 border border-primary/20">
            <p className="text-xs text-primary font-semibold">💡 Smart Insight:</p>
            <p className="text-xs text-white/70 mt-0.5">
              Shopping more at Rami Levy could save you up to $420/year on the same basket.
            </p>
          </div>
        </div>

        {/* ── Environmental Impact ── */}
        <div className="mx-4 mt-4 bg-gradient-to-br from-[#0f3d2a] to-[#0d2b1e] rounded-2xl border border-emerald-700/30 p-4">
          <div className="flex items-center gap-2 mb-3">
            <span className="text-lg">🌱</span>
            <h2 className="font-bold text-white text-base">Your Environmental Impact</h2>
          </div>
          <p className="text-xs text-white/50 mb-3">Food saved from trash in {year}:</p>
          <p className="text-2xl font-bold text-emerald-400 mb-4">
            {data.savedKg} kg = {data.meals} meals
          </p>
          <div className="border-t border-dashed border-emerald-700/40 pt-3 space-y-2 text-sm">
            <p className="text-white/70">💰 Money saved: <span className="text-white font-semibold">${data.moneySaved}</span></p>
            <p className="text-white/70">🌍 CO₂ prevented: <span className="text-white font-semibold">{data.co2} kg</span></p>
            <p className="text-white/70">💧 Water saved: <span className="text-white font-semibold">{data.water.toLocaleString()} L</span></p>
          </div>
          <div className="border-t border-dashed border-emerald-700/40 pt-3 mt-3">
            <p className="text-xs text-white/40 mb-2">That's equivalent to:</p>
            <div className="space-y-1.5 text-sm">
              <p className="text-white/70">🚗 Not driving <span className="text-white">{data.savedKg * 11} km</span></p>
              <p className="text-white/70">🚿 <span className="text-white">{data.meals * Math.floor(data.savedKg / 2)} showers</span> saved</p>
              <p className="text-white/70">🌳 Planting <span className="text-white">{Math.max(1, Math.floor(data.savedKg / 10))} trees</span></p>
            </div>
          </div>
        </div>

        {/* ── Monthly Breakdown ── */}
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
                  <button
                    onClick={() => setExpandedMonth(isOpen ? null : m.label)}
                    className="w-full flex items-center justify-between py-3 text-left"
                  >
                    <span className="font-semibold text-sm text-white">{m.label}</span>
                    {isOpen
                      ? <ChevronDown className="w-4 h-4 text-primary flex-shrink-0" />
                      : <ChevronRight className="w-4 h-4 text-muted-foreground flex-shrink-0" />}
                  </button>
                  <AnimatePresence>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.18 }}
                        className="overflow-hidden"
                      >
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
            <button
              onClick={() => setShowAllMonths(v => !v)}
              className="w-full mt-3 py-2.5 rounded-xl border border-dashed border-white/20 text-white/50 text-xs hover:text-primary hover:border-primary/30 transition-colors"
            >
              {showAllMonths ? "− Show less" : `+ Show all ${data.monthlyBreakdown.length} months`}
            </button>
          )}
        </div>

        {/* ── Action buttons ── */}
        <div className="mx-4 mt-4 space-y-3 pb-2">
          <button className="w-full py-4 rounded-2xl font-bold text-white flex items-center justify-center gap-2 active:scale-95 transition-transform shadow-lg"
            style={{ background: "linear-gradient(135deg, #10b981, #059669)" }}>
            <Share2 className="w-5 h-5" /> Share My {year}
          </button>
          <button className="w-full py-4 rounded-2xl font-bold text-white flex items-center justify-center gap-2 active:scale-95 transition-transform shadow-lg"
            style={{ background: "linear-gradient(135deg, #1a8a5e, #0f6b48)" }}>
            <FileText className="w-5 h-5" /> Export PDF Report
          </button>
          <button className="w-full py-4 rounded-2xl font-bold text-white flex items-center justify-center gap-2 active:scale-95 transition-transform shadow-lg"
            style={{ background: "linear-gradient(135deg, #2563eb, #1d4ed8)" }}>
            <Table className="w-5 h-5" /> Download Excel
          </button>
        </div>

      </main>
      <BottomNav />
    </MobileContainer>
  );
}
