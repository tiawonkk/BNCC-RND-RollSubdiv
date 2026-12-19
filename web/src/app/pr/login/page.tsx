"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  Check,
  ChevronDown,
  Eye,
  EyeOff,
  Loader2,
} from "lucide-react";
import { Footer, Navbar } from "@/components/shared";
import { DUMMY_PR_CREDENTIALS } from "@/lib/constants";
import type { PRSessionUser } from "@/types/reqpr";

type LoginTab = "accessCode" | "email";

interface AuthMeResponse {
  authenticated: boolean;
  user: PRSessionUser | null;
}

interface LoginResponse {
  user?: PRSessionUser;
  error?: string;
}

export default function PrLoginPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<LoginTab>("accessCode");
  const [accessCode, setAccessCode] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showSecret, setShowSecret] = useState(false);
  const [showDemoInfo, setShowDemoInfo] = useState(false);

  const [isCheckingSession, setIsCheckingSession] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [demoFilledNotice, setDemoFilledNotice] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function checkExistingSession() {
      try {
        const response = await fetch("/api/auth/me", {
          method: "GET",
          credentials: "same-origin",
          cache: "no-store",
        });
        if (!response.ok) return;
        const data = (await response.json()) as AuthMeResponse;
        if (active && data.authenticated && data.user) {
          router.replace("/pr");
          return;
        }
      } catch {
        // Biarkan halaman login tetap tampil jika pengecekan sesi gagal
      } finally {
        if (active) {
          setIsCheckingSession(false);
        }
      }
    }
    void checkExistingSession();
    return () => {
      active = false;
    };
  }, [router]);

  function handleTabChange(nextTab: LoginTab) {
    setActiveTab(nextTab);
    setErrorMessage(null);
    setDemoFilledNotice(null);
    setShowSecret(false);
  }

  function handleFillDemoCredentials() {
    setErrorMessage(null);
    if (activeTab === "accessCode") {
      setAccessCode(DUMMY_PR_CREDENTIALS.accessCode);
      setDemoFilledNotice("Kode akses demo terisi.");
    } else {
      setEmail(DUMMY_PR_CREDENTIALS.email);
      setPassword(DUMMY_PR_CREDENTIALS.password);
      setDemoFilledNotice("Email dan kata sandi demo terisi.");
    }
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);
    setDemoFilledNotice(null);

    if (activeTab === "accessCode") {
      if (!accessCode.trim()) {
        setErrorMessage("Kode akses Tim PR wajib diisi.");
        return;
      }
    } else {
      if (!email.trim() || !password.trim()) {
        setErrorMessage("Email dan kata sandi wajib diisi.");
        return;
      }
    }

    setIsSubmitting(true);
    try {
      const payload =
        activeTab === "accessCode"
          ? { accessCode: accessCode.trim() }
          : { email: email.trim(), password };

      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify(payload),
      });

      const result = (await response.json().catch(() => ({}))) as LoginResponse;

      if (!response.ok) {
        setErrorMessage(
          result.error ||
            "Kredensial tidak valid. Periksa kembali kode akses atau email PR."
        );
        return;
      }

      router.replace("/pr");
      router.refresh();
    } catch {
      setErrorMessage("Gagal terhubung ke server autentikasi. Coba lagi.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink">
      <Navbar variant="portal" />

      <main className="flex flex-1 items-center justify-center px-4 py-12 sm:px-6 sm:py-16">
        <div className="w-full max-w-sm space-y-5">
          <section
            aria-labelledby="pr-login-heading"
            className="rounded-2xl border border-line-subtle bg-white p-6 shadow-[0_1px_2px_rgba(17,24,39,0.04)] sm:p-7"
          >
            <header className="space-y-1">
              <span className="inline-flex items-center rounded-full bg-[#D9F99D] px-2.5 py-0.5 text-[11px] font-medium text-[#1A2E05]">
                Workspace Internal PR
              </span>
              <h1
                id="pr-login-heading"
                className="pt-1 text-xl font-semibold tracking-[-0.02em] text-ink"
              >
                Masuk Tim PR
              </h1>
              <p className="text-xs text-ink-muted">
                Kelola antrean, penugasan desainer, dan outbox email.
              </p>
            </header>

            {isCheckingSession ? (
              <div
                className="flex min-h-[200px] flex-col items-center justify-center gap-2.5 py-8 text-xs text-ink-muted"
                aria-live="polite"
              >
                <Loader2
                  className="h-4 w-4 animate-spin text-ink-secondary"
                  aria-hidden="true"
                />
                <span>Memeriksa sesi...</span>
              </div>
            ) : (
              <div className="mt-6 space-y-5">
                {/* Tab Pill Metode Masuk */}
                <div
                  role="tablist"
                  aria-label="Metode masuk Tim PR"
                  className="grid grid-cols-2 gap-1 rounded-full border border-line-subtle bg-canvas p-1"
                >
                  <button
                    type="button"
                    role="tab"
                    id="tab-access-code"
                    aria-selected={activeTab === "accessCode"}
                    aria-controls="panel-access-code"
                    onClick={() => handleTabChange("accessCode")}
                    className={`inline-flex min-h-[38px] items-center justify-center rounded-full px-3 text-xs font-medium transition-colors duration-150 ${
                      activeTab === "accessCode"
                        ? "bg-ink text-white"
                        : "text-ink-muted hover:text-ink"
                    }`}
                  >
                    Kode Akses
                  </button>
                  <button
                    type="button"
                    role="tab"
                    id="tab-email-pr"
                    aria-selected={activeTab === "email"}
                    aria-controls="panel-email-pr"
                    onClick={() => handleTabChange("email")}
                    className={`inline-flex min-h-[38px] items-center justify-center rounded-full px-3 text-xs font-medium transition-colors duration-150 ${
                      activeTab === "email"
                        ? "bg-ink text-white"
                        : "text-ink-muted hover:text-ink"
                    }`}
                  >
                    Email PR
                  </button>
                </div>

                {/* Error inline */}
                {errorMessage ? (
                  <div
                    role="alert"
                    className="flex items-start gap-2 rounded-xl border border-[#EF4444]/35 bg-[#FEF2F2] px-3 py-2.5 text-xs text-[#991B1B]"
                  >
                    <AlertCircle
                      className="mt-0.5 h-3.5 w-3.5 shrink-0"
                      aria-hidden="true"
                    />
                    <span>{errorMessage}</span>
                  </div>
                ) : null}

                {/* Notice isi demo */}
                {demoFilledNotice && !errorMessage ? (
                  <div
                    role="status"
                    aria-live="polite"
                    className="flex items-center gap-2 rounded-xl border border-[#84CC16]/35 bg-[#D9F99D]/35 px-3 py-2 text-xs font-medium text-[#1A2E05]"
                  >
                    <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{demoFilledNotice}</span>
                  </div>
                ) : null}

                <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                  {activeTab === "accessCode" ? (
                    <div
                      id="panel-access-code"
                      role="tabpanel"
                      aria-labelledby="tab-access-code"
                      className="space-y-1.5"
                    >
                      <label
                        htmlFor="pr-access-code"
                        className="block text-xs font-medium text-ink-secondary"
                      >
                        Kode Akses
                      </label>
                      <div className="relative">
                        <input
                          id="pr-access-code"
                          name="accessCode"
                          type={showSecret ? "text" : "password"}
                          autoComplete="off"
                          value={accessCode}
                          onChange={(e) => {
                            setAccessCode(e.target.value);
                            if (errorMessage) setErrorMessage(null);
                          }}
                          disabled={isSubmitting}
                          placeholder="PR-CLUSTER1-2026"
                          className="min-h-[42px] w-full rounded-xl border border-line-subtle bg-white px-3.5 pr-10 font-mono text-sm text-ink placeholder:font-sans placeholder:text-ink-muted transition-colors duration-150 hover:border-line-strong focus:border-accent disabled:bg-surface-2"
                        />
                        <button
                          type="button"
                          onClick={() => setShowSecret((prev) => !prev)}
                          aria-label={
                            showSecret
                              ? "Sembunyikan kode akses"
                              : "Tampilkan kode akses"
                          }
                          className="absolute right-0.5 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-xl text-ink-muted transition-colors hover:text-ink"
                        >
                          {showSecret ? (
                            <EyeOff className="h-4 w-4" aria-hidden="true" />
                          ) : (
                            <Eye className="h-4 w-4" aria-hidden="true" />
                          )}
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div
                      id="panel-email-pr"
                      role="tabpanel"
                      aria-labelledby="tab-email-pr"
                      className="space-y-3.5"
                    >
                      <div className="space-y-1.5">
                        <label
                          htmlFor="pr-email"
                          className="block text-xs font-medium text-ink-secondary"
                        >
                          Email PR
                        </label>
                        <input
                          id="pr-email"
                          name="email"
                          type="email"
                          autoComplete="email"
                          value={email}
                          onChange={(e) => {
                            setEmail(e.target.value);
                            if (errorMessage) setErrorMessage(null);
                          }}
                          disabled={isSubmitting}
                          placeholder="pr@reqpr.local"
                          className="min-h-[42px] w-full rounded-xl border border-line-subtle bg-white px-3.5 text-sm text-ink placeholder:text-ink-muted transition-colors duration-150 hover:border-line-strong focus:border-accent disabled:bg-surface-2"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label
                          htmlFor="pr-password"
                          className="block text-xs font-medium text-ink-secondary"
                        >
                          Kata Sandi
                        </label>
                        <div className="relative">
                          <input
                            id="pr-password"
                            name="password"
                            type={showSecret ? "text" : "password"}
                            autoComplete="current-password"
                            value={password}
                            onChange={(e) => {
                              setPassword(e.target.value);
                              if (errorMessage) setErrorMessage(null);
                            }}
                            disabled={isSubmitting}
                            placeholder="Masukkan kata sandi"
                            className="min-h-[42px] w-full rounded-xl border border-line-subtle bg-white px-3.5 pr-10 text-sm text-ink placeholder:text-ink-muted transition-colors duration-150 hover:border-line-strong focus:border-accent disabled:bg-surface-2"
                          />
                          <button
                            type="button"
                            onClick={() => setShowSecret((prev) => !prev)}
                            aria-label={
                              showSecret
                                ? "Sembunyikan kata sandi"
                                : "Tampilkan kata sandi"
                            }
                            className="absolute right-0.5 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-xl text-ink-muted transition-colors hover:text-ink"
                          >
                            {showSecret ? (
                              <EyeOff className="h-4 w-4" aria-hidden="true" />
                            ) : (
                              <Eye className="h-4 w-4" aria-hidden="true" />
                            )}
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full bg-ink px-4 text-sm font-medium text-white transition-colors duration-150 hover:bg-neutral-800 active:translate-y-[0.5px] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2
                          className="h-4 w-4 animate-spin"
                          aria-hidden="true"
                        />
                        <span>Memverifikasi...</span>
                      </>
                    ) : (
                      <span>Masuk</span>
                    )}
                  </button>
                </form>

                {/* Aksi Demo & Progressive Disclosure Info Kredensial (Tertutup Default) */}
                <div className="border-t border-line-subtle pt-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={handleFillDemoCredentials}
                      disabled={isSubmitting}
                      className="inline-flex min-h-[36px] items-center rounded-full border border-line-subtle bg-canvas px-3 text-xs font-medium text-ink transition-colors hover:border-line-strong disabled:opacity-50"
                    >
                      Isi Kredensial Demo
                    </button>

                    <button
                      type="button"
                      onClick={() => setShowDemoInfo((prev) => !prev)}
                      aria-expanded={showDemoInfo}
                      aria-controls="demo-credentials-info"
                      className="inline-flex min-h-[36px] items-center gap-1 text-xs text-ink-muted transition-colors hover:text-ink"
                    >
                      <span>Info akun</span>
                      <ChevronDown
                        className={`h-3.5 w-3.5 transition-transform duration-150 ${
                          showDemoInfo ? "rotate-180" : ""
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                  </div>

                  {showDemoInfo ? (
                    <dl
                      id="demo-credentials-info"
                      className="mt-3 space-y-1.5 rounded-xl border border-line-subtle bg-surface-2 p-3 text-xs"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <dt className="text-ink-muted">Kode Akses</dt>
                        <dd className="font-mono text-ink tabular-nums">
                          {DUMMY_PR_CREDENTIALS.accessCode}
                        </dd>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <dt className="text-ink-muted">Email PR</dt>
                        <dd className="font-mono text-ink">
                          {DUMMY_PR_CREDENTIALS.email}
                        </dd>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <dt className="text-ink-muted">Kata Sandi</dt>
                        <dd className="font-mono text-ink tabular-nums">
                          {DUMMY_PR_CREDENTIALS.password}
                        </dd>
                      </div>
                    </dl>
                  ) : null}
                </div>
              </div>
            )}
          </section>

          <div className="text-center">
            <Link
              href="/"
              className="inline-flex min-h-[40px] items-center gap-1.5 text-xs text-ink-muted transition-colors hover:text-ink"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Kembali ke Portal Pemohon</span>
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
