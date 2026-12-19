import { STATUS_META } from "@/lib/constants";
import type { StatusBadgeProps } from "@/types/ui";

export function StatusBadge({ status, size = "sm" }: StatusBadgeProps) {
  const meta = STATUS_META[status];
  const sizeClass =
    size === "md" ? "px-2.5 py-1 text-xs" : "px-2 py-0.5 text-[11px]";

  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border font-medium ${sizeClass} ${meta.badgeClass}`}
    >
      <span
        className={`h-1.5 w-1.5 shrink-0 rounded-full ${meta.dotClass}`}
        aria-hidden="true"
      />
      <span>{meta.label}</span>
    </span>
  );
}
