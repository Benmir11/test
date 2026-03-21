import { useLocation, Link } from "wouter";
import { ListTodo, PackageSearch, Receipt, History, MessageSquare, ScanLine } from "lucide-react";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

export function BottomNav() {
  const [location] = useLocation();

  const navItems = [
    { path: "/", icon: ListTodo, label: "List" },
    { path: "/storage", icon: PackageSearch, label: "Storage" },
    { path: "/scan", icon: ScanLine, label: "Scan", isCenter: true },
    { path: "/receipts", icon: Receipt, label: "Receipts" },
    { path: "/history", icon: History, label: "History" },
  ];

  return (
    <div className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] z-40 pb-safe">
      <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-primary/30 to-transparent" />

      <div className="bg-[#0e2820]/95 backdrop-blur-xl border-t border-white/5 px-3 pt-1.5 pb-4 flex items-center justify-around">
        {navItems.map((item) => {
          const isActive = location === item.path || (item.path !== "/" && location.startsWith(item.path));

          if (item.isCenter) {
            return (
              <div key={item.path} className="relative -top-4 px-1">
                <Link href={item.path} className="block">
                  <div className={cn(
                    "w-[46px] h-[46px] rounded-full flex items-center justify-center active:scale-95 transition-transform relative overflow-hidden",
                    isActive
                      ? "bg-primary shadow-[0_4px_20px_rgba(44,182,138,0.55)]"
                      : "bg-primary shadow-[0_4px_20px_rgba(44,182,138,0.35)]"
                  )}>
                    <div className="absolute inset-0 bg-gradient-to-tr from-black/20 to-transparent" />
                    <ScanLine className="w-5 h-5 text-[#061a12] relative z-10" strokeWidth={2.5} />
                  </div>
                  <span className={cn(
                    "block text-center text-[9px] font-medium mt-0.5 transition-colors",
                    isActive ? "text-primary" : "text-muted-foreground"
                  )}>
                    Scan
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
                <item.icon className={cn(
                  "w-[18px] h-[18px] transition-colors duration-200",
                  isActive ? "text-primary" : "text-muted-foreground"
                )} />
                <span className={cn(
                  "text-[9px] font-medium transition-colors duration-200",
                  isActive ? "text-primary" : "text-muted-foreground"
                )}>
                  {item.label}
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
