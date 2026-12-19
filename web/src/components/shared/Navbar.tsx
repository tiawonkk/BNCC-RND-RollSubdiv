"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, LogOut, Menu, X } from "lucide-react";
import type { NavbarProps } from "@/types/ui";

interface NavItem {
  label: string;
  href: string;
  exact?: boolean;
}

const PORTAL_NAV_ITEMS: readonly NavItem[] = [
  { label: "Beranda", href: "/", exact: true },
  { label: "Panduan Brief", href: "/panduan" },
  { label: "Buat Request", href: "/request" },
  { label: "Cek Status", href: "/status" },
] as const;

const PR_NAV_ITEMS: readonly NavItem[] = [
  { label: "Antrean Request", href: "/pr", exact: true },
  { label: "Statistik & Email Log", href: "/pr/statistik" },
  { label: "Lihat Portal", href: "/", exact: true },
] as const;

function isRouteActive(pathname: string | null, item: NavItem): boolean {
  if (!pathname) return false;
  if (item.exact) {
    return pathname === item.href;
  }
  return pathname === item.href || pathname.startsWith(`${item.href}/`);
}

export function Navbar({
  variant = "portal",
  prUserName,
  onLogout,
}: NavbarProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isPrVariant = variant === "pr";
  const navItems = isPrVariant ? PR_NAV_ITEMS : PORTAL_NAV_ITEMS;
  const brandHref = isPrVariant ? "/pr" : "/";
  const brandLabel = isPrVariant ? "ReqPR • Dashboard PR" : "ReqPR - WEB";

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!mobileOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mobileOpen]);

  return (
    <header className="sticky top-0 z-40 border-b border-line-subtle bg-surface-1/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Brand Identity */}
        <Link
          href={brandHref}
          className="group inline-flex min-h-[44px] min-w-0 items-center gap-2.5 rounded-lg pr-2 transition-colors duration-150 ease-[cubic-bezier(0.2,0,0,1)]"
        >
          <span
            aria-hidden="true"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-accent font-mono text-xs font-semibold tracking-tight text-white transition-colors duration-150 group-hover:bg-accent-hover"
          >
            PR
          </span>
          <span className="truncate text-sm font-semibold tracking-[-0.02em] text-ink sm:text-[15px]">
            {brandLabel}
          </span>
        </Link>

        {/* Desktop Navigation */}
        <nav
          aria-label={isPrVariant ? "Navigasi Dashboard PR" : "Navigasi Portal Utama"}
          className="hidden items-center gap-1 md:flex"
        >
          {navItems.map((item) => {
            const active = isRouteActive(pathname, item);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={[
                  "inline-flex min-h-[40px] items-center rounded-lg px-3 py-2 text-sm transition-colors duration-150 ease-[cubic-bezier(0.2,0,0,1)]",
                  active
                    ? "bg-accent-soft font-semibold text-accent"
                    : "font-medium text-ink-secondary hover:bg-surface-2 hover:text-ink active:bg-line-subtle/60",
                ].join(" ")}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Desktop Right Actions */}
        <div className="hidden items-center gap-2.5 md:flex">
          {!isPrVariant ? (
            <Link
              href="/pr"
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-line-strong bg-surface-1 px-3.5 py-2 text-sm font-medium text-ink transition-colors duration-150 ease-[cubic-bezier(0.2,0,0,1)] hover:border-ink-muted hover:bg-surface-2 active:bg-line-subtle/60"
            >
              <span>Dashboard PR</span>
              <ArrowUpRight className="h-4 w-4 text-ink-muted" aria-hidden="true" />
            </Link>
          ) : (
            <>
              {prUserName ? (
                <div
                  title={prUserName}
                  className="inline-flex min-h-[36px] max-w-[180px] items-center gap-2 rounded-lg border border-line-subtle bg-surface-2 px-3 py-1.5 text-xs font-medium text-ink-secondary"
                >
                  <span
                    aria-hidden="true"
                    className="h-2 w-2 shrink-0 rounded-full bg-accent"
                  />
                  <span className="truncate">{prUserName}</span>
                </div>
              ) : null}
              {onLogout ? (
                <button
                  type="button"
                  onClick={onLogout}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-line-strong bg-surface-1 px-3.5 py-2 text-sm font-medium text-ink transition-colors duration-150 ease-[cubic-bezier(0.2,0,0,1)] hover:border-[#B91C1C]/50 hover:bg-[#FEF2F2] hover:text-[#991B1B] active:bg-[#FEE2E2]"
                >
                  <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Keluar</span>
                </button>
              ) : null}
            </>
          )}
        </div>

        {/* Mobile Hamburger Button (min 44x44px touch target) */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-controls="reqpr-mobile-navigation"
          aria-label={mobileOpen ? "Tutup menu navigasi" : "Buka menu navigasi"}
          className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-line-subtle bg-surface-1 text-ink transition-colors duration-150 ease-[cubic-bezier(0.2,0,0,1)] hover:bg-surface-2 active:bg-line-subtle/70 md:hidden"
        >
          {mobileOpen ? (
            <X className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Menu className="h-5 w-5" aria-hidden="true" />
          )}
        </button>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen ? (
        <div
          id="reqpr-mobile-navigation"
          className="border-t border-line-subtle bg-surface-1 px-4 pb-4 pt-3 md:hidden"
        >
          <nav
            aria-label={
              isPrVariant ? "Navigasi mobile Dashboard PR" : "Navigasi mobile Portal"
            }
            className="flex flex-col gap-1"
          >
            {navItems.map((item) => {
              const active = isRouteActive(pathname, item);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  onClick={() => setMobileOpen(false)}
                  className={[
                    "flex min-h-[44px] items-center rounded-lg px-3.5 py-2.5 text-sm transition-colors duration-150 ease-[cubic-bezier(0.2,0,0,1)]",
                    active
                      ? "bg-accent-soft font-semibold text-accent"
                      : "font-medium text-ink-secondary hover:bg-surface-2 hover:text-ink active:bg-line-subtle/60",
                  ].join(" ")}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="mt-3 border-t border-line-subtle pt-3">
            {!isPrVariant ? (
              <Link
                href="/pr"
                onClick={() => setMobileOpen(false)}
                className="flex min-h-[44px] w-full items-center justify-between rounded-lg border border-line-strong bg-surface-1 px-3.5 py-2.5 text-sm font-medium text-ink transition-colors duration-150 hover:bg-surface-2 active:bg-line-subtle/60"
              >
                <span>Dashboard PR</span>
                <ArrowUpRight className="h-4 w-4 text-ink-muted" aria-hidden="true" />
              </Link>
            ) : (
              <div className="flex flex-col gap-2">
                {prUserName ? (
                  <div
                    title={prUserName}
                    className="flex min-h-[44px] items-center gap-2 rounded-lg border border-line-subtle bg-surface-2 px-3.5 py-2 text-sm font-medium text-ink-secondary"
                  >
                    <span
                      aria-hidden="true"
                      className="h-2 w-2 shrink-0 rounded-full bg-accent"
                    />
                    <span className="truncate">{prUserName}</span>
                  </div>
                ) : null}
                {onLogout ? (
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      onLogout();
                    }}
                    className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg border border-[#B91C1C]/40 bg-[#FEF2F2] px-3.5 py-2.5 text-sm font-medium text-[#991B1B] transition-colors duration-150 hover:bg-[#FEE2E2] active:bg-[#FECACA]"
                  >
                    <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>Keluar</span>
                  </button>
                ) : null}
              </div>
            )}
          </div>
        </div>
      ) : null}
    </header>
  );
}
