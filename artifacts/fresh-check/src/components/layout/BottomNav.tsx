import { useLocation, Link } from "wouter";
import { ListTodo, PackageSearch, Receipt, History, MessageSquare, Leaf } from "lucide-react";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import { useLanguage } from "@/contexts/LanguageContext";

export function BottomNav() {
  const [location] = useLocation();
  const { t } = useLanguage();

  const navItems = [
    { path: "/",         icon: ListTodo,      labelKey: "nav_list"     as const },
    { path: "/storage",  icon: PackageSearch, labelKey: "nav_storage"  as const },
    { path: "/chat",     icon: MessageSquare, labelKey: "nav_chat"     as const, isCenter: true },
    { path: "/receipts", icon: Receipt,       labelKey: "nav_receipts" as const },
    { path: "/history",  icon: History,       labelKey: "nav_history"  as const },
  ];

  return (
    <div className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] z-40 pb-safe">
      <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-primary/30 to-transparent" />

      <div className="bg-[#0e2820]/95 backdrop-blur-xl border-t border-white/5 px-3 pt-1.5 pb-4 flex items-center justify-around">
        {navItems.map((item) => {
          const isActive = location === item.path || (item.path !== "/" && location.startsWith(item.path));
          const label = t(item.labelKey);

          if (item.isCenter) {
            return (
              <div key={item.path} className="relative -top-4 px-1">
                <Link href={item.path} className="block">
                  <div className="w-[46px] h-[46px] rounded-full bg-primary flex items-center justify-center shadow-[0_4px_20px_rgba(44,182,138,0.45)] active:scale-95 transition-transform relative overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-tr from-black/20 to-transparent" />
                    <Leaf className="w-5 h-5 text-[#061a12] fill-[#061a12] relative z-10" />
                  </div>
                  <span className={cn("block text-center text-[9px] font-medium mt-0.5 transition-colors", isActive ? "text-primary" : "text-muted-foreground")}>
                    {label}
                  </span>
                </Link>
              </div>
            );
          }

          return (
            <Link key={item.path} href={item.path} className="flex-1">
              <div className="flex flex-col items-center justify-center gap-0.5 py-0.5 relative">
                {isActive && (
                  <motion.div
                    layoutId="navIndicator"
                    className="absolute -top-1.5 w-6 h-[2.5px] bg-primary rounded-full"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.25 }}
                  />
                )}
                <item.icon className={cn("w-[18px] h-[18px] transition-colors duration-200", isActive ? "text-primary" : "text-muted-foreground")} />
                <span className={cn("text-[9px] font-medium transition-colors duration-200", isActive ? "text-primary" : "text-muted-foreground")}>
                  {label}
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
