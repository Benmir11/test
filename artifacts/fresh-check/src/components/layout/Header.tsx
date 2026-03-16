import { Menu, Leaf } from "lucide-react";
import { useLocalStore } from "@/hooks/use-local-store";

export function Header({ title }: { title?: string }) {
  const setSidebarOpen = useLocalStore(state => state.setSidebarOpen);

  return (
    <header className="px-6 py-5 flex items-center justify-between z-20 sticky top-0 bg-background/80 backdrop-blur-xl border-b border-white/5">
      <div className="flex items-center gap-2">
        {title ? (
          <h1 className="text-2xl font-display font-bold text-white">{title}</h1>
        ) : (
          <div className="flex items-center gap-1">
            <h1 className="text-2xl font-display font-bold text-white">Fresh</h1>
            <h1 className="text-2xl font-display font-bold text-primary text-glow">Check</h1>
            <Leaf className="w-6 h-6 text-primary fill-primary/20 ml-1" />
          </div>
        )}
      </div>
      <button 
        onClick={() => setSidebarOpen(true)}
        className="w-10 h-10 rounded-full bg-card border border-white/10 flex items-center justify-center hover:bg-secondary transition-colors"
      >
        <Menu className="w-5 h-5 text-white" />
      </button>
    </header>
  );
}
