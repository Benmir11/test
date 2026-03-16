import { useState } from "react";
import { Header } from "@/components/layout/Header";
import { MobileContainer } from "@/components/layout/MobileContainer";
import { BottomNav } from "@/components/layout/BottomNav";
import { Sidebar } from "@/components/layout/Sidebar";
import { useLocalStore } from "@/hooks/use-local-store";
import { Lightbulb, ChevronDown, Plus, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";

export function ListPage() {
  const { groceryItems, toggleGroceryItem, clearCheckedGrocery, markAllGrocery, addGroceryItem } = useLocalStore();
  const [showComparison, setShowComparison] = useState(false);
  const [newItemName, setNewItemName] = useState("");

  const totalEstimated = groceryItems.reduce((acc, item) => acc + (item.estimatedPrice || 0), 0);
  const checkedCount = groceryItems.filter(i => i.checked).length;

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItemName.trim()) return;
    addGroceryItem({ name: newItemName, checked: false, estimatedPrice: Math.floor(Math.random() * 20) + 5, emoji: "🛒" });
    setNewItemName("");
  };

  const handleShare = () => {
    const itemLines = groceryItems
      .map(i => `${i.checked ? "✅" : "◦"} ${i.emoji || ""} ${i.name}`)
      .join("\n");
    const text = `🛒 *Grocery List*\n\n${itemLines}\n\n💰 Estimated: $${totalEstimated.toFixed(2)}`;
    const url = `https://wa.me/?text=${encodeURIComponent(text)}`;
    window.open(url, "_blank");
  };

  return (
    <MobileContainer>
      <Header />
      <Sidebar />

      <main className="flex-1 overflow-y-auto pb-28 px-3 hide-scrollbar">

        {/* Notebook / Paper Card */}
        <div className="mt-3 relative">

          {/* Paper layers behind for depth effect */}
          <div className="absolute -bottom-1.5 left-3 right-3 h-full bg-[#f5edd6] rounded-2xl shadow-sm" />
          <div className="absolute -bottom-0.5 left-1.5 right-1.5 h-full bg-[#f8f3e6] rounded-2xl shadow-sm" />

          {/* Main paper */}
          <div className="relative bg-[#fffdf5] rounded-2xl shadow-xl overflow-hidden border border-[#e8dfc0]">

            {/* Red margin line */}
            <div className="absolute top-0 bottom-0 left-14 w-[1.5px] bg-red-300/60 z-10" />

            {/* Horizontal ruled lines */}
            <div className="absolute inset-0 pointer-events-none z-0"
              style={{
                backgroundImage: "repeating-linear-gradient(to bottom, transparent, transparent 47px, #d4cbb0 47px, #d4cbb0 48px)",
                backgroundPosition: "0 64px",
              }}
            />

            {/* Header row */}
            <div className="flex items-center justify-between px-4 pt-4 pb-3 border-b border-[#e0d9c4] relative z-10">
              <div className="flex items-center gap-2 pl-8">
                <span className="text-2xl">✏️</span>
                <span className="text-[#2a3a2a] text-xl font-bold" style={{ fontFamily: "'Caveat', cursive" }}>
                  Grocery List
                </span>
              </div>
              <button className="w-9 h-9 rounded-full bg-yellow-100 border border-yellow-300 flex items-center justify-center text-yellow-500 shadow-sm">
                <Lightbulb className="w-4 h-4" />
              </button>
            </div>

            {/* Add item input */}
            <form onSubmit={handleAdd} className="flex items-center gap-2 px-4 py-2 border-b border-[#e0d9c4] relative z-10">
              <div className="w-10 flex-shrink-0" />
              <input
                type="text"
                value={newItemName}
                onChange={(e) => setNewItemName(e.target.value)}
                placeholder="Add an item..."
                className="flex-1 bg-transparent text-[#2a3a2a] placeholder:text-[#b0a888] focus:outline-none py-1"
                style={{ fontFamily: "'Caveat', cursive", fontSize: "18px" }}
              />
              <button type="submit" className="w-7 h-7 rounded-full bg-primary text-white flex items-center justify-center flex-shrink-0 shadow">
                <Plus className="w-4 h-4" />
              </button>
            </form>

            {/* Items list */}
            <div className="relative z-10 divide-y divide-[#ede5cc]/60 min-h-[200px]">
              {groceryItems.length === 0 && (
                <p className="text-center py-8 text-[#c0b898]" style={{ fontFamily: "'Caveat', cursive", fontSize: "18px" }}>
                  List is empty, add some items 🛒
                </p>
              )}
              {groceryItems.map((item) => (
                <div
                  key={item.id}
                  onClick={() => toggleGroceryItem(item.id)}
                  className="flex items-center gap-2 px-4 py-2.5 cursor-pointer select-none active:bg-yellow-50 transition-colors"
                >
                  {/* Checkbox */}
                  <div className="w-10 flex-shrink-0 flex justify-center">
                    <div className={cn(
                      "w-5 h-5 rounded border-2 flex items-center justify-center transition-all",
                      item.checked
                        ? "bg-primary border-primary"
                        : "border-[#b0a888] bg-white"
                    )}>
                      {item.checked && (
                        <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 12 12" stroke="currentColor" strokeWidth={2.5}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M2 6l3 3 5-5" />
                        </svg>
                      )}
                    </div>
                  </div>

                  {/* Item text */}
                  <span
                    className={cn(
                      "flex-1 transition-all",
                      item.checked ? "line-through text-[#b0a888]" : "text-[#2a3a2a]"
                    )}
                    style={{ fontFamily: "'Caveat', cursive", fontSize: "20px" }}
                  >
                    {item.emoji} {item.name}
                  </span>

                  {/* Price */}
                  {item.estimatedPrice && (
                    <span className="text-[#8a7a55] text-sm flex-shrink-0" style={{ fontFamily: "'Caveat', cursive", fontSize: "15px" }}>
                      ${item.estimatedPrice.toFixed(0)}
                    </span>
                  )}
                </div>
              ))}
            </div>

            {/* Bottom buttons row on paper */}
            <div className="flex gap-3 px-4 py-3 border-t border-[#e0d9c4] relative z-10 bg-[#fdf8ec]">
              <button
                onClick={clearCheckedGrocery}
                className="flex-1 py-2.5 rounded-xl bg-[#f0e8d4] border border-[#d4c8a0] flex items-center justify-center gap-1.5 text-[#6b5e3a] font-semibold shadow-sm active:scale-95 transition-transform"
                style={{ fontFamily: "'Caveat', cursive", fontSize: "17px" }}
              >
                <Trash2 className="w-4 h-4" />
                Clear All
              </button>
              <button
                onClick={markAllGrocery}
                className="flex-1 py-2.5 rounded-xl bg-primary text-white border border-primary/80 flex items-center justify-center gap-1.5 font-semibold shadow-sm active:scale-95 transition-transform"
                style={{ fontFamily: "'Caveat', cursive", fontSize: "17px" }}
              >
                ✓ Mark All
              </button>
            </div>
          </div>
        </div>

        {/* Estimated Total */}
        <div className="mt-4 bg-gradient-to-r from-[#163c33] to-card rounded-2xl p-4 border border-primary/20 shadow-lg">
          <div className="flex items-end justify-between">
            <div>
              <p className="text-xs text-primary font-medium mb-0.5">Estimated</p>
              <div className="flex items-baseline gap-1">
                <span className="text-3xl font-bold text-white">${totalEstimated.toFixed(2)}</span>
              </div>
              <p className="text-[11px] text-muted-foreground mt-0.5">{checkedCount} of {groceryItems.length} checked</p>
            </div>
            <button className="text-xs text-primary/70 underline underline-offset-2">Tap for breakdown</button>
          </div>
        </div>

        {/* WhatsApp Share Button */}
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

        {/* Smart Price Comparison */}
        <div className="mt-4 mb-2 bg-card rounded-2xl border border-white/5 overflow-hidden">
          <button
            onClick={() => setShowComparison(!showComparison)}
            className="w-full p-4 flex items-center justify-between hover:bg-white/5 transition-colors"
          >
            <div className="flex items-center gap-2">
              <span className="text-base">💰</span>
              <span className="font-semibold text-sm">Smart Price Comparison</span>
            </div>
            <motion.div animate={{ rotate: showComparison ? 180 : 0 }}>
              <ChevronDown className="w-4 h-4 text-muted-foreground" />
            </motion.div>
          </button>

          <AnimatePresence>
            {showComparison && (
              <motion.div
                initial={{ height: 0 }}
                animate={{ height: "auto" }}
                exit={{ height: 0 }}
                className="overflow-hidden"
              >
                <div className="p-4 space-y-2 border-t border-white/5">
                  {[
                    { name: "Rami Levy", initials: "RL", color: "bg-red-500/20 text-red-400", mult: 0.9, save: true },
                    { name: "Shufersal", initials: "SH", color: "bg-blue-500/20 text-blue-400", mult: 1.05, save: false },
                    { name: "Victory", initials: "VI", color: "bg-orange-500/20 text-orange-400", mult: 0.97, save: true },
                  ].map(store => (
                    <div key={store.name} className={cn("flex items-center justify-between p-3 rounded-xl", store.save ? "bg-primary/10 border border-primary/20" : "bg-black/30")}>
                      <div className="flex items-center gap-3">
                        <div className={cn("w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold", store.color)}>
                          {store.initials}
                        </div>
                        <span className={cn("font-medium text-sm", !store.save && "text-muted-foreground")}>{store.name}</span>
                        {store.save && <span className="text-[10px] bg-primary/20 text-primary px-1.5 py-0.5 rounded-full">🏆 Best</span>}
                      </div>
                      <div className="text-right">
                        <div className={cn("font-bold text-sm", store.save ? "text-primary" : "text-muted-foreground")}>
                          ${(totalEstimated * store.mult).toFixed(2)}
                        </div>
                        {store.save && (
                          <div className="text-[10px] text-primary">Save ${(totalEstimated * (1 - store.mult)).toFixed(2)}</div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

      </main>
      <BottomNav />
    </MobileContainer>
  );
}
