"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogOut, Menu, X } from "lucide-react";
import type { NavbarProps } from "@/types/ui";

const PORTAL_NAV = [
  { href: "/", label: "Beranda" },
  { href: "/panduan", label: "Panduan" },
  { href: "/request", label: "Buat Request" },
  { href: "/status", label: "Cek Status" },
] as const;

const PR_NAV = [
  { href: "/pr", label: "Antrean" },
  { href: "/pr/statistik", label: "Statistik" },
] as const;

export function Navbar({
  variant = "portal",
  prUserName,
  onLogout,
}: NavbarProps) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const items = variant === "pr" ? PR_NAV : PORTAL_NAV;

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    if (href === "/pr") return pathname === "/pr";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <header className="sticky top-0 z-30 border-b border-line-subtle bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link
          href={variant === "pr" ? "/pr" : "/"}
          className="inline-flex min-h-[40px] items-center gap-2.5 text-sm font-semibold tracking-[-0.02em] text-ink"
        >
          <span
            className="h-2.5 w-2.5 rounded-full bg-ink"
            aria-hidden="true"
          />
          <span>{variant === "pr" ? "ReqPR · Tim PR" : "ReqPR"}</span>
        </Link>

        {/* Desktop Nav */}
        <nav aria-label="Navigasi utama" className="hidden items-center gap-1 md:flex">
          {items.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`inline-flex min-h-[36px] items-center rounded-lg px-3 text-sm transition-colors ${
                  active
                    ? "bg-surface-2 font-medium text-ink"
                    : "text-ink-muted hover:text-ink"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Desktop Right */}
        <div className="hidden items-center gap-3 md:flex">
          {variant === "portal" ? (
            <Link
              href="/pr"
              className="inline-flex min-h-[36px] items-center rounded-lg border border-line-subtle px-3 text-xs font-medium text-ink-secondary transition-colors hover:border-line-strong hover:text-ink"
            >
              Masuk Tim PR
            </Link>
          ) : (
            <>
              <Link
                href="/"
                className="inline-flex min-h-[36px] items-center px-2 text-xs font-medium text-ink-muted transition-colors hover:text-ink"
              >
                Portal Pemohon
              </Link>
              {prUserName ? (
                <span className="max-w-[140px] truncate text-xs text-ink-muted">
                  {prUserName}
                </span>
              ) : null}
              {onLogout ? (
                <button
                  type="button"
                  onClick={onLogout}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-line-subtle px-3 text-xs font-medium text-ink-secondary transition-colors hover:border-line-strong hover:text-ink"
                >
                  <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Keluar</span>
                </button>
              ) : null}
            </>
          )}
        </div>

        {/* Mobile Menu Trigger */}
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-label={open ? "Tutup menu" : "Buka menu"}
          className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-ink-secondary hover:bg-surface-2 md:hidden"
        >
          {open ? (
            <X className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Menu className="h-5 w-5" aria-hidden="true" />
          )}
        </button>
      </div>

      {/* Mobile Drawer */}
      {open ? (
        <div className="border-t border-line-subtle bg-white px-4 py-3 md:hidden">
          <nav className="flex flex-col gap-1" aria-label="Menu mobile">
            {items.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`flex min-h-[44px] items-center rounded-lg px-3 text-sm ${
                    active
                      ? "bg-surface-2 font-medium text-ink"
                      : "text-ink-secondary hover:bg-surface-2"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
            <div className="my-1.5 border-t border-line-subtle" />
            {variant === "portal" ? (
              <Link
                href="/pr"
                className="flex min-h-[44px] items-center rounded-lg px-3 text-sm font-medium text-ink-secondary hover:bg-surface-2"
              >
                Masuk Tim PR
              </Link>
            ) : (
              <>
                <Link
                  href="/"
                  className="flex min-h-[44px] items-center rounded-lg px-3 text-sm text-ink-secondary hover:bg-surface-2"
                >
                  Portal Pemohon
                </Link>
                {onLogout ? (
                  <button
                    type="button"
                    onClick={onLogout}
                    className="flex min-h-[44px] w-full items-center gap-2 rounded-lg px-3 text-left text-sm font-medium text-[#991B1B] hover:bg-[#FEE2E2]/40"
                  >
                    <LogOut className="h-4 w-4" aria-hidden="true" />
                    <span>Keluar</span>
                  </button>
                ) : null}
              </>
            )}
          </nav>
        </div>
      ) : null}
    </header>
  );
}
