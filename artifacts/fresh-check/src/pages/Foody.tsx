import { Header } from "@/components/layout/Header";
import { MobileContainer } from "@/components/layout/MobileContainer";
import { Sidebar } from "@/components/layout/Sidebar";
import { useLocalStore } from "@/hooks/use-local-store";
import { ChefHat, Plus, BookOpen, AlertTriangle } from "lucide-react";
import { Link } from "wouter";

export function FoodyPage() {
  const { storageItems } = useLocalStore();
  
  const urgentItems = storageItems.filter(i => i.daysLeft <= 2);
  const soonItems = storageItems.filter(i => i.daysLeft > 2 && i.daysLeft <= 5);

  return (
    <MobileContainer>
      <div className="sticky top-0 z-20 bg-background/80 backdrop-blur-xl border-b border-white/5 px-4 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link href="/" className="w-10 h-10 flex items-center justify-center rounded-full bg-card hover:bg-white/10 transition-colors">
            ←
          </Link>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-orange-500/20 text-orange-400 flex items-center justify-center">
              <ChefHat className="w-5 h-5" />
            </div>
            <h1 className="text-xl font-display font-bold">Foody</h1>
          </div>
        </div>
      </div>
      
      <Sidebar />
      
      <main className="flex-1 p-4 pb-12 overflow-y-auto">
        
        <section className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold">Saved Recipes</h2>
            <button className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-primary-foreground hover:scale-105 transition-transform">
              <Plus className="w-5 h-5" />
            </button>
          </div>
          
          <div className="bg-card border border-white/5 border-dashed rounded-3xl p-8 flex flex-col items-center justify-center text-center h-48">
            <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center text-muted-foreground mb-3">
              <BookOpen className="w-8 h-8" />
            </div>
            <p className="font-medium text-white/80">No recipes saved yet</p>
            <p className="text-sm text-muted-foreground mt-1">Discover recipes using your ingredients</p>
          </div>
        </section>

        <section>
          <div className="flex items-center gap-2 mb-4">
            <AlertTriangle className="w-5 h-5 text-red-500" />
            <h2 className="text-lg font-bold">Cook before it expires</h2>
          </div>

          <div className="space-y-3">
            {urgentItems.map(item => (
              <div key={item.id} className="bg-gradient-to-r from-red-500/10 to-card border border-red-500/20 rounded-2xl p-4 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="text-3xl">{item.emoji}</div>
                  <div>
                    <h3 className="font-bold">{item.name}</h3>
                    <span className="inline-block mt-1 px-2 py-0.5 rounded text-[10px] font-bold bg-red-500/20 text-red-400">
                      URGENT • {item.daysLeft} DAYS
                    </span>
                  </div>
                </div>
                <button className="px-4 py-2 rounded-xl bg-red-500 text-white text-sm font-bold shadow-lg shadow-red-500/25">
                  Find Recipe
                </button>
              </div>
            ))}
            
            {soonItems.map(item => (
              <div key={item.id} className="bg-gradient-to-r from-yellow-500/10 to-card border border-yellow-500/20 rounded-2xl p-4 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="text-3xl">{item.emoji}</div>
                  <div>
                    <h3 className="font-bold">{item.name}</h3>
                    <span className="inline-block mt-1 px-2 py-0.5 rounded text-[10px] font-bold bg-yellow-500/20 text-yellow-400">
                      SOON • {item.daysLeft} DAYS
                    </span>
                  </div>
                </div>
                <button className="px-4 py-2 rounded-xl bg-card border border-white/10 hover:bg-white/5 text-sm font-bold transition-colors">
                  Find Recipe
                </button>
              </div>
            ))}
          </div>
        </section>

      </main>
    </MobileContainer>
  );
}
