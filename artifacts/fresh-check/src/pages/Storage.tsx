import { useState, useEffect } from "react";
import { Header } from "@/components/layout/Header";
import { MobileContainer } from "@/components/layout/MobileContainer";
import { Sidebar } from "@/components/layout/Sidebar";
import { useLocalStore } from "@/hooks/use-local-store";
import { Box, Plus, ChevronDown, ChevronUp, Trash2, RefreshCw, X, Check, CalendarDays } from "lucide-react";
import { cn } from "@/lib/utils";
import { AnimatePresence, motion } from "framer-motion";
import { useLanguage } from "@/contexts/LanguageContext";

// ── helpers ──────────────────────────────────────────────────────────────────
function calcDaysLeft(dateStr: string): number {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const exp = new Date(dateStr);
  return Math.ceil((exp.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
}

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

// ── Update Expiry Bottom Sheet ────────────────────────────────────────────────
function UpdateExpirySheet({
  open, onClose,
}: { open: boolean; onClose: () => void }) {
  const { storageItems, updateStorageItemExpiry, removeStorageItem } = useLocalStore();
  const [sheetTab, setSheetTab] = useState<"fridge" | "pantry">("fridge");

  // Draft: map id → expiryDate string
  const [drafts, setDrafts] = useState<Record<number, string>>({});
  const [deleted, setDeleted] = useState<Set<number>>(new Set());
  const [saved, setSaved] = useState(false);

  // Re-initialise drafts whenever sheet opens
  useEffect(() => {
    if (open) {
      const map: Record<number, string> = {};
      storageItems.forEach(i => { map[i.id] = i.expiryDate ?? ""; });
      setDrafts(map);
      setDeleted(new Set());
      setSaved(false);
    }
  }, [open]);

  const visible = storageItems.filter(i => i.location === sheetTab && !deleted.has(i.id));

  const handleDateChange = (id: number, val: string) => {
    setDrafts(d => ({ ...d, [id]: val }));
  };

  const handleDelete = (id: number) => {
    setDeleted(prev => new Set([...prev, id]));
  };

  const handleSave = () => {
    // Commit deletes
    deleted.forEach(id => removeStorageItem(id));
    // Commit expiry updates for remaining items
    storageItems.forEach(item => {
      if (!deleted.has(item.id)) {
        const newDate = drafts[item.id];
        if (newDate && newDate !== item.expiryDate) {
          const days = calcDaysLeft(newDate);
          updateStorageItemExpiry(item.id, newDate, Math.max(0, days));
        }
      }
    });
    setSaved(true);
    setTimeout(() => onClose(), 700);
  };

  const urgentColor = (days: number) =>
    days <= 2 ? "text-red-400 bg-red-500/10 border-red-500/30"
    : days <= 5 ? "text-yellow-400 bg-yellow-400/10 border-yellow-400/30"
    : "text-emerald-400 bg-emerald-400/10 border-emerald-500/30";

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
            style={{ maxWidth: 430, left: "50%", transform: "translateX(-50%)" }}
          />

          {/* Sheet */}
          <motion.div
            initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }}
            transition={{ type: "spring", damping: 28, stiffness: 280 }}
            className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] z-50 bg-[#0d1f1a] rounded-t-3xl border-t border-white/10 shadow-2xl flex flex-col"
            style={{ maxHeight: "82vh" }}
          >
            {/* Handle bar */}
            <div className="flex justify-center pt-3 pb-1">
              <div className="w-10 h-1 rounded-full bg-white/20" />
            </div>

            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-white/8">
              <div className="flex items-center gap-2">
                <CalendarDays className="w-5 h-5 text-primary" />
                <span className="font-bold text-white text-base">Update Expiry Dates</span>
              </div>
              <button onClick={onClose} className="w-8 h-8 rounded-full bg-white/8 flex items-center justify-center text-white/60 hover:text-white active:scale-95">
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Tab toggle */}
            <div className="flex mx-4 mt-3 bg-black/30 rounded-xl p-1 gap-1">
              {(["fridge", "pantry"] as const).map(t => (
                <button
                  key={t}
                  onClick={() => setSheetTab(t)}
                  className={cn(
                    "flex-1 py-2 rounded-lg text-sm font-bold transition-all capitalize",
                    sheetTab === t ? "bg-primary text-black shadow" : "text-muted-foreground"
                  )}
                >
                  {t === "fridge" ? "🧊 Fridge" : "📦 Pantry"}
                </button>
              ))}
            </div>

            {/* Item list */}
            <div className="flex-1 overflow-y-auto hide-scrollbar px-4 py-3 space-y-2">
              {visible.length === 0 && (
                <p className="text-center py-10 text-white/30 text-sm">No items in {sheetTab}</p>
              )}

              {visible.map(item => {
                const draftDate = drafts[item.id] ?? item.expiryDate ?? "";
                const daysLeft = draftDate ? calcDaysLeft(draftDate) : item.daysLeft;
                const changed = draftDate !== item.expiryDate;

                return (
                  <div
                    key={item.id}
                    className={cn(
                      "flex items-center gap-3 px-3 py-2.5 rounded-xl border transition-all",
                      changed ? "border-primary/40 bg-primary/5" : "border-white/6 bg-white/[0.03]"
                    )}
                  >
                    {/* Emoji + Name */}
                    <span className="text-xl flex-shrink-0">{item.emoji}</span>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-white truncate">{item.name}</p>
                      <span className={cn(
                        "text-[10px] font-bold px-1.5 py-0.5 rounded-full border inline-block mt-0.5",
                        urgentColor(daysLeft)
                      )}>
                        {daysLeft >= 0 ? `${daysLeft}d left` : `${Math.abs(daysLeft)}d expired`}
                      </span>
                    </div>

                    {/* Date input */}
                    <input
                      type="date"
                      value={draftDate}
                      onChange={e => handleDateChange(item.id, e.target.value)}
                      className={cn(
                        "text-xs text-white bg-[#0a1a15] border rounded-lg px-2 py-1.5 focus:outline-none focus:border-primary/60 transition-colors cursor-pointer",
                        changed ? "border-primary/50" : "border-white/15"
                      )}
                      style={{ colorScheme: "dark" }}
                    />

                    {/* Delete */}
                    <button
                      onClick={() => handleDelete(item.id)}
                      className="w-8 h-8 rounded-lg bg-red-500/10 hover:bg-red-500/25 border border-red-500/20 flex items-center justify-center text-red-400 transition-colors flex-shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>

            {/* Save button */}
            <div className="px-4 pb-6 pt-3 border-t border-white/8">
              <button
                onClick={handleSave}
                className={cn(
                  "w-full py-4 rounded-2xl font-bold text-base flex items-center justify-center gap-2 transition-all active:scale-[0.98] shadow-lg",
                  saved
                    ? "bg-emerald-600 text-white"
                    : "bg-primary text-black"
                )}
              >
                {saved ? (
                  <><Check className="w-5 h-5" /> Saved!</>
                ) : (
                  <><Check className="w-5 h-5" /> Save Changes</>
                )}
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

// ── Main Page ─────────────────────────────────────────────────────────────────
export function StoragePage() {
  const [tab, setTab] = useState<"fridge" | "pantry">("fridge");
  const [listOpen, setListOpen] = useState(false);
  const [updateSheetOpen, setUpdateSheetOpen] = useState(false);
  const { storageItems, removeStorageItem } = useLocalStore();
  const { t } = useLanguage();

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
      <UpdateExpirySheet open={updateSheetOpen} onClose={() => setUpdateSheetOpen(false)} />

      <main className="flex-1 flex flex-col overflow-y-auto pb-24">

        {/* Header Controls */}
        <div className="px-4 pt-4 pb-2 space-y-3 bg-background z-10">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center text-primary">
                <Box className="w-4 h-4" />
              </div>
              <h2 className="text-lg font-bold">{t("storage_title")}</h2>
            </div>
            <button
              onClick={() => setUpdateSheetOpen(true)}
              className="text-[11px] font-semibold px-3 py-1.5 rounded-full border border-primary/40 bg-primary/10 text-primary flex items-center gap-1.5 hover:bg-primary/20 active:scale-95 transition-all"
            >
              <RefreshCw className="w-3 h-3" /> {t("storage_update_expiry")}
            </button>
          </div>

          {/* Tab Toggle */}
          <div className="flex p-1 bg-black/40 rounded-xl border border-white/5">
            <button
              onClick={() => setTab("fridge")}
              className={cn("flex-1 py-2 rounded-lg text-sm font-bold flex items-center justify-center gap-1.5 transition-all",
                tab === "fridge" ? "bg-primary text-primary-foreground shadow-lg" : "text-muted-foreground hover:text-white"
              )}
            >🧊 {t("storage_fridge")}</button>
            <button
              onClick={() => setTab("pantry")}
              className={cn("flex-1 py-2 rounded-lg text-sm font-bold flex items-center justify-center gap-1.5 transition-all",
                tab === "pantry" ? "bg-primary text-primary-foreground shadow-lg" : "text-muted-foreground hover:text-white"
              )}
            >📦 {t("storage_pantry")}</button>
          </div>

          {/* Stats */}
          <div className="flex gap-2">
            <div className="flex-1 bg-card rounded-xl p-2.5 border border-white/5 text-center">
              <div className="text-[10px] text-muted-foreground mb-0.5">{t("storage_items")}</div>
              <div className="text-lg font-bold text-primary">{items.length}</div>
            </div>
            <div className="flex-1 bg-card rounded-xl p-2.5 border border-red-500/20 text-center">
              <div className="text-[10px] text-muted-foreground mb-0.5">{t("storage_expiring_soon")}</div>
              <div className="text-lg font-bold text-red-500">{expiringSoonCount}</div>
            </div>
            <div className="flex-1 bg-card rounded-xl p-2.5 border border-white/5 text-center">
              <div className="text-[10px] text-muted-foreground mb-0.5">Value</div>
              <div className="text-lg font-bold text-primary">${totalValue.toFixed(0)}</div>
            </div>
          </div>
        </div>

        {/* Storage Visual */}
        <div className="mx-4 rounded-2xl overflow-hidden border-2 border-white/10 shadow-2xl relative"
          style={{ height: 300 }}>
          <img
            src={`${import.meta.env.BASE_URL}images/${tab}-bg.png`}
            alt={tab}
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div className={cn(
            "absolute inset-0",
            isFridge
              ? "bg-gradient-to-b from-[#0a2a35]/70 via-[#0d1f2a]/60 to-[#0a1a22]/80"
              : "bg-gradient-to-b from-[#1a100a]/70 via-[#221408]/60 to-[#1a0e05]/80"
          )} />
          <div className="absolute inset-0 flex flex-col justify-between py-3 px-3">
            {[
              { label: shelfLabel("top"),    data: topItems },
              { label: shelfLabel("middle"), data: middleItems },
              { label: shelfLabel("bottom"), data: bottomItems },
            ].map(({ label, data }) => (
              <div key={label} className="flex-1 flex flex-col justify-end pb-1">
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
          <button
            onClick={() => setListOpen(v => !v)}
            className="w-full flex items-center justify-between px-4 py-3 hover:bg-white/5 transition-colors"
          >
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold text-white">📋 Valid Items</span>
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
    </MobileContainer>
  );
}
