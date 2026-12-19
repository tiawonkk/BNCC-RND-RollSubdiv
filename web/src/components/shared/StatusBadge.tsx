import { STATUS_META } from "@/lib/constants";
import type { StatusBadgeProps } from "@/types/ui";

export function StatusBadge({ status, size = "md" }: StatusBadgeProps) {
  const meta = STATUS_META[status];
  const isSmall = size === "sm";

  return (
    <span
      data-status={status}
      title={meta.description}
      className={[
        "inline-flex max-w-full shrink-0 items-center whitespace-nowrap rounded-full border font-medium leading-none tracking-[-0.01em]",
        isSmall ? "gap-1.5 px-2.5 py-1 text-xs" : "gap-2 px-3 py-1.5 text-xs sm:text-[13px]",
        meta.badgeClass,
      ].join(" ")}
    >
      <span
        aria-hidden="true"
        className={[
          "shrink-0 rounded-full",
          isSmall ? "h-1.5 w-1.5" : "h-2 w-2",
          meta.dotClass,
        ].join(" ")}
      />
      <span className="truncate">{meta.label}</span>
    </span>
  );
}
