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
  { href: "/request/kelola", label: "Kelola Tiket" },
] as const;

const PR_NAV = [
  { href: "/pr", label: "Antrean" },
  { href: "/pr/statistik", label: "Statistik & Tim" },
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
    if (href === "/request") return pathname === "/request";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <header className="sticky top-0 z-30 bg-canvas/90 backdrop-blur-md">
      <div className="mx-auto flex h-[72px] max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        {/* Brand */}
        <Link
          href={variant === "pr" ? "/pr" : "/"}
          className="inline-flex min-h-[40px] items-center gap-2.5 text-sm font-bold tracking-[-0.02em] text-ink"
        >
          <span
            className="flex h-8 w-8 items-center justify-center rounded-xl bg-ink text-xs font-bold text-[#D9F99D]"
            aria-hidden="true"
          >
            PR
          </span>
          <span>{variant === "pr" ? "ReqPR · Tim PR" : "ReqPR"}</span>
        </Link>

        {/* Centered Floating White Pill Nav (Huddly-inspired) */}
        <nav
          aria-label="Navigasi utama"
          className="hidden items-center gap-1 rounded-full border border-line-subtle bg-white p-1 shadow-[0_1px_2px_rgba(17,24,39,0.04)] md:flex"
        >
          {items.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`inline-flex min-h-[36px] items-center rounded-full px-4 text-xs font-medium transition-colors ${
                  active
                    ? "bg-ink text-white"
                    : "text-ink-muted hover:text-ink"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Right Actions */}
        <div className="hidden items-center gap-2.5 md:flex">
          {variant === "portal" ? (
            <Link
              href="/pr"
              className="inline-flex min-h-[38px] items-center rounded-full border border-line-subtle bg-white px-4 text-xs font-medium text-ink shadow-[0_1px_2px_rgba(17,24,39,0.03)] transition-colors hover:border-line-strong"
            >
              Masuk Tim PR
            </Link>
          ) : (
            <>
              <Link
                href="/"
                className="inline-flex min-h-[38px] items-center rounded-full border border-line-subtle bg-white px-3.5 text-xs font-medium text-ink-secondary transition-colors hover:border-line-strong hover:text-ink"
              >
                Portal Pemohon
              </Link>
              {prUserName ? (
                <span className="max-w-[130px] truncate text-xs font-medium text-ink-muted">
                  {prUserName}
                </span>
              ) : null}
              {onLogout ? (
                <button
                  type="button"
                  onClick={onLogout}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-ink px-3.5 text-xs font-medium text-white transition-colors hover:bg-neutral-800"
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
          className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-line-subtle bg-white text-ink-secondary hover:border-line-strong md:hidden"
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
        <div className="mx-4 mb-3 rounded-2xl border border-line-subtle bg-white p-3 shadow-sm md:hidden">
          <nav className="flex flex-col gap-1" aria-label="Menu mobile">
            {items.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`flex min-h-[44px] items-center rounded-xl px-3.5 text-sm ${
                    active
                      ? "bg-ink font-medium text-white"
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
                className="flex min-h-[44px] items-center rounded-xl px-3.5 text-sm font-medium text-ink-secondary hover:bg-surface-2"
              >
                Masuk Tim PR
              </Link>
            ) : (
              <>
                <Link
                  href="/"
                  className="flex min-h-[44px] items-center rounded-xl px-3.5 text-sm text-ink-secondary hover:bg-surface-2"
                >
                  Portal Pemohon
                </Link>
                {onLogout ? (
                  <button
                    type="button"
                    onClick={onLogout}
                    className="flex min-h-[44px] w-full items-center gap-2 rounded-xl px-3.5 text-left text-sm font-medium text-[#991B1B] hover:bg-[#FEE2E2]/40"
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
