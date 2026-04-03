import { AlertTriangle, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";

type Issue = { label: string; severity: "error" | "warning" };

export function IssueList({ issues }: { issues: Issue[] }) {
  return (
    <div className="space-y-2">
      {issues.map((issue) => (
        <div
          key={issue.label}
          className={cn(
            "flex items-center gap-3 px-4 py-3 rounded-xl border",
            issue.severity === "error"
              ? "bg-red-500/10 border-red-500/20"
              : "bg-amber-500/10 border-amber-500/20",
          )}
        >
          {issue.severity === "error" ? (
            <XCircle className="w-4 h-4 text-red-400 flex-shrink-0" />
          ) : (
            <AlertTriangle className="w-4 h-4 text-amber-400 flex-shrink-0" />
          )}
          <p className={cn("text-sm font-medium", issue.severity === "error" ? "text-red-300" : "text-amber-300")}>
            {issue.label}
          </p>
        </div>
      ))}
    </div>
  );
}
