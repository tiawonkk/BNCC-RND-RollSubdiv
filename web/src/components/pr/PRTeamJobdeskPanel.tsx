"use client";

import { Check, Users } from "lucide-react";
import { PR_TEAM_MEMBERS } from "@/lib/constants";
import type { DesignRequest, PicWorkloadStat } from "@/types/reqpr";

interface PRTeamJobdeskPanelProps {
  requests?: DesignRequest[];
  picStats?: PicWorkloadStat[];
  onSelectMember?: (memberName: string) => void;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "PR";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

export function PRTeamJobdeskPanel({
  requests,
  picStats,
  onSelectMember,
}: PRTeamJobdeskPanelProps) {
  const workloadByName = new Map<string, { active: number; completed: number }>();

  if (requests && requests.length > 0) {
    for (const req of requests) {
      const pic = req.picDesigner.trim();
      if (!pic) continue;
      const current = workloadByName.get(pic) ?? { active: 0, completed: 0 };
      if (req.status === "Selesai") {
        current.completed += 1;
      } else {
        current.active += 1;
      }
      workloadByName.set(pic, current);
    }
  } else if (picStats && picStats.length > 0) {
    for (const stat of picStats) {
      const pic = stat.picDesigner.trim();
      if (!pic) continue;
      workloadByName.set(pic, {
        active: stat.activeCount,
        completed: stat.completedCount,
      });
    }
  }

  const totalActive = PR_TEAM_MEMBERS.reduce(
    (sum, member) => sum + (workloadByName.get(member.name)?.active ?? 0),
    0
  );
  const totalCapacity = PR_TEAM_MEMBERS.reduce(
    (sum, member) => sum + member.capacityTarget,
    0
  );

  return (
    <section
      id="tim-jobdesk-pr"
      aria-labelledby="pr-team-jobdesk-heading"
      className="space-y-4"
    >
      {/* Header Seksi */}
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span
            className="flex h-8 w-8 items-center justify-center rounded-xl bg-ink text-[#D9F99D]"
            aria-hidden="true"
          >
            <Users className="h-4 w-4" />
          </span>
          <div>
            <h2
              id="pr-team-jobdesk-heading"
              className="text-sm font-semibold tracking-[-0.015em] text-ink"
            >
              Tim &amp; Jobdesk PR
            </h2>
            <p className="text-xs text-ink-muted">
              Pembagian tanggung jawab, spesialisasi media, dan beban aktif tiap desainer.
            </p>
          </div>
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#D9F99D] px-3 py-1 text-xs font-medium text-[#1A2E05] tabular-nums">
          <span>{PR_TEAM_MEMBERS.length} anggota</span>
          <span aria-hidden="true">·</span>
          <span>
            {totalActive}/{totalCapacity} slot aktif
          </span>
        </span>
      </header>

      {/* Grid Kartu Anggota Tim PR */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {PR_TEAM_MEMBERS.map((member, index) => {
          const load = workloadByName.get(member.name) ?? {
            active: 0,
            completed: 0,
          };
          const isOverCapacity = load.active >= member.capacityTarget;
          const isLead = index === 0;

          return (
            <article
              key={member.id}
              className="flex flex-col justify-between rounded-2xl border border-line-subtle bg-white p-5 shadow-[0_1px_2px_rgba(17,24,39,0.04)] transition-colors duration-150 hover:border-line-strong"
            >
              <div className="space-y-4">
                {/* Identitas Anggota + Beban Live */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <span
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-xs font-bold tracking-tight ${
                        isLead
                          ? "bg-ink text-[#D9F99D]"
                          : "border border-line-subtle bg-canvas text-ink"
                      }`}
                      aria-hidden="true"
                    >
                      {getInitials(member.name)}
                    </span>

                    <div className="min-w-0">
                      <h3 className="truncate text-sm font-semibold tracking-[-0.01em] text-ink">
                        {member.name}
                      </h3>
                      <p className="truncate text-xs text-ink-muted">
                        {member.role}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`inline-flex shrink-0 items-center rounded-full px-2.5 py-1 text-[11px] font-medium tabular-nums ${
                      isOverCapacity
                        ? "bg-[#FEF3C7] text-[#92400E]"
                        : load.active > 0
                          ? "bg-[#D9F99D] text-[#1A2E05]"
                          : "bg-canvas text-ink-secondary"
                    }`}
                  >
                    {load.active} aktif · {load.completed} selesai
                  </span>
                </div>

                {/* Pill Spesialisasi Media */}
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center rounded-full border border-line-subtle bg-surface-2 px-2.5 py-1 text-[11px] font-medium text-ink-secondary">
                    {member.specialization}
                  </span>
                  <span className="text-[11px] text-ink-muted tabular-nums">
                    Kapasitas maks. {member.capacityTarget} tiket
                  </span>
                </div>

                {/* Daftar Jobdesk Utama */}
                <div className="space-y-2 border-t border-line-subtle pt-3.5">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.04em] text-ink-muted">
                    Jobdesk Utama
                  </p>
                  <ul className="space-y-1.5">
                    {member.jobdesk.map((task) => (
                      <li
                        key={task}
                        className="flex items-start gap-2 text-xs leading-relaxed text-ink-secondary"
                      >
                        <Check
                          className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#4D7C0F]"
                          aria-hidden="true"
                        />
                        <span>{task}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Aksi Filter Opsional (saat ditampilkan di /pr) */}
              {onSelectMember ? (
                <div className="mt-4 flex justify-end border-t border-line-subtle pt-3">
                  <button
                    type="button"
                    onClick={() => onSelectMember(member.name)}
                    className="inline-flex min-h-[34px] items-center rounded-full border border-line-subtle bg-white px-3.5 text-xs font-medium text-ink-secondary transition-colors duration-150 hover:border-ink hover:bg-ink hover:text-white"
                  >
                    Lihat tiket PIC ini
                  </button>
                </div>
              ) : null}
            </article>
          );
        })}
      </div>
    </section>
  );
}
