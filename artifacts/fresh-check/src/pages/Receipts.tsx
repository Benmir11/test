import { useRef, useState } from "react";
import { Header } from "@/components/layout/Header";
import { MobileContainer } from "@/components/layout/MobileContainer";
import { BottomNav } from "@/components/layout/BottomNav";
import { Sidebar } from "@/components/layout/Sidebar";
import { useLocalStore } from "@/hooks/use-local-store";
import { Camera, Search, SlidersHorizontal, ChevronRight, Image } from "lucide-react";

export function ReceiptsPage() {
  const { receipts } = useLocalStore();
  const [search, setSearch] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const filtered = receipts.filter(r =>
    r.storeName.toLowerCase().includes(search.toLowerCase()) ||
    r.receiptNumber.toLowerCase().includes(search.toLowerCase())
  );

  const totalSpent = filtered.reduce((acc, r) => acc + r.totalPrice, 0);

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // In a real app, this would upload and parse the receipt
      alert(`Receipt "${file.name}" uploaded! OCR parsing coming soon.`);
    }
    // Reset so same file can be re-selected
    e.target.value = "";
  };

  return (
    <MobileContainer>
      <Header />
      <Sidebar />

      {/* Hidden file input — accepts images, triggers camera or gallery on mobile */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={handleFileChange}
      />

      <main className="flex-1 flex flex-col pb-24 px-4 overflow-y-auto hide-scrollbar">

        <h2 className="text-2xl font-bold py-4">Receipts</h2>

        {/* Upload Receipts — big clickable rectangle */}
        <button
          onClick={handleUploadClick}
          className="w-full mb-4 py-5 rounded-2xl border-2 border-dashed border-primary/40 bg-primary/5 hover:bg-primary/10 active:scale-[0.98] transition-all flex flex-col items-center justify-center gap-2 group"
        >
          <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center group-hover:bg-primary/30 transition-colors">
            <Camera className="w-6 h-6 text-primary" />
          </div>
          <div className="text-center">
            <p className="font-bold text-white text-base">Upload Receipt</p>
            <p className="text-xs text-muted-foreground mt-0.5 flex items-center justify-center gap-1">
              <Camera className="w-3 h-3" /> Take Photo &nbsp;·&nbsp; <Image className="w-3 h-3" /> Choose from Gallery
            </p>
          </div>
        </button>

        {/* Search + Filter */}
        <div className="flex gap-2 mb-4">
          <div className="flex-1 flex items-center gap-2 bg-card border border-white/5 rounded-xl px-4 py-3">
            <Search className="w-4 h-4 text-muted-foreground flex-shrink-0" />
            <input
              type="text"
              placeholder="Search receipt or store..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="bg-transparent border-none focus:outline-none text-sm w-full"
            />
          </div>
          <button className="w-12 h-[46px] rounded-xl bg-card border border-white/5 flex items-center justify-center text-white hover:bg-white/5 transition-colors">
            <SlidersHorizontal className="w-4 h-4" />
          </button>
        </div>

        {/* Receipts Table */}
        <div className="bg-card rounded-3xl border border-white/5 overflow-hidden">
          <div className="grid grid-cols-[auto_1fr_auto] px-4 py-2.5 bg-white/5 text-[10px] font-bold text-muted-foreground uppercase tracking-wider gap-3">
            <div>#</div>
            <div>Store & Date</div>
            <div className="text-right">Total</div>
          </div>

          <div className="divide-y divide-white/5">
            {filtered.length === 0 && (
              <div className="py-12 text-center text-muted-foreground text-sm">No receipts found.</div>
            )}
            {filtered.map((receipt) => (
              <div
                key={receipt.id}
                className="grid grid-cols-[auto_1fr_auto] px-4 py-3.5 items-center gap-3 hover:bg-white/[0.03] cursor-pointer group transition-colors"
              >
                <div className="text-primary font-bold text-sm font-mono">{receipt.receiptNumber}</div>
                <div className="flex flex-col min-w-0">
                  <span className="font-semibold text-sm flex items-center gap-1 group-hover:text-primary transition-colors truncate">
                    {receipt.storeName}
                    <ChevronRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0" />
                  </span>
                  <span className="text-xs text-muted-foreground">{receipt.date}{receipt.time ? ` · ${receipt.time}` : ""}</span>
                </div>
                <div className="text-right font-bold text-sm">
                  ${receipt.totalPrice.toFixed(2)}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Footer totals */}
        <div className="mt-4 flex items-center justify-between p-4 rounded-2xl bg-gradient-to-r from-primary/10 to-transparent border border-primary/20">
          <div>
            <div className="text-xs text-muted-foreground">Total Displayed</div>
            <div className="font-bold text-sm">{filtered.length} receipt{filtered.length !== 1 ? "s" : ""}</div>
          </div>
          <div className="text-2xl font-bold text-primary">
            ${totalSpent.toFixed(2)}
          </div>
        </div>

      </main>
      <BottomNav />
    </MobileContainer>
  );
}
