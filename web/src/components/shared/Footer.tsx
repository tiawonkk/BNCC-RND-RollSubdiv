import Link from "next/link";

const FOOTER_LINKS = [
  { label: "Panduan Brief", href: "/panduan" },
  { label: "Cek Status", href: "/status" },
  { label: "Dashboard PR", href: "/pr" },
] as const;

export function Footer() {
  return (
    <footer className="mt-auto border-t border-line-subtle bg-surface-1">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-6 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
        <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:gap-3">
          <span className="text-sm font-semibold tracking-[-0.01em] text-ink">
            ReqPR - WEB • Cluster 1
          </span>
          <span
            aria-hidden="true"
            className="hidden h-3.5 w-px bg-line-strong sm:inline-block"
          />
          <span className="inline-flex w-fit items-center rounded-md border border-line-subtle bg-surface-2 px-2.5 py-1 font-mono text-xs font-medium text-ink-secondary">
            Mode Data Dummy Lokal
          </span>
        </div>

        <nav
          aria-label="Tautan cepat footer"
          className="flex flex-wrap items-center gap-x-2 gap-y-1"
        >
          {FOOTER_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="inline-flex min-h-[40px] items-center rounded-lg px-2.5 text-sm font-medium text-ink-secondary transition-colors duration-150 ease-[cubic-bezier(0.2,0,0,1)] hover:bg-surface-2 hover:text-accent"
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </div>
    </footer>
  );
}
