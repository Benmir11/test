import { useState } from "react";
import { Header } from "@/components/layout/Header";
import { MobileContainer } from "@/components/layout/MobileContainer";
import { BottomNav } from "@/components/layout/BottomNav";
import { Sidebar } from "@/components/layout/Sidebar";
import { useLocalStore } from "@/hooks/use-local-store";
import { Camera, Search, Filter, ChevronRight } from "lucide-react";

export function ReceiptsPage() {
  const { receipts } = useLocalStore();
  const [search, setSearch] = useState("");

  const filtered = receipts.filter(r => 
    r.storeName.toLowerCase().includes(search.toLowerCase()) || 
    r.receiptNumber.toLowerCase().includes(search.toLowerCase())
  );

  const totalSpent = filtered.reduce((acc, r) => acc + r.totalPrice, 0);

  return (
    <MobileContainer>
      <Header />
      <Sidebar />
      
      <main className="flex-1 flex flex-col pb-24 px-4 overflow-y-auto hide-scrollbar">
        
        <div className="flex items-center justify-between py-4">
          <h2 className="text-2xl font-bold font-display">Receipts</h2>
          <button className="px-4 py-2 rounded-full bg-secondary flex items-center gap-2 text-sm font-semibold hover:bg-white/10 transition-colors">
            <Camera className="w-4 h-4" /> Upload
          </button>
        </div>

        <div className="flex gap-2 mb-6">
          <div className="flex-1 flex items-center gap-2 bg-card border border-white/5 rounded-xl px-4 py-3">
            <Search className="w-5 h-5 text-muted-foreground" />
            <input 
              type="text" 
              placeholder="Search receipt or store..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="bg-transparent border-none focus:outline-none text-sm w-full"
            />
          </div>
          <button className="w-12 h-[46px] rounded-xl bg-card border border-white/5 flex items-center justify-center text-white hover:bg-white/5">
            <Filter className="w-5 h-5" />
          </button>
        </div>

        <div className="bg-card rounded-3xl border border-white/5 overflow-hidden">
          {/* Table Header */}
          <div className="grid grid-cols-4 px-4 py-3 bg-white/5 text-xs font-bold text-muted-foreground uppercase tracking-wider">
            <div>#</div>
            <div className="col-span-2">Store & Date</div>
            <div className="text-right">Total</div>
          </div>
          
          <div className="divide-y divide-white/5">
            {filtered.map((receipt) => (
              <div key={receipt.id} className="grid grid-cols-4 px-4 py-4 items-center hover:bg-white/[0.02] cursor-pointer group transition-colors">
                <div className="text-primary font-bold text-sm">{receipt.receiptNumber.replace('RC-', '#')}</div>
                <div className="col-span-2 flex flex-col">
                  <span className="font-semibold flex items-center gap-1 group-hover:text-primary transition-colors">
                    {receipt.storeName} <ChevronRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </span>
                  <span className="text-xs text-muted-foreground">{receipt.date} • {receipt.time}</span>
                </div>
                <div className="text-right font-bold">
                  ₪{receipt.totalPrice.toFixed(2)}
                </div>
              </div>
            ))}
            
            {filtered.length === 0 && (
              <div className="py-12 text-center text-muted-foreground">
                No receipts found.
              </div>
            )}
          </div>
        </div>

        <div className="mt-6 flex items-center justify-between p-4 rounded-2xl bg-gradient-to-r from-primary/10 to-transparent border border-primary/20">
          <div>
            <div className="text-sm text-muted-foreground">Total Displayed</div>
            <div className="font-bold">{filtered.length} receipts</div>
          </div>
          <div className="text-2xl font-display font-bold text-primary">
            ₪{totalSpent.toFixed(2)}
          </div>
        </div>

      </main>
      <BottomNav />
    </MobileContainer>
  );
}
