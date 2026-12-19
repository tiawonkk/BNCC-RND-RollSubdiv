import nodemailer from "nodemailer";
import type { EmailTriggerStatus } from "@/types/reqpr";

export interface SendReqPrEmailParams {
  to: string;
  recipientName: string;
  ticketId: string;
  division: string;
  title: string;
  triggerStatus: EmailTriggerStatus;
  subject: string;
  bodyText: string;
  manageUrl?: string;
  gdriveResultUrl?: string;
  prNotes?: string;
}

export interface SendReqPrEmailResult {
  deliveryMode: "SMTP_SENT" | "DUMMY_LOG" | "SMTP_FAILED_FALLBACK";
  error?: string;
}

export function isSmtpConfigured(): boolean {
  return Boolean(
    process.env.SMTP_HOST?.trim() &&
      process.env.SMTP_USER?.trim() &&
      process.env.SMTP_PASS?.trim()
  );
}

export function buildManageUrl(ticketId: string, editToken: string): string {
  const base = (
    process.env.NEXT_PUBLIC_APP_URL?.trim() || "http://localhost:3000"
  ).replace(/\/+$/, "");
  return `${base}/request/kelola?id=${encodeURIComponent(ticketId)}&token=${encodeURIComponent(editToken)}`;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function getStatusBadgeColors(status: EmailTriggerStatus): {
  bg: string;
  text: string;
} {
  switch (status) {
    case "Diterima (ACC)":
      return { bg: "#DBEAFE", text: "#1E40AF" };
    case "Perlu Revisi Brief":
      return { bg: "#FEE2E2", text: "#991B1B" };
    case "Selesai":
      return { bg: "#DCFCE7", text: "#166534" };
    case "Tautan Kelola":
      return { bg: "#E0F2FE", text: "#075985" };
    case "Request Masuk":
    default:
      return { bg: "#FEF3C7", text: "#92400E" };
  }
}

function buildEmailHtml(params: SendReqPrEmailParams): string {
  const badge = getStatusBadgeColors(params.triggerStatus);
  const safeName = escapeHtml(params.recipientName);
  const safeTicketId = escapeHtml(params.ticketId);
  const safeDivision = escapeHtml(params.division);
  const safeTitle = escapeHtml(params.title);
  const safeStatus = escapeHtml(params.triggerStatus);
  const safeBody = escapeHtml(params.bodyText).replace(/\n/g, "<br />");

  const notesBlock = params.prNotes?.trim()
    ? `
      <div style="margin:16px 0;padding:12px 14px;background:#FFFBEB;border-left:4px solid #F59E0B;border-radius:6px;">
        <div style="font-size:12px;font-weight:700;color:#92400E;margin-bottom:4px;">Catatan Tim PR</div>
        <div style="font-size:14px;color:#334155;line-height:1.5;">${escapeHtml(params.prNotes.trim())}</div>
      </div>
    `
    : "";

  const manageButton = params.manageUrl
    ? `
      <div style="margin:20px 0 8px;">
        <a href="${escapeHtml(params.manageUrl)}" style="display:inline-block;padding:11px 18px;background:#0F172A;color:#FFFFFF;text-decoration:none;font-weight:600;font-size:14px;border-radius:8px;">
          Kelola / Edit Brief Mandiri
        </a>
        <p style="margin:8px 0 0;font-size:12px;color:#64748B;word-break:break-all;">
          Tautan rahasia: <a href="${escapeHtml(params.manageUrl)}" style="color:#0369A1;">${escapeHtml(params.manageUrl)}</a>
        </p>
      </div>
    `
    : "";

  const driveButton = params.gdriveResultUrl
    ? `
      <div style="margin:20px 0 8px;">
        <a href="${escapeHtml(params.gdriveResultUrl)}" style="display:inline-block;padding:11px 18px;background:#15803D;color:#FFFFFF;text-decoration:none;font-weight:600;font-size:14px;border-radius:8px;">
          Unduh Hasil Desain (Google Drive)
        </a>
        <p style="margin:8px 0 0;font-size:12px;color:#64748B;word-break:break-all;">
          ${escapeHtml(params.gdriveResultUrl)}
        </p>
      </div>
    `
    : "";

  return `<!DOCTYPE html>
<html lang="id">
<head><meta charset="utf-8" /></head>
<body style="margin:0;padding:24px;background:#F8FAFC;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#0F172A;">
  <div style="max-width:580px;margin:0 auto;background:#FFFFFF;border:1px solid #E2E8F0;border-radius:12px;overflow:hidden;">
    <div style="padding:18px 24px;background:#0F172A;color:#FFFFFF;">
      <div style="font-size:16px;font-weight:700;letter-spacing:0.2px;">ReqPR - WEB</div>
      <div style="font-size:12px;color:#CBD5E1;margin-top:2px;">Sistem Antrean Permintaan Desain Tim PR</div>
    </div>
    <div style="padding:24px;">
      <div style="margin-bottom:14px;">
        <span style="display:inline-block;padding:4px 10px;border-radius:999px;font-size:12px;font-weight:700;background:${badge.bg};color:${badge.text};">
          ${safeStatus}
        </span>
      </div>
      <p style="margin:0 0 12px;font-size:14px;line-height:1.6;">Halo <strong>${safeName}</strong>,</p>
      <p style="margin:0 0 16px;font-size:14px;line-height:1.6;color:#334155;">${safeBody}</p>
      <table style="width:100%;border-collapse:collapse;background:#F8FAFC;border:1px solid #E2E8F0;border-radius:8px;font-size:13px;">
        <tr>
          <td style="padding:8px 12px;color:#64748B;width:130px;">ID Tiket</td>
          <td style="padding:8px 12px;font-weight:700;color:#0F172A;">${safeTicketId}</td>
        </tr>
        <tr>
          <td style="padding:8px 12px;color:#64748B;border-top:1px solid #E2E8F0;">Judul Desain</td>
          <td style="padding:8px 12px;color:#0F172A;border-top:1px solid #E2E8F0;">${safeTitle}</td>
        </tr>
        <tr>
          <td style="padding:8px 12px;color:#64748B;border-top:1px solid #E2E8F0;">Divisi</td>
          <td style="padding:8px 12px;color:#0F172A;border-top:1px solid #E2E8F0;">${safeDivision}</td>
        </tr>
      </table>
      ${notesBlock}
      ${manageButton}
      ${driveButton}
    </div>
    <div style="padding:14px 24px;background:#F8FAFC;border-top:1px solid #E2E8F0;font-size:12px;color:#64748B;">
      Email otomatis dari ReqPR - WEB. Jangan bagikan tautan kelola mandiri kepada pihak lain.
    </div>
  </div>
</body>
</html>`;
}

export async function sendReqPrEmail(
  params: SendReqPrEmailParams
): Promise<SendReqPrEmailResult> {
  if (!isSmtpConfigured()) {
    return { deliveryMode: "DUMMY_LOG" };
  }

  try {
    const host = process.env.SMTP_HOST!.trim();
    const port = Number.parseInt(process.env.SMTP_PORT || "587", 10) || 587;
    const secure =
      process.env.SMTP_SECURE !== undefined
        ? process.env.SMTP_SECURE.trim().toLowerCase() === "true"
        : port === 465;
    const user = process.env.SMTP_USER!.trim();
    const pass = process.env.SMTP_PASS!.trim();
    const from = process.env.SMTP_FROM?.trim() || `"ReqPR - WEB" <${user}>`;

    const transporter = nodemailer.createTransport({
      host,
      port,
      secure,
      auth: { user, pass },
    });

    const textLines = [
      `Halo ${params.recipientName},`,
      "",
      params.bodyText,
      "",
      `ID Tiket: ${params.ticketId}`,
      `Judul: ${params.title}`,
      `Divisi: ${params.division}`,
      `Status: ${params.triggerStatus}`,
    ];
    if (params.prNotes?.trim()) {
      textLines.push(`Catatan PR: ${params.prNotes.trim()}`);
    }
    if (params.manageUrl) {
      textLines.push(`Tautan Kelola Mandiri: ${params.manageUrl}`);
    }
    if (params.gdriveResultUrl) {
      textLines.push(`Google Drive Hasil Desain: ${params.gdriveResultUrl}`);
    }

    await transporter.sendMail({
      from,
      to: params.to,
      subject: params.subject,
      text: textLines.join("\n"),
      html: buildEmailHtml(params),
    });

    return { deliveryMode: "SMTP_SENT" };
  } catch (err) {
    const errorMessage =
      err instanceof Error ? err.message : "Gagal mengirim email melalui SMTP.";
    return {
      deliveryMode: "SMTP_FAILED_FALLBACK",
      error: errorMessage,
    };
  }
}
