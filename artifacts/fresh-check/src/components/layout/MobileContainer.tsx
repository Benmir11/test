import { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function MobileContainer({ children, className }: { children: ReactNode, className?: string }) {
  return (
    <div className="w-full h-[100dvh] overflow-hidden bg-background text-foreground relative flex flex-col md:max-w-[430px] md:mx-auto md:shadow-2xl md:border-x md:border-white/5">
      <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[40%] rounded-full bg-primary/10 blur-[100px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[40%] rounded-full bg-primary/10 blur-[100px] pointer-events-none" />
      <div className={cn("flex-1 flex flex-col z-10 w-full h-full relative", className)}>
        {children}
      </div>
    </div>
  );
}
