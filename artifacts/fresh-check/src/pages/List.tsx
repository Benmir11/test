import { useState } from "react";
import { Header } from "@/components/layout/Header";
import { MobileContainer } from "@/components/layout/MobileContainer";
import { BottomNav } from "@/components/layout/BottomNav";
import { Sidebar } from "@/components/layout/Sidebar";
import { useLocalStore } from "@/hooks/use-local-store";
import { ChevronDown, ChevronUp, Expand, Lightbulb, Plus, Trash2, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";

const GRID_COLS = 4;
const GRID_ROWS = 5;
const COMPACT_MAX = GRID_COLS * GRID_ROWS; // 20

export function ListPage() {
  const {
    groceryItems,
    toggleGroceryItem,
    clearCheckedGrocery,
    markAllGrocery,
    addGroceryItem,
  } = useLocalStore();

  const [expanded, setExpanded] = useState(false);
  const [showComparison, setShowComparison] = useState(false);
  const [newItemName, setNewItemName] = useState("");

  const totalEstimated = groceryItems.reduce((acc, i) => acc + (i.estimatedPrice || 0), 0);
  const checkedCount = groceryItems.filter(i => i.checked).length;
  const compactItems = groceryItems.slice(0, COMPACT_MAX);
  const moreCount = groceryItems.length - COMPACT_MAX;

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItemName.trim()) return;
    addGroceryItem({ name: newItemName.trim(), checked: false, estimatedPrice: Math.floor(Math.random() * 15) + 3, emoji: "🛒" });
    setNewItemName("");
  };

  const handleShare = () => {
    const lines = groceryItems.map(i => `${i.checked ? "✅" : "◦"} ${i.emoji || ""} ${i.name}`).join("\n");
    const text = `🛒 *Grocery List*\n\n${lines}\n\n💰 Estimated: $${totalEstimated.toFixed(2)}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank");
  };

  // ── Compact Grid Cell ───────────────────────────────────────────────────────
  const GridCell = ({ item }: { item: typeof groceryItems[0] }) => (
    <div
      onClick={() => toggleGroceryItem(item.id)}
      className={cn(
        "relative flex flex-col items-center justify-center gap-0.5 p-1.5 rounded-xl cursor-pointer select-none transition-all active:scale-95 overflow-hidden border",
        item.checked
          ? "border-primary/40 bg-primary/10"
          : "border-[#e0d9c4] bg-white hover:bg-[#fffbf0]"
      )}
      style={{ aspectRatio: "1" }}
    >
      {item.checked && (
        <div className="absolute inset-0 bg-primary/10 flex items-center justify-center rounded-xl pointer-events-none">
          <svg className="w-4 h-4 text-primary" fill="none" viewBox="0 0 12 12" stroke="currentColor" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M2 6l3 3 5-5" />
          </svg>
        </div>
      )}
      <span
        className={cn(
          "font-medium leading-tight text-center line-clamp-3 w-full px-0.5",
          item.checked ? "line-through text-[#b0a888]" : "text-[#2a3a2a]"
        )}
        style={{ fontFamily: "'Caveat', cursive", fontSize: "13px" }}
      >
        {item.name}
      </span>
    </div>
  );

  // ── Expanded list row ───────────────────────────────────────────────────────
  const ListRow = ({ item }: { item: typeof groceryItems[0] }) => (
    <div
      onClick={() => toggleGroceryItem(item.id)}
      className="flex items-center gap-2 px-4 py-2 cursor-pointer select-none active:bg-yellow-50 transition-colors border-b border-[#ede5cc]/60 last:border-0"
    >
      <div className={cn(
        "w-5 h-5 rounded border-2 flex items-center justify-center flex-shrink-0 transition-all",
        item.checked ? "bg-primary border-primary" : "border-[#b0a888] bg-white"
      )}>
        {item.checked && (
          <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 12 12" stroke="currentColor" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M2 6l3 3 5-5" />
          </svg>
        )}
      </div>
      <span className="text-base leading-none flex-shrink-0">{item.emoji || "🛒"}</span>
      <span
        className={cn("flex-1 transition-all", item.checked ? "line-through text-[#b0a888]" : "text-[#2a3a2a]")}
        style={{ fontFamily: "'Caveat', cursive", fontSize: "17px" }}
      >
        {item.name}
      </span>
      {item.estimatedPrice != null && (
        <span className="text-[12px] text-[#8a7a55] flex-shrink-0" style={{ fontFamily: "'Caveat', cursive" }}>
          ${item.estimatedPrice}
        </span>
      )}
    </div>
  );

  // ── Action buttons ──────────────────────────────────────────────────────────
  const ActionButtons = () => (
    <div className="flex gap-2 px-3 py-2.5 border-t border-[#e0d9c4] bg-[#fdf8ec]">
      <button
        onClick={clearCheckedGrocery}
        disabled={checkedCount === 0}
        className={cn(
          "flex-1 py-2 rounded-xl flex items-center justify-center gap-1 font-semibold shadow-sm active:scale-95 transition-all",
          checkedCount > 0
            ? "bg-[#f0e8d4] border border-[#d4c8a0] text-[#6b5e3a] hover:bg-[#e8dec8]"
            : "bg-[#f7f3ea] border border-[#e8dfc0] text-[#c0b898] cursor-not-allowed opacity-60"
        )}
        style={{ fontFamily: "'Caveat', cursive", fontSize: "14px" }}
      >
        <Trash2 className="w-3.5 h-3.5" />
        Clear Done {checkedCount > 0 && `(${checkedCount})`}
      </button>
      <button
        onClick={markAllGrocery}
        disabled={groceryItems.length === 0}
        className={cn(
          "flex-1 py-2 rounded-xl flex items-center justify-center gap-1 font-semibold shadow-sm active:scale-95 transition-all border",
          groceryItems.length > 0
            ? "bg-primary text-white border-primary/80 hover:bg-primary/90"
            : "bg-primary/30 text-white/50 border-primary/30 cursor-not-allowed opacity-60"
        )}
        style={{ fontFamily: "'Caveat', cursive", fontSize: "14px" }}
      >
        ✓ Mark All
      </button>
    </div>
  );

  return (
    <MobileContainer>
      <Header />
      <Sidebar />

      {/* ── Full-screen expanded overlay ── */}
      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 40 }}
            transition={{ type: "spring", damping: 28, stiffness: 320 }}
            className="fixed inset-0 z-50 flex flex-col bg-[#fffdf5]"
            style={{ maxWidth: 430, left: "50%", transform: "translateX(-50%)" }}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-4 pt-safe pt-4 pb-3 border-b border-[#e0d9c4] bg-[#fffdf5]">
              <div className="flex items-center gap-2">
                <span className="text-xl">✏️</span>
                <span style={{ fontFamily: "'Caveat', cursive", fontSize: "20px" }} className="font-bold text-[#2a3a2a]">
                  Grocery List
                </span>
                <span className="text-[11px] bg-primary/15 text-primary px-2 py-0.5 rounded-full font-semibold">
                  {groceryItems.length}
                </span>
              </div>
              <button
                onClick={() => setExpanded(false)}
                className="w-8 h-8 rounded-full bg-[#f0e8d4] border border-[#d4c8a0] flex items-center justify-center active:scale-95"
              >
                <X className="w-4 h-4 text-[#6b5e3a]" />
              </button>
            </div>

            {/* Add item */}
            <form onSubmit={handleAdd} className="flex items-center gap-2 px-4 py-2.5 border-b border-[#e0d9c4] bg-[#fffdf5]">
              <input
                type="text"
                value={newItemName}
                onChange={e => setNewItemName(e.target.value)}
                placeholder="Add an item..."
                className="flex-1 bg-transparent text-[#2a3a2a] placeholder:text-[#b0a888] focus:outline-none"
                style={{ fontFamily: "'Caveat', cursive", fontSize: "17px" }}
              />
              <button type="submit" className="w-7 h-7 rounded-full bg-primary text-white flex items-center justify-center shadow">
                <Plus className="w-4 h-4" />
              </button>
            </form>

            {/* Scrollable list — up to 100 */}
            <div className="flex-1 overflow-y-auto hide-scrollbar">
              {groceryItems.length === 0 && (
                <p className="text-center py-10 text-[#c0b898]" style={{ fontFamily: "'Caveat', cursive", fontSize: "17px" }}>
                  List is empty, add some items 🛒
                </p>
              )}
              {groceryItems.slice(0, 100).map(item => (
                <ListRow key={item.id} item={item} />
              ))}
            </div>

            {/* Action buttons */}
            <ActionButtons />
          </motion.div>
        )}
      </AnimatePresence>

      <main className="flex-1 overflow-y-auto pb-28 px-3 hide-scrollbar">

        {/* ── Paper card ── */}
        <div className="mt-3 relative">
          <div className="absolute -bottom-1.5 left-3 right-3 h-full bg-[#f5edd6] rounded-2xl shadow-sm" />
          <div className="absolute -bottom-0.5 left-1.5 right-1.5 h-full bg-[#f8f3e6] rounded-2xl shadow-sm" />

          <div className="relative bg-[#fffdf5] rounded-2xl shadow-xl overflow-hidden border border-[#e8dfc0]">

            {/* Paper header */}
            <div className="flex items-center justify-between px-3 pt-3 pb-2 border-b border-[#e0d9c4]">
              <div className="flex items-center gap-2">
                <span className="text-lg">✏️</span>
                <span style={{ fontFamily: "'Caveat', cursive", fontSize: "18px" }} className="font-bold text-[#2a3a2a]">
                  Grocery List
                </span>
                {groceryItems.length > 0 && (
                  <span className="text-[10px] bg-primary/15 text-primary px-1.5 py-0.5 rounded-full font-semibold">
                    {groceryItems.length}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => setExpanded(true)}
                  className="w-7 h-7 rounded-full bg-[#f0e8d4] border border-[#d4c8a0] flex items-center justify-center active:scale-95"
                  title="Expand list"
                >
                  <Expand className="w-3.5 h-3.5 text-[#6b5e3a]" />
                </button>
                <button className="w-7 h-7 rounded-full bg-yellow-100 border border-yellow-300 flex items-center justify-center text-yellow-500">
                  <Lightbulb className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Add item */}
            <form onSubmit={handleAdd} className="flex items-center gap-2 px-3 py-1.5 border-b border-[#e0d9c4]">
              <input
                type="text"
                value={newItemName}
                onChange={e => setNewItemName(e.target.value)}
                placeholder="Add an item..."
                className="flex-1 bg-transparent text-[#2a3a2a] placeholder:text-[#b0a888] focus:outline-none"
                style={{ fontFamily: "'Caveat', cursive", fontSize: "15px" }}
              />
              <button type="submit" className="w-6 h-6 rounded-full bg-primary text-white flex items-center justify-center flex-shrink-0 shadow">
                <Plus className="w-3.5 h-3.5" />
              </button>
            </form>

            {/* Chip / tag flow — many per row */}
            <div className="px-2.5 py-2">
              {groceryItems.length === 0 ? (
                <p className="text-center py-6 text-[#c0b898]" style={{ fontFamily: "'Caveat', cursive", fontSize: "15px" }}>
                  List is empty, add some items 🛒
                </p>
              ) : (
                <div className="flex flex-wrap gap-1.5">
                  {compactItems.map(item => (
                    <button
                      key={item.id}
                      onClick={() => toggleGroceryItem(item.id)}
                      className={cn(
                        "px-2.5 py-1 rounded-full border text-[11px] font-medium leading-tight transition-all active:scale-95 select-none",
                        item.checked
                          ? "bg-primary/15 border-primary/40 text-[#8a9a8a] line-through"
                          : "bg-white border-[#d8d0b8] text-[#2a3a2a] hover:bg-[#fffbf0]"
                      )}
                      style={{ fontFamily: "'Caveat', cursive" }}
                    >
                      {item.name}
                    </button>
                  ))}

                  {moreCount > 0 && (
                    <button
                      onClick={() => setExpanded(true)}
                      className="px-2.5 py-1 rounded-full border border-dashed border-primary/50 bg-primary/5 text-[11px] font-bold text-primary transition-all active:scale-95"
                      style={{ fontFamily: "'Caveat', cursive" }}
                    >
                      +{moreCount} more
                    </button>
                  )}
                </div>
              )}

              {groceryItems.length > 0 && (
                <button
                  onClick={() => setExpanded(true)}
                  className="w-full mt-2 py-0.5 text-[10px] text-primary/50 flex items-center justify-center gap-1 hover:text-primary transition-colors"
                >
                  <Expand className="w-3 h-3" /> Tap to expand full list
                </button>
              )}
            </div>

            {/* Action buttons */}
            <ActionButtons />
          </div>
        </div>

        {/* Estimated Total */}
        <div className="mt-4 bg-gradient-to-r from-[#163c33] to-card rounded-2xl p-4 border border-primary/20 shadow-lg">
          <div className="flex items-end justify-between">
            <div>
              <p className="text-xs text-primary font-medium mb-0.5">Estimated</p>
              <span className="text-3xl font-bold text-white">${totalEstimated.toFixed(2)}</span>
              <p className="text-[11px] text-muted-foreground mt-0.5">{checkedCount} of {groceryItems.length} checked</p>
            </div>
            <button
              onClick={() => setShowComparison(v => !v)}
              className="text-xs text-primary/70 flex items-center gap-1 underline underline-offset-2"
            >
              {showComparison ? "Hide" : "Price compare"}
              {showComparison ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
            </button>
          </div>

          <AnimatePresence>
            {showComparison && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="overflow-hidden"
              >
                <div className="mt-3 space-y-2 border-t border-white/10 pt-3">
                  {[
                    { name: "Rami Levy", initials: "RL", color: "bg-red-500/20 text-red-400", mult: 0.9, save: true },
                    { name: "Shufersal", initials: "SH", color: "bg-blue-500/20 text-blue-400", mult: 1.05, save: false },
                    { name: "Victory", initials: "VI", color: "bg-orange-500/20 text-orange-400", mult: 0.97, save: true },
                  ].map(store => (
                    <div key={store.name} className={cn("flex items-center justify-between p-2.5 rounded-xl", store.save ? "bg-primary/10 border border-primary/20" : "bg-black/30")}>
                      <div className="flex items-center gap-2">
                        <div className={cn("w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-bold", store.color)}>{store.initials}</div>
                        <span className={cn("font-medium text-sm", !store.save && "text-muted-foreground")}>{store.name}</span>
                        {store.save && <span className="text-[9px] bg-primary/20 text-primary px-1.5 py-0.5 rounded-full">🏆 Best</span>}
                      </div>
                      <div className="text-right">
                        <div className={cn("font-bold text-sm", store.save ? "text-primary" : "text-muted-foreground")}>${(totalEstimated * store.mult).toFixed(2)}</div>
                        {store.save && <div className="text-[9px] text-primary">Save ${(totalEstimated * (1 - store.mult)).toFixed(2)}</div>}
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* WhatsApp Share */}
        <button
          onClick={handleShare}
          className="w-full mt-4 py-4 rounded-2xl font-bold text-white flex items-center justify-center gap-2 shadow-lg active:scale-95 transition-transform"
          style={{ background: "linear-gradient(135deg, #25D366, #128C7E)" }}
        >
          <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current">
            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
          </svg>
          Share with partner
        </button>

      </main>
      <BottomNav />
    </MobileContainer>
  );
}
