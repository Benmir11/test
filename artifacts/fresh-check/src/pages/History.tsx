import { useState } from "react";
import { Header } from "@/components/layout/Header";
import { MobileContainer } from "@/components/layout/MobileContainer";
import { BottomNav } from "@/components/layout/BottomNav";
import { Sidebar } from "@/components/layout/Sidebar";
import { useLocalStore } from "@/hooks/use-local-store";
import { Download, Calendar, Store, ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";

const STORE_EMOJI: Record<string, string> = {
  "Rami Levy": "🛒",
  "Shufersal": "🛍️",
  "Victory": "🏪",
  "Yochananof": "🏬",
  "Mega": "🛒",
};

export function HistoryPage() {
  const [period, setPeriod] = useState("1M");
  const { history } = useLocalStore();

  const totalSpent = history.reduce((acc, h) => acc + h.amount, 0);
  const storeCount = new Set(history.map(h => h.storeName)).size;

  const periods = ["1M", "3M", "6M", "Custom"];

  return (
    <MobileContainer>
      <Header />
      <Sidebar />

      <main className="flex-1 flex flex-col pb-24 px-4 overflow-y-auto hide-scrollbar">

        <h2 className="text-2xl font-bold py-4">Purchase History</h2>

        {/* Period Tabs */}
        <div className="flex gap-2 mb-5 overflow-x-auto hide-scrollbar pb-1">
          {periods.map(p => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              className={cn(
                "px-4 py-2 rounded-full text-sm font-bold whitespace-nowrap transition-all flex-shrink-0",
                period === p
                  ? "bg-primary text-primary-foreground shadow-md"
                  : "bg-card border border-white/10 text-muted-foreground hover:text-white"
              )}
            >
              {p === "Custom"
                ? <span className="flex items-center gap-1"><Calendar className="w-3 h-3" /> Range</span>
                : p}
            </button>
          ))}
        </div>

        {/* Summary Card */}
        <div className="bg-gradient-to-br from-card to-[#0d1a17] rounded-3xl p-6 border border-white/5 shadow-xl relative overflow-hidden mb-4">
          <div className="absolute top-0 right-0 w-40 h-40 bg-primary/10 rounded-full blur-3xl" />
          <p className="text-sm text-muted-foreground font-medium mb-1">Total Spent</p>
          <h3 className="text-4xl font-bold text-white mb-4">
            ${totalSpent.toFixed(2)}
          </h3>
          <div className="flex items-center gap-4 text-sm font-medium">
            <div className="flex items-center gap-1.5 text-primary">
              <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center">
                <ArrowUpRight className="w-3 h-3" />
              </div>
              {history.length} Purchases
            </div>
            <div className="w-1 h-1 rounded-full bg-white/20" />
            <div className="flex items-center gap-1.5 text-white/80">
              <div className="w-6 h-6 rounded-full bg-white/10 flex items-center justify-center">
                <Store className="w-3 h-3" />
              </div>
              {storeCount} Stores
            </div>
          </div>
        </div>

        {/* Export */}
        <button className="w-full mb-6 py-4 rounded-2xl bg-secondary border border-white/5 text-primary font-bold flex items-center justify-center gap-2 hover:bg-white/5 transition-colors active:scale-95">
          <Download className="w-5 h-5" /> Export to Excel
        </button>

        <h3 className="text-base font-bold mb-3">Recent Visits</h3>

        <div className="space-y-3">
          {history.map((entry) => (
            <div
              key={entry.id}
              className="bg-card rounded-2xl p-4 border border-white/5 flex items-center justify-between group cursor-pointer hover:border-primary/30 transition-colors active:scale-[0.98]"
            >
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-full bg-white/5 flex items-center justify-center text-xl flex-shrink-0">
                  {STORE_EMOJI[entry.storeName] ?? "🏪"}
                </div>
                <div>
                  <h4 className="font-bold text-white group-hover:text-primary transition-colors text-sm">{entry.storeName}</h4>
                  <p className="text-xs text-muted-foreground mt-0.5">{entry.date} · {entry.itemCount} items</p>
                </div>
              </div>
              <div className="text-right">
                <div className="font-bold text-lg">${entry.amount.toFixed(2)}</div>
                <div className="text-xs font-mono text-muted-foreground">{entry.receiptNumber}</div>
              </div>
            </div>
          ))}
        </div>

      </main>
      <BottomNav />
    </MobileContainer>
  );
}
