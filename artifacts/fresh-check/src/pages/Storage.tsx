import { useState } from "react";
import { Header } from "@/components/layout/Header";
import { MobileContainer } from "@/components/layout/MobileContainer";
import { BottomNav } from "@/components/layout/BottomNav";
import { Sidebar } from "@/components/layout/Sidebar";
import { useLocalStore } from "@/hooks/use-local-store";
import { Box, RefreshCw, Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

function PillBadge({ emoji, name, daysLeft }: { emoji?: string, name: string, daysLeft: number }) {
  let colorClass = "bg-green-500/20 text-green-400 border-green-500/30";
  if (daysLeft <= 2) colorClass = "bg-red-500/20 text-red-400 border-red-500/30 shadow-[0_0_10px_rgba(239,68,68,0.3)] animate-pulse";
  else if (daysLeft <= 5) colorClass = "bg-yellow-500/20 text-yellow-400 border-yellow-500/30";

  return (
    <div className={cn("px-3 py-1.5 rounded-full border text-xs font-bold flex items-center gap-1.5 whitespace-nowrap backdrop-blur-md", colorClass)}>
      <span className="text-sm">{emoji}</span>
      <span className="truncate max-w-[80px] text-white">{name}</span>
      <span>{daysLeft}d</span>
    </div>
  );
}

function Shelf({ title, items }: { title: string, items: any[] }) {
  return (
    <div className="relative h-[120px] w-full flex flex-col justify-end pb-2 mb-4">
      {/* Shelf Line */}
      <div className="absolute bottom-0 left-4 right-4 h-1 bg-white/20 rounded-full shadow-[0_4px_10px_rgba(0,0,0,0.5)]" />
      
      <div className="absolute top-2 left-6 text-[10px] font-bold tracking-widest text-white/40">
        {title}
      </div>
      
      <div className="flex gap-2 px-6 overflow-x-auto hide-scrollbar z-10 items-end">
        {items.map(item => (
          <PillBadge key={item.id} emoji={item.emoji} name={item.name} daysLeft={item.daysLeft} />
        ))}
      </div>
    </div>
  );
}

export function StoragePage() {
  const [tab, setTab] = useState<"fridge" | "pantry">("fridge");
  const { storageItems } = useLocalStore();

  const items = storageItems.filter(i => i.location === tab);
  const expiringSoonCount = items.filter(i => i.daysLeft <= 2).length;
  const totalItems = items.length;

  return (
    <MobileContainer>
      <Header />
      <Sidebar />
      
      <main className="flex-1 flex flex-col pb-24">
        
        {/* Top Controls */}
        <div className="px-4 py-4 space-y-4 z-20 bg-background">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center text-primary">
                <Box className="w-5 h-5" />
              </div>
              <h2 className="text-xl font-bold">Storage</h2>
            </div>
            <button className="text-xs font-medium px-3 py-1.5 rounded-full border border-white/20 flex items-center gap-1.5 hover:bg-white/5">
              <RefreshCw className="w-3 h-3" /> Update Expiry
            </button>
          </div>

          <div className="flex p-1 bg-black/40 rounded-xl border border-white/5">
            <button 
              onClick={() => setTab("fridge")}
              className={cn("flex-1 py-2.5 rounded-lg text-sm font-bold flex items-center justify-center gap-2 transition-all", 
                tab === "fridge" ? "bg-primary text-primary-foreground shadow-lg" : "text-muted-foreground hover:text-white"
              )}
            >
              🧊 Fridge
            </button>
            <button 
              onClick={() => setTab("pantry")}
              className={cn("flex-1 py-2.5 rounded-lg text-sm font-bold flex items-center justify-center gap-2 transition-all", 
                tab === "pantry" ? "bg-primary text-primary-foreground shadow-lg" : "text-muted-foreground hover:text-white"
              )}
            >
              📦 Pantry
            </button>
          </div>

          <div className="flex gap-2">
            <div className="flex-1 bg-card rounded-xl p-3 border border-white/5">
              <div className="text-xs text-muted-foreground mb-1">Items</div>
              <div className="text-xl font-bold text-primary">{totalItems}</div>
            </div>
            <div className="flex-1 bg-card rounded-xl p-3 border border-red-500/20">
              <div className="text-xs text-muted-foreground mb-1">Expiring Soon</div>
              <div className="text-xl font-bold text-red-500">{expiringSoonCount}</div>
            </div>
            <div className="flex-1 bg-card rounded-xl p-3 border border-white/5">
              <div className="text-xs text-muted-foreground mb-1">Value</div>
              <div className="text-xl font-bold">₪{(totalItems * 12.5).toFixed(0)}</div>
            </div>
          </div>
        </div>

        {/* Visual Storage Area */}
        <div className="flex-1 relative mx-4 mb-4 rounded-3xl overflow-hidden border-4 border-[#1a2f2b] shadow-2xl bg-black">
          {/* Background Image */}
          <img 
            src={`${import.meta.env.BASE_URL}images/${tab}-bg.png`} 
            alt={tab}
            className="absolute inset-0 w-full h-full object-cover opacity-40 mix-blend-luminosity"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-background/20 to-background/80" />

          <div className="relative h-full pt-8 flex flex-col justify-around pb-8">
            <Shelf title="TOP SHELF" items={items.filter(i => i.shelf === "top")} />
            <Shelf title="MIDDLE SHELF" items={items.filter(i => i.shelf === "middle")} />
            <Shelf title={tab === "fridge" ? "BOTTOM DRAWER" : "BOTTOM SHELF"} items={items.filter(i => i.shelf === "bottom")} />
          </div>
        </div>
        
        {/* Floating Add Button */}
        <button className="absolute bottom-[100px] right-6 w-14 h-14 rounded-full bg-primary text-primary-foreground flex items-center justify-center shadow-[0_0_20px_rgba(44,182,138,0.5)] hover:scale-105 active:scale-95 transition-all z-30">
          <Plus className="w-8 h-8" />
        </button>

      </main>
      <BottomNav />
    </MobileContainer>
  );
}
