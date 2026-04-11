import { useState } from "react";
import { Header } from "@/components/layout/Header";
import { MobileContainer } from "@/components/layout/MobileContainer";
import { Sidebar } from "@/components/layout/Sidebar";
import { useLocalStore } from "@/hooks/use-local-store";
import { ChevronDown, ChevronUp, Lightbulb, Plus, Sparkles, Trash2, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import { useLanguage } from "@/contexts/LanguageContext";

const COLS = 3;
const COMPACT_MAX = COLS * 10; // 30 items visible without expanding

// Medium-frequency items people tend to forget
const SUGGESTIONS = [
  { id: 1,  emoji: "🧻", name: "Toilet Paper",       price: 7.50 },
  { id: 2,  emoji: "🧴", name: "Shampoo",            price: 6.90 },
  { id: 3,  emoji: "☕", name: "Coffee",             price: 9.99 },
  { id: 4,  emoji: "🫧", name: "Dish Soap",          price: 3.20 },
  { id: 5,  emoji: "🍊", name: "Orange Juice",       price: 4.50 },
  { id: 6,  emoji: "🧄", name: "Garlic",             price: 1.20 },
  { id: 7,  emoji: "🧺", name: "Laundry Detergent",  price: 11.99 },
  { id: 8,  emoji: "🥛", name: "Yogurt",             price: 3.80 },
  { id: 9,  emoji: "🧅", name: "Onion",              price: 1.50 },
  { id: 10, emoji: "🌿", name: "Parsley",            price: 1.00 },
  { id: 11, emoji: "🥫", name: "Tomato Paste",       price: 2.20 },
  { id: 12, emoji: "🍋", name: "Lemon",              price: 0.90 },
  { id: 13, emoji: "🧂", name: "Salt",               price: 1.10 },
  { id: 14, emoji: "🫙", name: "Olive Oil",          price: 8.50 },
  { id: 15, emoji: "🍫", name: "Dark Chocolate",     price: 3.50 },
];

export function ListPage() {
  const { groceryItems, toggleGroceryItem, clearCheckedGrocery, markAllGrocery, addGroceryItem } = useLocalStore();
  const { t } = useLanguage();
  const [expanded, setExpanded] = useState(false);
  const [showComparison, setShowComparison] = useState(false);
  const [showAddInput, setShowAddInput] = useState(false);
  const [newItemName, setNewItemName] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [addedIds, setAddedIds] = useState<Set<number>>(new Set());

  const totalEstimated = groceryItems.reduce((acc, i) => acc + (i.estimatedPrice || 0), 0);
  const checkedCount = groceryItems.filter(i => i.checked).length;
  const compactItems = groceryItems.slice(0, COMPACT_MAX);
  const moreCount = groceryItems.length - COMPACT_MAX;

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItemName.trim()) return;
    addGroceryItem({ name: newItemName.trim(), checked: false, estimatedPrice: Math.floor(Math.random() * 15) + 3, emoji: "🛒" });
    setNewItemName("");
    setShowAddInput(false);
  };

  const handleShare = () => {
    const lines = groceryItems.map(i => `${i.checked ? "✅" : "◦"} ${i.name}`).join("\n");
    const text = `🛒 *Grocery List*\n\n${lines}\n\n💰 Estimated: $${totalEstimated.toFixed(2)}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank");
  };

  // Build rows of COLS items each
  const rows: (typeof groceryItems[0] | null)[][] = [];
  for (let i = 0; i < compactItems.length; i += COLS) {
    const row = compactItems.slice(i, i + COLS);
    while (row.length < COLS) row.push(null); // pad last row
    rows.push(row);
  }

  return (
    <MobileContainer>
      <Header />
      <Sidebar />

      {/* ── Full-screen expanded overlay ── */}
      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 30 }}
            transition={{ type: "spring", damping: 26, stiffness: 300 }}
            className="fixed inset-0 z-50 flex flex-col bg-[#111a17]"
            style={{ maxWidth: 430, left: "50%", transform: "translateX(-50%)" }}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-4 pt-4 pb-3 border-b border-white/10">
              <div className="flex items-center gap-2">
                <span className="text-lg">✏️</span>
                <span style={{ fontFamily: "'Caveat', cursive", fontSize: "20px" }} className="font-bold text-white">
                  {t("list_title")}
                </span>
                <span className="text-[10px] bg-primary/20 text-primary px-1.5 py-0.5 rounded-full font-semibold">
                  {groceryItems.length}
                </span>
              </div>
              <button onClick={() => setExpanded(false)} className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center active:scale-95">
                <X className="w-4 h-4 text-white" />
              </button>
            </div>

            {/* Add item */}
            <form onSubmit={handleAdd} className="flex items-center gap-2 px-4 py-2.5 border-b border-white/10">
              <input
                type="text" value={newItemName} onChange={e => setNewItemName(e.target.value)}
                placeholder={t("list_add_placeholder")}
                className="flex-1 bg-transparent text-white placeholder:text-white/30 focus:outline-none"
                style={{ fontFamily: "'Caveat', cursive", fontSize: "17px" }}
              />
              <button type="submit" className="w-7 h-7 rounded-full bg-primary text-white flex items-center justify-center shadow">
                <Plus className="w-4 h-4" />
              </button>
            </form>

            {/* Full list — up to 100, 3-col grid */}
            <div className="flex-1 overflow-y-auto hide-scrollbar relative">
              {/* Red margin line */}
              <div className="absolute top-0 bottom-0 left-[42px] w-[1.5px] bg-red-500/40 pointer-events-none z-10" />
              {/* Ruled lines */}
              <div className="absolute inset-0 pointer-events-none" style={{
                backgroundImage: "repeating-linear-gradient(to bottom, transparent, transparent 41px, rgba(255,255,255,0.05) 41px, rgba(255,255,255,0.05) 42px)",
                backgroundPosition: "0 0",
              }} />

              {groceryItems.length === 0 && (
                <p className="text-center py-10 text-white/30" style={{ fontFamily: "'Caveat', cursive", fontSize: "17px" }}>
                  List is empty, add some items 🛒
                </p>
              )}

              {/* 3-column rows */}
              {(() => {
                const allRows: (typeof groceryItems[0] | null)[][] = [];
                const all = groceryItems.slice(0, 100);
                for (let i = 0; i < all.length; i += COLS) {
                  const row = all.slice(i, i + COLS);
                  while (row.length < COLS) row.push(null);
                  allRows.push(row);
                }
                return allRows.map((row, ri) => (
                  <div key={ri} className="grid border-b border-white/[0.07]" style={{ gridTemplateColumns: `repeat(${COLS}, 1fr)` }}>
                    {row.map((item, ci) => (
                      <div
                        key={ci}
                        onClick={() => item && toggleGroceryItem(item.id)}
                        className={cn(
                          "flex items-center gap-1.5 px-2 py-2.5 cursor-pointer select-none transition-colors",
                          ci < COLS - 1 && "border-r border-dashed border-white/10",
                          item ? "hover:bg-white/5 active:bg-white/10" : "pointer-events-none"
                        )}
                      >
                        {item ? (
                          <>
                            <div className={cn(
                              "w-4 h-4 rounded border flex items-center justify-center flex-shrink-0 transition-all",
                              item.checked ? "bg-primary border-primary" : "border-white/30 bg-transparent"
                            )}>
                              {item.checked && (
                                <svg className="w-2.5 h-2.5 text-white" fill="none" viewBox="0 0 12 12" stroke="currentColor" strokeWidth={2.5}>
                                  <path strokeLinecap="round" strokeLinejoin="round" d="M2 6l3 3 5-5" />
                                </svg>
                              )}
                            </div>
                            <span
                              className={cn("text-[12px] leading-tight truncate transition-all", item.checked ? "line-through text-white/30" : "text-white/90")}
                              style={{ fontFamily: "'Caveat', cursive", fontSize: "14px" }}
                            >
                              {item.name}
                            </span>
                          </>
                        ) : null}
                      </div>
                    ))}
                  </div>
                ));
              })()}
            </div>

            {/* Buttons */}
            <div className="flex gap-3 px-4 py-3 border-t border-white/10 bg-[#0e1a16]">
              <button
                onClick={clearCheckedGrocery}
                disabled={checkedCount === 0}
                className={cn(
                  "flex-1 py-3 rounded-xl flex items-center justify-center gap-1.5 font-semibold text-sm transition-all active:scale-95",
                  checkedCount > 0 ? "bg-white/10 text-white hover:bg-white/15" : "bg-white/5 text-white/30 cursor-not-allowed"
                )}
                style={{ fontFamily: "'Caveat', cursive", fontSize: "16px" }}
              >
                <Trash2 className="w-4 h-4" /> {t("list_clear_checked")}
              </button>
              <button
                onClick={markAllGrocery}
                disabled={groceryItems.length === 0}
                className={cn(
                  "flex-1 py-3 rounded-xl flex items-center justify-center gap-1.5 font-semibold text-sm transition-all active:scale-95",
                  groceryItems.length > 0 ? "bg-white/10 text-white hover:bg-white/15" : "bg-white/5 text-white/30 cursor-not-allowed"
                )}
                style={{ fontFamily: "'Caveat', cursive", fontSize: "16px" }}
              >
                ✓ {t("list_mark_all")}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <main className="flex-1 overflow-y-auto pb-28 px-3 hide-scrollbar">

        {/* ── Notebook card ── */}
        <div className="mt-3">
          <div className="relative bg-[#fdf9ef] rounded-2xl border border-amber-200/60 shadow-xl overflow-hidden">

            {/* Red left margin background strip */}
            <div className="absolute top-0 bottom-0 left-0 w-9 bg-red-100/80 pointer-events-none z-10" />
            {/* Margin divider line */}
            <div className="absolute top-0 bottom-0 left-9 w-[2px] bg-red-400/70 pointer-events-none z-10" />

            {/* Horizontal ruled lines — blue notebook style */}
            <div className="absolute inset-0 pointer-events-none" style={{
              backgroundImage: "repeating-linear-gradient(to bottom, transparent, transparent 26px, rgba(100,149,237,0.30) 26px, rgba(100,149,237,0.30) 27px)",
              backgroundPosition: "0 48px",
            }} />

            {/* Header row: [✏️] [title centered] [💡] */}
            <div className="flex items-center gap-2 px-3 pt-3 pb-2.5 border-b border-blue-200/60 relative z-20">
              <button
                onClick={() => { setShowAddInput(v => !v); setNewItemName(""); }}
                className={cn(
                  "w-9 h-9 rounded-xl bg-black/5 border border-black/10 flex items-center justify-center text-lg flex-shrink-0 transition-all active:scale-90 hover:bg-black/10 shadow-sm",
                  showAddInput && "bg-red-100 border-red-300 rotate-[-8deg]"
                )}
                title="Add item"
              >
                ✏️
              </button>
              <span
                className="flex-1 text-center font-bold text-red-600 uppercase tracking-wide"
                style={{ fontFamily: "'Caveat', cursive", fontSize: "22px" }}
              >
                {t("list_title")}
              </span>
              <button className="w-9 h-9 rounded-xl bg-yellow-400/20 border border-yellow-400/45 flex items-center justify-center text-yellow-600 flex-shrink-0 active:scale-90 transition-all hover:bg-yellow-400/30 shadow-sm">
                <Lightbulb className="w-5 h-5" />
              </button>
            </div>

            {/* Add item row — only visible when pencil is tapped */}
            <AnimatePresence>
              {showAddInput && (
                <motion.form
                  onSubmit={handleAdd}
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.18 }}
                  className="overflow-hidden border-b border-blue-200/60 relative z-20"
                >
                  <div className="flex items-center gap-2 px-3 py-2 pl-11">
                    <input
                      autoFocus
                      type="text" value={newItemName} onChange={e => setNewItemName(e.target.value)}
                      placeholder={t("list_add_placeholder")}
                      className="flex-1 bg-transparent text-gray-800 placeholder:text-gray-400 focus:outline-none"
                      style={{ fontFamily: "'Caveat', cursive", fontSize: "14px" }}
                    />
                    <button type="submit" className="w-6 h-6 rounded-full bg-primary text-white flex items-center justify-center flex-shrink-0 shadow">
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </motion.form>
              )}
            </AnimatePresence>

            {/* 3-column item rows — 10 rows = 30 items */}
            <div className="relative z-10" style={{ minHeight: 320 }}>
              {groceryItems.length === 0 && (
                <p className="text-center py-10 text-gray-400 pl-9" style={{ fontFamily: "'Caveat', cursive", fontSize: "14px" }}>
                  List is empty 🛒
                </p>
              )}

              {rows.map((row, ri) => (
                <div key={ri} className="grid border-b border-blue-200/50" style={{ gridTemplateColumns: `repeat(${COLS}, 1fr)` }}>
                  {row.map((item, ci) => (
                    <div
                      key={ci}
                      onClick={() => item && toggleGroceryItem(item.id)}
                      className={cn(
                        "flex items-center gap-1 py-[4px] transition-colors select-none",
                        ci === 0 ? "pl-10 pr-1" : "px-1.5",
                        ci < COLS - 1 && "border-r border-dashed border-blue-200/60",
                        item ? "cursor-pointer hover:bg-black/5 active:bg-black/8" : "pointer-events-none"
                      )}
                    >
                      {item && (
                        <>
                          <div className={cn(
                            "w-[10px] h-[10px] rounded-[2px] border flex items-center justify-center flex-shrink-0 transition-all",
                            item.checked ? "bg-primary border-primary" : "border-gray-400 bg-transparent"
                          )}>
                            {item.checked && (
                              <svg className="w-2 h-2 text-white" fill="none" viewBox="0 0 12 12" stroke="currentColor" strokeWidth={3}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M2 6l3 3 5-5" />
                              </svg>
                            )}
                          </div>
                          <span
                            className={cn("leading-tight truncate transition-all", item.checked ? "line-through text-gray-400" : "text-gray-800")}
                            style={{ fontFamily: "'Caveat', cursive", fontSize: "9px" }}
                          >
                            {item.name}
                          </span>
                        </>
                      )}
                    </div>
                  ))}
                </div>
              ))}

              {/* Card footer row 1: TOTAL ITEMS left */}
              <div className="absolute bottom-8 left-0 right-0 px-3 pl-10 border-t border-blue-200/40 pt-1.5">
                <span className="text-[9px] font-bold text-gray-500 tracking-widest uppercase">
                  TOTAL ITEMS: {groceryItems.length}
                </span>
              </div>
              {/* Card footer row 2: Tap to expand — absolute bottom center */}
              {groceryItems.length > 0 && (
                <button
                  onClick={() => setExpanded(true)}
                  className="absolute bottom-0 left-0 right-0 py-1.5 flex items-center justify-center gap-1.5 text-[9px] text-gray-400 hover:text-red-500 transition-colors border-t border-blue-100/60"
                >
                  <ChevronDown className="w-2.5 h-2.5" />
                  {moreCount > 0 ? `+${moreCount} more — tap to expand` : "Tap to expand full list"}
                  <ChevronDown className="w-2.5 h-2.5" />
                </button>
              )}
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex gap-2 mt-2">
            <button
              onClick={clearCheckedGrocery}
              disabled={checkedCount === 0}
              className={cn(
                "flex-1 py-2 rounded-xl font-semibold flex items-center justify-center gap-1 transition-all active:scale-95 border",
                checkedCount > 0
                  ? "bg-[#1a2a24] border-white/10 text-white/80 hover:bg-white/10"
                  : "bg-[#131e1a] border-white/5 text-white/25 cursor-not-allowed"
              )}
              style={{ fontFamily: "'Caveat', cursive", fontSize: "15px" }}
            >
              <Trash2 className="w-3.5 h-3.5" /> {t("list_clear_checked")}
            </button>
            <button
              onClick={markAllGrocery}
              disabled={groceryItems.length === 0}
              className={cn(
                "flex-1 py-2 rounded-xl font-semibold flex items-center justify-center gap-1 transition-all active:scale-95 border",
                groceryItems.length > 0
                  ? "bg-[#1a2a24] border-white/10 text-white/80 hover:bg-white/10"
                  : "bg-[#131e1a] border-white/5 text-white/25 cursor-not-allowed"
              )}
              style={{ fontFamily: "'Caveat', cursive", fontSize: "15px" }}
            >
              ✓ {t("list_mark_all")}
            </button>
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
              Price compare <ChevronDown className={cn("w-3 h-3 transition-transform", showComparison && "rotate-180")} />
            </button>
          </div>

          <AnimatePresence>
            {showComparison && (
              <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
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

        {/* ── Product Suggestions ── */}
        <div className="mt-4 mb-2">
          {/* Collapsed banner */}
          <button
            onClick={() => setShowSuggestions(v => !v)}
            className={cn(
              "w-full flex items-center justify-between px-4 py-3.5 rounded-2xl border transition-all active:scale-[0.98]",
              showSuggestions
                ? "bg-[#142b22] border-primary/30 rounded-b-none"
                : "bg-[#111e18] border-white/10 hover:border-primary/25"
            )}
          >
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-primary/15 border border-primary/25 flex items-center justify-center">
                <Sparkles className="w-4 h-4 text-primary" />
              </div>
              <div className="text-left">
                <p className="text-sm font-bold text-white leading-tight">Product Suggestions</p>
                <p className="text-[10px] text-white/40 mt-0.5">Items you might have forgotten</p>
              </div>
            </div>
            {showSuggestions
              ? <ChevronUp className="w-4 h-4 text-primary flex-shrink-0" />
              : <ChevronDown className="w-4 h-4 text-white/30 flex-shrink-0" />
            }
          </button>

          {/* Expanded list */}
          <AnimatePresence>
            {showSuggestions && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.22, ease: "easeInOut" }}
                className="overflow-hidden bg-[#0e1d17] border border-t-0 border-primary/20 rounded-b-2xl"
              >
                <div className="divide-y divide-white/[0.05]">
                  {SUGGESTIONS.map(s => {
                    const alreadyAdded = addedIds.has(s.id);
                    return (
                      <div key={s.id} className="flex items-center gap-3 px-4 py-2.5">
                        <span className="text-xl flex-shrink-0">{s.emoji}</span>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-white truncate">{s.name}</p>
                          <p className="text-[10px] text-white/35">~${s.price.toFixed(2)}</p>
                        </div>
                        <button
                          onClick={() => {
                            if (alreadyAdded) return;
                            addGroceryItem({ name: s.name, checked: false, estimatedPrice: s.price, emoji: s.emoji });
                            setAddedIds(prev => new Set([...prev, s.id]));
                          }}
                          className={cn(
                            "flex-shrink-0 flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold transition-all active:scale-95 border",
                            alreadyAdded
                              ? "bg-primary/15 border-primary/30 text-primary cursor-default"
                              : "bg-white/8 border-white/12 text-white/70 hover:bg-primary/15 hover:border-primary/30 hover:text-primary"
                          )}
                        >
                          {alreadyAdded ? (
                            <><span className="text-[10px]">✓</span> Added</>
                          ) : (
                            <><Plus className="w-3 h-3" /> Add</>
                          )}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

      </main>
    </MobileContainer>
  );
}
