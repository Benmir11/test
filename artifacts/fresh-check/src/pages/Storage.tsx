import { useState } from "react";
import { Header } from "@/components/layout/Header";
import { MobileContainer } from "@/components/layout/MobileContainer";
import { BottomNav } from "@/components/layout/BottomNav";
import { Sidebar } from "@/components/layout/Sidebar";
import { useLocalStore } from "@/hooks/use-local-store";
import { Box, Plus, ChevronDown, ChevronUp, Trash2, RefreshCw } from "lucide-react";
import { cn } from "@/lib/utils";
import { AnimatePresence, motion } from "framer-motion";

function ExpiryDot({ daysLeft }: { daysLeft: number }) {
  if (daysLeft <= 2) return <span className="w-2 h-2 rounded-full bg-red-500 inline-block flex-shrink-0" />;
  if (daysLeft <= 5) return <span className="w-2 h-2 rounded-full bg-yellow-400 inline-block flex-shrink-0" />;
  return <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block flex-shrink-0" />;
}

function ShelfPills({ items }: { items: any[] }) {
  if (!items.length) return null;
  return (
    <div className="flex flex-wrap gap-1">
      {items.map(item => {
        let cls = "bg-green-900/70 text-green-300 border-green-600/40";
        if (item.daysLeft <= 2) cls = "bg-red-900/80 text-red-300 border-red-500/50";
        else if (item.daysLeft <= 5) cls = "bg-yellow-900/70 text-yellow-300 border-yellow-500/40";
        return (
          <span key={item.id} className={cn("text-[9px] font-bold px-1.5 py-0.5 rounded-full border backdrop-blur-sm flex items-center gap-0.5", cls)}>
            <span>{item.emoji}</span>
            <span className="max-w-[36px] truncate">{item.name}</span>
            <span className="opacity-70">{item.daysLeft}d</span>
          </span>
        );
      })}
    </div>
  );
}

export function StoragePage() {
  const [tab, setTab] = useState<"fridge" | "pantry">("fridge");
  const [listOpen, setListOpen] = useState(false);
  const { storageItems, removeStorageItem } = useLocalStore();

  const items = storageItems.filter(i => i.location === tab);
  const expiringSoonCount = items.filter(i => i.daysLeft <= 2).length;
  const totalValue = items.reduce((s, i) => s + (i.estimatedPrice || 0), 0);

  const topItems    = items.filter(i => i.shelf === "top");
  const middleItems = items.filter(i => i.shelf === "middle");
  const bottomItems = items.filter(i => i.shelf === "bottom");

  const shelfLabel = (pos: string) =>
    pos === "bottom" ? (tab === "fridge" ? "BOTTOM DRAWER" : "BOTTOM SHELF") :
    pos === "middle" ? "MIDDLE SHELF" : "TOP SHELF";

  const isFridge = tab === "fridge";

  return (
    <MobileContainer>
      <Header />
      <Sidebar />

      <main className="flex-1 flex flex-col overflow-y-auto pb-24">

        {/* Header Controls */}
        <div className="px-4 pt-4 pb-2 space-y-3 bg-background z-10">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center text-primary">
                <Box className="w-4 h-4" />
              </div>
              <h2 className="text-lg font-bold">Storage</h2>
            </div>
            <button className="text-[11px] font-medium px-2.5 py-1 rounded-full border border-white/20 flex items-center gap-1 hover:bg-white/5">
              <RefreshCw className="w-3 h-3" /> Update Expiry
            </button>
          </div>

          {/* Tab Toggle */}
          <div className="flex p-1 bg-black/40 rounded-xl border border-white/5">
            <button
              onClick={() => setTab("fridge")}
              className={cn("flex-1 py-2 rounded-lg text-sm font-bold flex items-center justify-center gap-1.5 transition-all",
                tab === "fridge" ? "bg-primary text-primary-foreground shadow-lg" : "text-muted-foreground hover:text-white"
              )}
            >🧊 Fridge</button>
            <button
              onClick={() => setTab("pantry")}
              className={cn("flex-1 py-2 rounded-lg text-sm font-bold flex items-center justify-center gap-1.5 transition-all",
                tab === "pantry" ? "bg-primary text-primary-foreground shadow-lg" : "text-muted-foreground hover:text-white"
              )}
            >📦 Pantry</button>
          </div>

          {/* Stats */}
          <div className="flex gap-2">
            <div className="flex-1 bg-card rounded-xl p-2.5 border border-white/5 text-center">
              <div className="text-[10px] text-muted-foreground mb-0.5">Items</div>
              <div className="text-lg font-bold text-primary">{items.length}</div>
            </div>
            <div className="flex-1 bg-card rounded-xl p-2.5 border border-red-500/20 text-center">
              <div className="text-[10px] text-muted-foreground mb-0.5">Expiring Soon</div>
              <div className="text-lg font-bold text-red-500">{expiringSoonCount}</div>
            </div>
            <div className="flex-1 bg-card rounded-xl p-2.5 border border-white/5 text-center">
              <div className="text-[10px] text-muted-foreground mb-0.5">Value</div>
              <div className="text-lg font-bold text-primary">₪{totalValue.toFixed(0)}</div>
            </div>
          </div>
        </div>

        {/* Storage Visual — fixed height, fully visible */}
        <div className="mx-4 rounded-2xl overflow-hidden border-2 border-white/10 shadow-2xl relative"
          style={{ height: 300 }}>

          {/* Background image */}
          <img
            src={`${import.meta.env.BASE_URL}images/${tab}-bg.png`}
            alt={tab}
            className="absolute inset-0 w-full h-full object-cover"
          />
          {/* Overlay tint */}
          <div className={cn(
            "absolute inset-0",
            isFridge
              ? "bg-gradient-to-b from-[#0a2a35]/70 via-[#0d1f2a]/60 to-[#0a1a22]/80"
              : "bg-gradient-to-b from-[#1a100a]/70 via-[#221408]/60 to-[#1a0e05]/80"
          )} />

          {/* Three shelves overlaid on image */}
          <div className="absolute inset-0 flex flex-col justify-between py-3 px-3">
            {[
              { label: shelfLabel("top"),    data: topItems },
              { label: shelfLabel("middle"), data: middleItems },
              { label: shelfLabel("bottom"), data: bottomItems },
            ].map(({ label, data }) => (
              <div key={label} className="flex-1 flex flex-col justify-end pb-1">
                {/* shelf line */}
                <div className={cn(
                  "w-full h-[2px] rounded mb-1.5",
                  isFridge ? "bg-white/25" : "bg-[#8B4513]/60"
                )} />
                <div className="flex items-end justify-between px-1">
                  <span className="text-[8px] font-black tracking-widest uppercase opacity-50 text-white flex-shrink-0 mr-1">{label}</span>
                  <div className="flex-1">
                    <ShelfPills items={data} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Product List Panel */}
        <div className="mx-4 mt-3 mb-2 rounded-2xl border border-white/10 overflow-hidden bg-card">
          {/* Toggle header */}
          <button
            onClick={() => setListOpen(v => !v)}
            className="w-full flex items-center justify-between px-4 py-3 hover:bg-white/5 transition-colors"
          >
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold text-white">📋 המוצרים בתוקף</span>
              <span className="text-[11px] bg-primary/20 text-primary px-2 py-0.5 rounded-full font-bold">{items.length}</span>
            </div>
            {listOpen
              ? <ChevronUp className="w-4 h-4 text-muted-foreground" />
              : <ChevronDown className="w-4 h-4 text-muted-foreground" />
            }
          </button>

          <AnimatePresence>
            {listOpen && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.25, ease: "easeInOut" }}
                className="overflow-hidden"
              >
                <div className="border-t border-white/5 divide-y divide-white/5 max-h-[340px] overflow-y-auto">
                  {items.length === 0 && (
                    <div className="py-6 text-center text-muted-foreground text-sm">No items stored here</div>
                  )}
                  {items.map(item => {
                    const urgent = item.daysLeft <= 2;
                    const soon   = item.daysLeft <= 5;
                    return (
                      <div key={item.id} className="flex items-center gap-3 px-4 py-2.5 hover:bg-white/5 transition-colors">
                        <span className="text-base flex-shrink-0">{item.emoji}</span>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-white truncate">{item.name}</p>
                          <p className="text-[11px] text-muted-foreground">{item.expiryDate}</p>
                        </div>
                        <div className="flex items-center gap-2 flex-shrink-0">
                          <span className={cn(
                            "text-[10px] font-bold px-2 py-0.5 rounded-full border",
                            urgent ? "bg-red-900/60 text-red-300 border-red-600/40" :
                            soon   ? "bg-yellow-900/60 text-yellow-300 border-yellow-600/40" :
                                     "bg-emerald-900/60 text-emerald-300 border-emerald-600/40"
                          )}>
                            {item.daysLeft}d
                          </span>
                          <button
                            onClick={() => removeStorageItem(item.id)}
                            className="w-7 h-7 rounded-lg bg-red-500/10 hover:bg-red-500/25 border border-red-500/20 flex items-center justify-center text-red-400 transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Add button */}
        <button className="absolute bottom-[100px] right-6 w-12 h-12 rounded-full bg-primary text-primary-foreground flex items-center justify-center shadow-[0_0_20px_rgba(44,182,138,0.4)] hover:scale-105 active:scale-95 transition-all z-30">
          <Plus className="w-6 h-6" />
        </button>
      </main>

      <BottomNav />
    </MobileContainer>
  );
}
