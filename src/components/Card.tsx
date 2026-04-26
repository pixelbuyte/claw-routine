import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

export function Card({
  className,
  children,
  title,
  icon,
  action,
}: {
  className?: string;
  children: ReactNode;
  title?: string;
  icon?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className={cn("glass rounded-2xl p-5 shadow-xl shadow-black/10", className)}>
      {(title || action) && (
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            {icon && <span className="text-[var(--accent)]">{icon}</span>}
            {title && (
              <h3 className="text-sm font-semibold uppercase tracking-wider text-[var(--muted)]">
                {title}
              </h3>
            )}
          </div>
          {action}
        </div>
      )}
      {children}
    </div>
  );
}
