import { Menu, Leaf, ScanLine } from "lucide-react";
import { useLocalStore } from "@/hooks/use-local-store";
import { useLocation } from "wouter";

export function Header({ title }: { title?: string }) {
  const setSidebarOpen = useLocalStore(state => state.setSidebarOpen);
  const [, setLocation] = useLocation();

  return (
    <header className="px-5 py-3 flex items-center justify-between z-20 sticky top-0 bg-background/90 backdrop-blur-xl border-b border-white/5">
      <div className="flex items-center gap-2 leading-none">
        {title ? (
          <span className="text-xl font-bold text-white tracking-tight">{title}</span>
        ) : (
          <button
            onClick={() => setLocation("/onboarding")}
            className="flex items-center gap-0.5 leading-none active:opacity-70 transition-opacity"
          >
            <span className="text-[22px] font-extrabold text-white tracking-tight leading-none">Fresh</span>
            <span className="text-[22px] font-extrabold text-primary tracking-tight leading-none ml-1.5">Check</span>
            <Leaf className="w-5 h-5 text-primary fill-primary/30 ml-1.5 -mt-0.5" />
          </button>
        )}
      </div>

      <div className="flex items-center gap-2">
        {/* Scan button */}
        <button
          onClick={() => setLocation("/scan")}
          className="flex items-center gap-1.5 h-8 px-3 rounded-full bg-primary/15 border border-primary/30 hover:bg-primary/25 active:scale-95 transition-all"
        >
          <ScanLine className="w-3.5 h-3.5 text-primary" />
          <span className="text-[11px] font-bold text-primary tracking-wide">SCAN</span>
        </button>

        {/* Sidebar menu */}
        <button
          onClick={() => setSidebarOpen(true)}
          className="w-9 h-9 rounded-full bg-card border border-white/10 flex items-center justify-center hover:bg-white/10 transition-colors flex-shrink-0"
        >
          <Menu className="w-4 h-4 text-white" />
        </button>
      </div>
    </header>
  );
}
