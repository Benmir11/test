import { useState } from "react";
import { Header } from "@/components/layout/Header";
import { MobileContainer } from "@/components/layout/MobileContainer";
import { BottomNav } from "@/components/layout/BottomNav";
import { Sidebar } from "@/components/layout/Sidebar";
import { useLocalStore } from "@/hooks/use-local-store";
import { Check, Edit2, Lightbulb, MessageCircle, ChevronDown, Plus } from "lucide-react";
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

  return (
    <MobileContainer>
      <Header />
      <Sidebar />
      
      <main className="flex-1 overflow-y-auto pb-32 px-4 hide-scrollbar">
        
        {/* Notebook Card */}
        <div className="mt-4 bg-card rounded-3xl p-5 shadow-xl border border-white/5 relative overflow-hidden">
          {/* Notebook binding styling */}
          <div className="absolute top-0 left-6 bottom-0 w-[2px] bg-white/5" />
          <div className="absolute top-0 left-8 bottom-0 w-[1px] bg-white/5" />
          
          <div className="flex items-center justify-between mb-6 relative z-10 pl-8">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center text-primary">
                <Edit2 className="w-5 h-5" />
              </div>
              <h2 className="text-xl font-bold">Grocery List</h2>
            </div>
            <button className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center text-yellow-400">
              <Lightbulb className="w-5 h-5" />
            </button>
          </div>

          <form onSubmit={handleAdd} className="relative z-10 pl-8 mb-6">
            <div className="flex bg-black/40 rounded-xl p-1 border border-white/10">
              <input 
                type="text" 
                value={newItemName}
                onChange={(e) => setNewItemName(e.target.value)}
                placeholder="Add an item..."
                className="bg-transparent border-none text-white px-4 py-2 w-full focus:outline-none"
              />
              <button type="submit" className="w-10 h-10 rounded-lg bg-primary text-primary-foreground flex items-center justify-center hover:bg-primary/90">
                <Plus className="w-5 h-5" />
              </button>
            </div>
          </form>

          <div className="space-y-1 relative z-10 pl-8">
            {groceryItems.map((item) => (
              <div 
                key={item.id} 
                onClick={() => toggleGroceryItem(item.id)}
                className="flex items-center justify-between py-3 border-b border-white/5 cursor-pointer group"
              >
                <div className="flex items-center gap-3">
                  <div className={cn(
                    "w-6 h-6 rounded border flex items-center justify-center transition-all",
                    item.checked ? "bg-primary border-primary" : "border-muted-foreground group-hover:border-primary/50"
                  )}>
                    {item.checked && <Check className="w-4 h-4 text-primary-foreground" />}
                  </div>
                  <span className={cn("text-lg transition-all", item.checked ? "text-muted-foreground line-through" : "text-white")}>
                    {item.emoji} {item.name}
                  </span>
                </div>
                {item.estimatedPrice && (
                  <span className="text-sm font-medium text-muted-foreground">
                    ₪{item.estimatedPrice.toFixed(2)}
                  </span>
                )}
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between mt-6 relative z-10 pl-8">
            <button 
              onClick={clearCheckedGrocery}
              className="text-sm font-medium text-muted-foreground hover:text-white transition-colors"
            >
              Clear Checked ({checkedCount})
            </button>
            <button 
              onClick={markAllGrocery}
              className="px-4 py-2 rounded-xl bg-secondary text-sm font-medium hover:bg-white/10 transition-colors"
            >
              Mark All
            </button>
          </div>
        </div>

        {/* Estimated Card */}
        <div className="mt-4 bg-gradient-to-r from-[#163c33] to-card rounded-2xl p-5 border border-primary/20 shadow-lg">
          <div className="flex items-end justify-between">
            <div>
              <p className="text-sm text-primary font-medium mb-1">Estimated Total</p>
              <div className="flex items-baseline gap-1">
                <span className="text-3xl font-display font-bold text-white">₪{totalEstimated.toFixed(2)}</span>
              </div>
            </div>
            <button className="text-xs text-muted-foreground underline underline-offset-2">
              Tap for breakdown
            </button>
          </div>
        </div>

        {/* Share Button */}
        <button className="w-full mt-4 bg-primary text-primary-foreground font-bold py-4 rounded-2xl shadow-lg shadow-primary/25 flex items-center justify-center gap-2 hover:bg-primary/90 transition-all active:scale-95">
          <MessageCircle className="w-5 h-5 fill-current" />
          Share with partner
        </button>

        {/* Smart Price Comparison */}
        <div className="mt-6 bg-card rounded-2xl border border-white/5 overflow-hidden">
          <button 
            onClick={() => setShowComparison(!showComparison)}
            className="w-full p-4 flex items-center justify-between bg-white/5"
          >
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-primary box-glow animate-pulse" />
              <span className="font-semibold">Smart Price Comparison</span>
            </div>
            <motion.div animate={{ rotate: showComparison ? 180 : 0 }}>
              <ChevronDown className="w-5 h-5 text-muted-foreground" />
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
                <div className="p-4 space-y-3">
                  <div className="flex items-center justify-between p-3 rounded-xl bg-primary/10 border border-primary/20">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-red-500/20 flex items-center justify-center text-red-500 text-xs font-bold">RL</div>
                      <span className="font-medium">Rami Levy</span>
                    </div>
                    <div className="text-right">
                      <div className="font-bold text-primary">₪{(totalEstimated * 0.9).toFixed(2)}</div>
                      <div className="text-xs text-primary bg-primary/20 px-2 py-0.5 rounded-md inline-block">Save ₪{(totalEstimated * 0.1).toFixed(2)}</div>
                    </div>
                  </div>
                  <div className="flex items-center justify-between p-3 rounded-xl bg-black/40">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-blue-500/20 flex items-center justify-center text-blue-500 text-xs font-bold">SH</div>
                      <span className="font-medium text-muted-foreground">Shufersal</span>
                    </div>
                    <div className="text-right">
                      <div className="font-bold text-muted-foreground">₪{(totalEstimated * 1.05).toFixed(2)}</div>
                    </div>
                  </div>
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
