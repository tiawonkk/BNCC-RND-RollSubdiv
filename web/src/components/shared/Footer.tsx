import Link from "next/link";

export function Footer() {
  return (
    <footer className="mt-auto border-t border-line-subtle/80 bg-canvas">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-6 text-xs text-ink-muted sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="flex items-center gap-2.5">
          <span className="font-semibold text-ink-secondary">ReqPR - WEB</span>
          <span aria-hidden="true">·</span>
          <span>Cluster 1</span>
          <span aria-hidden="true">·</span>
          <span className="rounded-full border border-line-subtle bg-white px-2.5 py-0.5 font-mono text-[11px] text-ink-muted">
            Mode Dummy / SMTP Ready
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <Link
            href="/panduan"
            className="inline-flex min-h-[40px] items-center hover:text-ink sm:min-h-0"
          >
            Panduan
          </Link>
          <Link
            href="/status"
            className="inline-flex min-h-[40px] items-center hover:text-ink sm:min-h-0"
          >
            Cek Status
          </Link>
          <Link
            href="/request/kelola"
            className="inline-flex min-h-[40px] items-center hover:text-ink sm:min-h-0"
          >
            Kelola Tiket
          </Link>
          <Link
            href="/pr"
            className="inline-flex min-h-[40px] items-center hover:text-ink sm:min-h-0"
          >
            Dashboard PR
          </Link>
        </div>
      </div>
    </footer>
  );
}
