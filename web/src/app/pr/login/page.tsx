"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  Check,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
  Sparkles,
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
      setDemoFilledNotice(
        "Kode akses demo terisi. Klik tombol masuk untuk melanjutkan ke dashboard."
      );
    } else {
      setEmail(DUMMY_PR_CREDENTIALS.email);
      setPassword(DUMMY_PR_CREDENTIALS.password);
      setDemoFilledNotice(
        "Email dan kata sandi akun demo terisi. Klik tombol masuk untuk melanjutkan."
      );
    }
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);
    setDemoFilledNotice(null);

    if (activeTab === "accessCode") {
      if (!accessCode.trim()) {
        setErrorMessage("Kode akses internal Tim PR wajib diisi.");
        return;
      }
    } else {
      if (!email.trim() || !password.trim()) {
        setErrorMessage("Email dan kata sandi akun PR wajib diisi.");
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
            "Kredensial tidak valid. Periksa kembali kode akses atau akun email PR Anda."
        );
        return;
      }

      router.replace("/pr");
      router.refresh();
    } catch {
      setErrorMessage(
        "Tidak dapat terhubung ke server autentikasi. Coba beberapa saat lagi."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink">
      <Navbar variant="portal" />

      <main className="flex flex-1 items-center justify-center px-4 py-10 sm:px-6 lg:px-8">
        <div className="w-full max-w-[480px] space-y-6">
          {/* Tautan kembali ke portal publik */}
          <div className="flex items-center justify-between">
            <Link
              href="/"
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg px-2 text-sm font-medium text-ink-secondary transition-colors duration-150 hover:bg-surface-2 hover:text-ink"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Kembali ke Portal Pengajuan</span>
            </Link>
            <span className="inline-flex items-center gap-1.5 rounded-md border border-line-subtle bg-surface-1 px-2.5 py-1 text-xs font-medium text-ink-muted">
              <Lock className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
              Area Internal PR
            </span>
          </div>

          {/* Kartu Gerbang Akses */}
          <section
            aria-labelledby="pr-login-heading"
            className="rounded-xl border border-line-subtle bg-surface-1 p-6 shadow-sm sm:p-8"
          >
            <header className="space-y-2 border-b border-line-subtle pb-5">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-accent">
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                <span>Gerbang Akses Tim Public Relations</span>
              </div>
              <h1
                id="pr-login-heading"
                className="text-2xl font-bold tracking-[-0.02em] text-ink"
              >
                Masuk Dashboard Antrean PR
              </h1>
              <p className="text-sm leading-relaxed text-ink-muted">
                Akses khusus koordinator dan desainer PR untuk meninjau brief,
                melakukan ACC, menugaskan PIC, dan menautkan hasil akhir Google
                Drive.
              </p>
            </header>

            {isCheckingSession ? (
              <div
                className="flex min-h-[240px] flex-col items-center justify-center gap-3 py-8 text-sm text-ink-muted"
                aria-live="polite"
              >
                <Loader2
                  className="h-5 w-5 animate-spin text-accent"
                  aria-hidden="true"
                />
                <span>Memeriksa sesi login Tim PR...</span>
              </div>
            ) : (
              <div className="mt-6 space-y-5">
                {/* 2 Tab Mode Masuk */}
                <div
                  role="tablist"
                  aria-label="Metode autentikasi Tim PR"
                  className="grid grid-cols-2 gap-1.5 rounded-lg border border-line-subtle bg-surface-2 p-1"
                >
                  <button
                    type="button"
                    role="tab"
                    id="tab-access-code"
                    aria-selected={activeTab === "accessCode"}
                    aria-controls="panel-access-code"
                    onClick={() => handleTabChange("accessCode")}
                    className={`inline-flex min-h-[40px] items-center justify-center gap-2 rounded-md px-3 text-sm font-medium transition-colors duration-150 ${
                      activeTab === "accessCode"
                        ? "bg-surface-1 text-ink shadow-sm ring-1 ring-line-subtle"
                        : "text-ink-muted hover:text-ink"
                    }`}
                  >
                    <KeyRound className="h-4 w-4" aria-hidden="true" />
                    <span>Kode Akses Internal</span>
                  </button>
                  <button
                    type="button"
                    role="tab"
                    id="tab-email-pr"
                    aria-selected={activeTab === "email"}
                    aria-controls="panel-email-pr"
                    onClick={() => handleTabChange("email")}
                    className={`inline-flex min-h-[40px] items-center justify-center gap-2 rounded-md px-3 text-sm font-medium transition-colors duration-150 ${
                      activeTab === "email"
                        ? "bg-surface-1 text-ink shadow-sm ring-1 ring-line-subtle"
                        : "text-ink-muted hover:text-ink"
                    }`}
                  >
                    <Mail className="h-4 w-4" aria-hidden="true" />
                    <span>Akun Email PR</span>
                  </button>
                </div>

                {/* Error inline */}
                {errorMessage && (
                  <div
                    role="alert"
                    className="flex items-start gap-2.5 rounded-lg border border-[#EF4444]/40 bg-[#FEE2E2] px-3.5 py-3 text-sm text-[#991B1B]"
                  >
                    <AlertCircle
                      className="mt-0.5 h-4 w-4 shrink-0"
                      aria-hidden="true"
                    />
                    <span>{errorMessage}</span>
                  </div>
                )}

                {/* Notice setelah klik isi kredensial demo */}
                {demoFilledNotice && !errorMessage && (
                  <div
                    role="status"
                    aria-live="polite"
                    className="flex items-start gap-2.5 rounded-lg border border-[#22C55E]/40 bg-[#DCFCE7] px-3.5 py-2.5 text-xs font-medium text-[#166534]"
                  >
                    <Check
                      className="mt-0.5 h-4 w-4 shrink-0"
                      aria-hidden="true"
                    />
                    <span>{demoFilledNotice}</span>
                  </div>
                )}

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
                        className="block text-sm font-medium text-ink"
                      >
                        Kode Akses Internal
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
                          placeholder="Contoh: PR-CLUSTER1-2026"
                          className="min-h-[44px] w-full rounded-lg border border-line-strong bg-surface-1 px-3.5 pr-11 font-mono text-sm text-ink placeholder:font-sans placeholder:text-ink-muted/70 transition-colors duration-150 hover:border-ink-muted focus:border-accent disabled:cursor-not-allowed disabled:bg-surface-2"
                        />
                        <button
                          type="button"
                          onClick={() => setShowSecret((prev) => !prev)}
                          aria-label={
                            showSecret
                              ? "Sembunyikan kode akses"
                              : "Tampilkan kode akses"
                          }
                          className="absolute right-1 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-md text-ink-muted transition-colors hover:bg-surface-2 hover:text-ink"
                        >
                          {showSecret ? (
                            <EyeOff className="h-4 w-4" aria-hidden="true" />
                          ) : (
                            <Eye className="h-4 w-4" aria-hidden="true" />
                          )}
                        </button>
                      </div>
                      <p className="text-xs text-ink-muted">
                        Gunakan kode akses rotasi internal yang dibagikan oleh
                        Koordinator Divisi PR.
                      </p>
                    </div>
                  ) : (
                    <div
                      id="panel-email-pr"
                      role="tabpanel"
                      aria-labelledby="tab-email-pr"
                      className="space-y-4"
                    >
                      <div className="space-y-1.5">
                        <label
                          htmlFor="pr-email"
                          className="block text-sm font-medium text-ink"
                        >
                          Email Akun PR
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
                          className="min-h-[44px] w-full rounded-lg border border-line-strong bg-surface-1 px-3.5 text-sm text-ink placeholder:text-ink-muted/70 transition-colors duration-150 hover:border-ink-muted focus:border-accent disabled:cursor-not-allowed disabled:bg-surface-2"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label
                          htmlFor="pr-password"
                          className="block text-sm font-medium text-ink"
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
                            placeholder="Masukkan kata sandi akun PR"
                            className="min-h-[44px] w-full rounded-lg border border-line-strong bg-surface-1 px-3.5 pr-11 text-sm text-ink placeholder:text-ink-muted/70 transition-colors duration-150 hover:border-ink-muted focus:border-accent disabled:cursor-not-allowed disabled:bg-surface-2"
                          />
                          <button
                            type="button"
                            onClick={() => setShowSecret((prev) => !prev)}
                            aria-label={
                              showSecret
                                ? "Sembunyikan kata sandi"
                                : "Tampilkan kata sandi"
                            }
                            className="absolute right-1 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-md text-ink-muted transition-colors hover:bg-surface-2 hover:text-ink"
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
                    className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-accent px-4 py-2.5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-accent-hover active:translate-y-[0.5px] disabled:cursor-not-allowed disabled:opacity-65"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2
                          className="h-4 w-4 animate-spin"
                          aria-hidden="true"
                        />
                        <span>Memverifikasi akses...</span>
                      </>
                    ) : (
                      <span>Masuk Dashboard PR</span>
                    )}
                  </button>
                </form>

                {/* Kotak Petunjuk Kredensial Mode Dummy */}
                <aside
                  aria-label="Kredensial uji coba mode dummy"
                  className="rounded-lg border border-line-subtle bg-surface-2 p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-semibold uppercase tracking-wide text-ink-secondary">
                      Kredensial Mode Dummy (Demo / QA)
                    </span>
                    <button
                      type="button"
                      onClick={handleFillDemoCredentials}
                      disabled={isSubmitting}
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md border border-line-strong bg-surface-1 px-3 py-2 text-xs font-semibold text-accent transition-colors duration-150 hover:border-accent hover:bg-accent-soft disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Isi Kredensial Demo</span>
                    </button>
                  </div>

                  <dl className="mt-3 space-y-1.5 text-xs">
                    <div className="flex items-center justify-between gap-2 rounded-md bg-surface-1/80 px-2.5 py-1.5">
                      <dt className="text-ink-muted">Kode Akses</dt>
                      <dd className="font-mono font-medium text-ink tabular-nums">
                        {DUMMY_PR_CREDENTIALS.accessCode}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between gap-2 rounded-md bg-surface-1/80 px-2.5 py-1.5">
                      <dt className="text-ink-muted">Email PR</dt>
                      <dd className="font-mono font-medium text-ink">
                        {DUMMY_PR_CREDENTIALS.email}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between gap-2 rounded-md bg-surface-1/80 px-2.5 py-1.5">
                      <dt className="text-ink-muted">Kata Sandi</dt>
                      <dd className="font-mono font-medium text-ink tabular-nums">
                        {DUMMY_PR_CREDENTIALS.password}
                      </dd>
                    </div>
                  </dl>
                </aside>
              </div>
            )}
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
}
