import { useRef, useState } from "react";
import { Header } from "@/components/layout/Header";
import { MobileContainer } from "@/components/layout/MobileContainer";
import { Sidebar } from "@/components/layout/Sidebar";
import { useLocalStore } from "@/hooks/use-local-store";
import { Camera, Search, SlidersHorizontal, Image, X, ExternalLink } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/contexts/LanguageContext";

// ─── Sample items per receipt ──────────────────────────────────────────────────
type LineItem = { name: string; qty: number; price: number };

const RECEIPT_ITEMS: Record<string, LineItem[]> = {
  "RC-001": [
    { name: "Milk 3%",            qty: 2, price: 13.80 },
    { name: "Bread White",        qty: 1, price: 8.50  },
    { name: "Chicken Breast 1kg", qty: 1, price: 42.90 },
    { name: "Cucumbers 1kg",      qty: 1, price: 4.90  },
    { name: "Cottage Cheese",     qty: 3, price: 23.70 },
    { name: "Pasta 500g",         qty: 2, price: 11.00 },
    { name: "Tomato Sauce",       qty: 1, price: 12.90 },
    { name: "Eggs 12",            qty: 1, price: 14.90 },
  ],
  "RC-002": [
    { name: "Salmon Fillet 500g", qty: 1, price: 68.00 },
    { name: "Greek Yogurt",       qty: 2, price: 18.40 },
    { name: "Cherry Tomatoes",    qty: 1, price: 9.90  },
    { name: "Olive Oil 500ml",    qty: 1, price: 28.90 },
    { name: "Pita Bread",         qty: 2, price: 11.40 },
    { name: "Hummus 400g",        qty: 1, price: 12.90 },
    { name: "Butter 250g",        qty: 1, price: 16.50 },
    { name: "Halva 200g",         qty: 1, price: 14.90 },
  ],
  "RC-003": [
    { name: "Ground Beef 500g",   qty: 2, price: 47.80 },
    { name: "Sweet Potatoes 1kg", qty: 1, price: 8.90  },
    { name: "Broccoli",           qty: 1, price: 7.50  },
    { name: "Cheddar Cheese",     qty: 1, price: 21.90 },
    { name: "Orange Juice 1L",    qty: 2, price: 19.80 },
    { name: "Coffee Beans 250g",  qty: 1, price: 34.90 },
    { name: "Dark Chocolate",     qty: 1, price: 12.90 },
  ],
  "RC-004": [
    { name: "Chicken Legs 1kg",   qty: 2, price: 38.00 },
    { name: "Basmati Rice 1kg",   qty: 1, price: 12.90 },
    { name: "Bell Peppers mix",   qty: 1, price: 14.50 },
    { name: "Feta Cheese 200g",   qty: 2, price: 27.80 },
    { name: "Tuna Can 160g",      qty: 4, price: 27.60 },
    { name: "Onions 1kg",         qty: 1, price: 6.90  },
    { name: "Garlic 3 heads",     qty: 1, price: 5.90  },
    { name: "Sunflower Oil 1L",   qty: 1, price: 18.90 },
    { name: "Laundry Detergent",  qty: 1, price: 38.90 },
    { name: "Paper Towels x6",    qty: 1, price: 23.00 },
  ],
  "RC-005": [
    { name: "Whole Milk 3% 2L",   qty: 2, price: 22.80 },
    { name: "Sourdough Bread",    qty: 1, price: 14.90 },
    { name: "Smoked Salmon 100g", qty: 1, price: 24.90 },
    { name: "Cream Cheese 200g",  qty: 2, price: 21.80 },
    { name: "Eggs L 12",          qty: 2, price: 29.80 },
    { name: "Banana 1kg",         qty: 1, price: 8.90  },
    { name: "Apple Juice 1L",     qty: 1, price: 13.90 },
  ],
  "RC-006": [
    { name: "Beef Tenderloin 1kg",qty: 1, price: 89.90 },
    { name: "Asparagus 500g",     qty: 1, price: 19.90 },
    { name: "Heavy Cream 500ml",  qty: 2, price: 25.80 },
    { name: "Parmesan 200g",      qty: 1, price: 34.90 },
    { name: "Cherry Tomatoes",    qty: 2, price: 19.80 },
    { name: "Red Wine",           qty: 1, price: 42.90 },
    { name: "Mushrooms 250g",     qty: 1, price: 18.90 },
    { name: "Fresh Pasta 400g",   qty: 1, price: 21.90 },
    { name: "Shallots 500g",      qty: 1, price: 14.90 },
    { name: "Thyme bunch",        qty: 1, price: 7.90  },
  ],
};

function getReceiptItems(receiptNumber: string): LineItem[] {
  return RECEIPT_ITEMS[receiptNumber] ?? [
    { name: "Grocery items",     qty: 1, price: 45.00 },
    { name: "Fresh produce",     qty: 1, price: 28.00 },
    { name: "Dairy products",    qty: 2, price: 32.00 },
  ];
}

// ─── Store badge ──────────────────────────────────────────────────────────────
const STORE_COLORS: Record<string, string> = {
  Yochananof: "text-violet-400",
  Victory:    "text-blue-400",
  "Rami Levy":"text-green-400",
  Shufersal:  "text-orange-400",
  Mega:       "text-red-400",
};

// ─── Receipt Detail Sheet ─────────────────────────────────────────────────────
type Receipt = {
  id: number;
  receiptNumber: string;
  storeName: string;
  totalPrice: number;
  date: string;
  time?: string;
  itemCount?: number;
};

function ReceiptSheet({ receipt, onClose }: { receipt: Receipt; onClose: () => void }) {
  const items = getReceiptItems(receipt.receiptNumber);
  const storeColor = STORE_COLORS[receipt.storeName] ?? "text-primary";

  return (
    <>
      {/* Backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.65 }}
        exit={{ opacity: 0 }}
        className="absolute inset-0 z-50 bg-black"
        onClick={onClose}
      />

      {/* Sheet */}
      <motion.div
        initial={{ y: "100%" }}
        animate={{ y: 0 }}
        exit={{ y: "100%" }}
        transition={{ type: "spring", damping: 28, stiffness: 280 }}
        className="absolute inset-x-0 bottom-0 z-50 bg-[#0d1a16] rounded-t-3xl overflow-hidden shadow-2xl"
        style={{ maxHeight: "88%" }}
      >
        {/* Sheet header */}
        <div className="flex items-center justify-between px-5 pt-5 pb-4 border-b border-white/8">
          <div className="flex items-center gap-3">
            <span className="text-lg">🧾</span>
            <span className="text-base font-bold text-white font-mono">{receipt.receiptNumber}</span>
            <a href="#" onClick={e => e.preventDefault()}
              className="flex items-center gap-1 bg-primary text-black text-[11px] font-bold px-2.5 py-1 rounded-lg">
              <ExternalLink className="w-3 h-3" /> View
            </a>
          </div>
          <button onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center">
            <X className="w-4 h-4 text-white" />
          </button>
        </div>

        {/* Store + date */}
        <div className="px-5 py-3 border-b border-white/5">
          <p className={cn("text-sm font-bold", storeColor)}>
            {receipt.storeName}
            <span className="text-white/30 font-normal"> · {receipt.date}{receipt.time ? ` · ${receipt.time}` : ""}</span>
          </p>
        </div>

        {/* Items table */}
        <div className="overflow-y-auto hide-scrollbar" style={{ maxHeight: "55vh" }}>
          {/* Table header */}
          <div className="grid grid-cols-[1fr_auto_auto] px-5 py-2.5 border-b border-white/8">
            {["ITEM", "QTY", "PRICE"].map(h => (
              <p key={h} className="text-[10px] font-bold text-white/30 tracking-widest uppercase last:text-right">{h}</p>
            ))}
          </div>

          {/* Rows */}
          <div className="divide-y divide-white/[0.05]">
            {items.map((item, i) => (
              <div key={i} className="grid grid-cols-[1fr_auto_auto] px-5 py-3 gap-3 items-center">
                <p className="text-sm text-white font-medium">{item.name}</p>
                <p className="text-sm text-white/50 text-center">{item.qty}</p>
                <p className="text-sm text-white font-semibold text-right">${item.price.toFixed(2)}</p>
              </div>
            ))}
          </div>

          {/* Total */}
          <div className="flex items-center justify-between px-5 py-4 bg-white/[0.04] border-t border-white/10 mt-1">
            <p className="text-sm font-bold text-white">Total</p>
            <p className="text-lg font-bold text-primary">${receipt.totalPrice.toFixed(2)}</p>
          </div>
        </div>
      </motion.div>
    </>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────
export function ReceiptsPage() {
  const { receipts } = useLocalStore();
  const { t } = useLanguage();
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<Receipt | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Filter: last 2 weeks
  const twoWeeksAgo = new Date();
  twoWeeksAgo.setDate(twoWeeksAgo.getDate() - 14);

  const recent = receipts.filter(r => {
    const d = new Date(r.date);
    return d >= twoWeeksAgo;
  });

  const filtered = recent.filter(r =>
    r.storeName.toLowerCase().includes(search.toLowerCase()) ||
    r.receiptNumber.toLowerCase().includes(search.toLowerCase())
  );

  const totalSpent = filtered.reduce((acc, r) => acc + r.totalPrice, 0);

  const handleUploadClick = () => fileInputRef.current?.click();
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) alert(`Receipt "${file.name}" uploaded! OCR parsing coming soon.`);
    e.target.value = "";
  };

  return (
    <MobileContainer>
      <Header />
      <Sidebar />

      <input ref={fileInputRef} type="file" accept="image/*" capture="environment"
        className="hidden" onChange={handleFileChange} />

      <main className="flex-1 flex flex-col pb-24 px-4 overflow-y-auto hide-scrollbar">

        <h2 className="text-2xl font-bold py-4">{t("receipts_title")}</h2>

        {/* Upload button */}
        <button onClick={handleUploadClick}
          className="w-full mb-3 py-2.5 px-4 rounded-2xl border border-dashed border-primary/40 bg-primary/5 hover:bg-primary/10 active:scale-[0.98] transition-all flex items-center gap-3 group">
          <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center group-hover:bg-primary/30 transition-colors flex-shrink-0">
            <Camera className="w-4 h-4 text-primary" />
          </div>
          <div>
            <p className="font-bold text-white text-sm">{t("receipts_upload")}</p>
            <p className="text-[11px] text-muted-foreground flex items-center gap-1">
              <Camera className="w-2.5 h-2.5" /> {t("receipts_take_photo")} &nbsp;·&nbsp; <Image className="w-2.5 h-2.5" /> {t("receipts_gallery")}
            </p>
          </div>
        </button>

        {/* Last 2 weeks notice */}
        <div className="flex items-center justify-between mb-3">
          <p className="text-[11px] text-white/30">{t("receipts_last_2_weeks")}</p>
          <p className="text-[11px] text-white/30">{recent.length} receipt{recent.length !== 1 ? "s" : ""}</p>
        </div>

        {/* Search + Filter */}
        <div className="flex gap-2 mb-4">
          <div className="flex-1 flex items-center gap-2 bg-card border border-white/5 rounded-xl px-4 py-3">
            <Search className="w-4 h-4 text-muted-foreground flex-shrink-0" />
            <input type="text" placeholder={t("receipts_search")}
              value={search} onChange={e => setSearch(e.target.value)}
              className="bg-transparent border-none focus:outline-none text-sm w-full" />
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
              <div className="py-12 text-center text-muted-foreground text-sm">{t("receipts_none")}</div>
            )}
            {filtered.map(receipt => (
              <div key={receipt.id}
                onClick={() => setSelected(receipt as Receipt)}
                className="grid grid-cols-[auto_1fr_auto] px-4 py-3.5 items-center gap-3 hover:bg-white/[0.04] cursor-pointer group transition-colors active:bg-white/[0.06]"
              >
                <div className="text-primary font-bold text-sm font-mono">{receipt.receiptNumber}</div>
                <div className="flex flex-col min-w-0">
                  <span className="font-semibold text-sm group-hover:text-primary transition-colors truncate">
                    {receipt.storeName}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {receipt.date}{receipt.time ? ` · ${receipt.time}` : ""}
                  </span>
                </div>
                <div className="text-right font-bold text-sm">${receipt.totalPrice.toFixed(2)}</div>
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
          <div className="text-2xl font-bold text-primary">${totalSpent.toFixed(2)}</div>
        </div>

      </main>

      {/* Receipt detail bottom sheet */}
      <AnimatePresence>
        {selected && (
          <ReceiptSheet receipt={selected} onClose={() => setSelected(null)} />
        )}
      </AnimatePresence>
    </MobileContainer>
  );
}
