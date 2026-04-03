import { Lightbulb } from "lucide-react";

export function SuggestionCard({ text }: { text: string }) {
  return (
    <div className="flex items-start gap-3 px-4 py-3 bg-primary/8 border border-primary/20 rounded-xl">
      <Lightbulb className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
      <p className="text-[13px] text-white/70 leading-relaxed">{text}</p>
    </div>
  );
}
