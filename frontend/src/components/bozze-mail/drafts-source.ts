import { apiFetch } from "@/lib/client";
import type { AssignDraftCloseRequest, AssignDraftDTO, AssignDraftListResponse, AssignDraftStatus } from "@/lib/contract";

/**
 * Drafts of the Assegna mails (December 2026 trial, PH_ASSEGNA_BOZZE): the
 * mail is not sent automatically; whoever assigned opens it in Gmail (the
 * company uses Google Workspace), sends it and records the outcome.
 */

export async function loadAssignDrafts(
  opts: { practiceId?: string; status?: AssignDraftStatus; mine?: boolean; limit?: number } = {}
): Promise<AssignDraftListResponse> {
  const params = new URLSearchParams();
  if (opts.practiceId) params.set("practiceId", opts.practiceId);
  if (opts.status) params.set("status", opts.status);
  if (opts.mine) params.set("mine", "true");
  if (opts.limit) params.set("limit", String(opts.limit));
  const qs = params.toString();
  return apiFetch<AssignDraftListResponse>(`/api/assign-drafts${qs ? `?${qs}` : ""}`);
}

/** The draft created by the Assegna that produced `revision` (null if missing, e.g. switch turned off meanwhile). */
export async function findDraftOfRevision(practiceId: string, revision: number): Promise<AssignDraftDTO | null> {
  const res = await loadAssignDrafts({ practiceId, limit: 20 });
  return res.items.find((d) => d.revision === revision) ?? null;
}

export async function saveDraftOutcome(id: string, req: AssignDraftCloseRequest): Promise<AssignDraftDTO> {
  return apiFetch<AssignDraftDTO>(`/api/assign-drafts/${encodeURIComponent(id)}`, { method: "PATCH", body: JSON.stringify(req) });
}

const direct = (d: AssignDraftDTO) => d.recipients.filter((r) => !r.perConoscenza).map((r) => r.email);
const cc = (d: AssignDraftDTO) => d.recipients.filter((r) => r.perConoscenza).map((r) => r.email);

/**
 * Gmail compose window already filled in (To, Cc, subject, body). Values are
 * percent-encoded (spaces as %20, never "+", which Gmail would keep).
 */
export function gmailComposeUrl(d: AssignDraftDTO): string {
  const parts: Array<[string, string]> = [
    ["view", "cm"],
    ["fs", "1"],
    ["to", direct(d).join(",")],
  ];
  const copy = cc(d);
  if (copy.length) parts.push(["cc", copy.join(",")]);
  parts.push(["su", d.subject], ["body", d.body]);
  return `https://mail.google.com/mail/?${parts.map(([k, v]) => `${k}=${encodeURIComponent(v)}`).join("&")}`;
}

/** The whole mail as text, for "Copia" (fallback when Gmail does not open). */
export function draftAsText(d: AssignDraftDTO): string {
  const lines = [`A: ${direct(d).join(", ")}`];
  const copy = cc(d);
  if (copy.length) lines.push(`Cc: ${copy.join(", ")}`);
  lines.push(`Oggetto: ${d.subject}`, "", d.body);
  return lines.join("\n");
}

const WHEN = new Intl.DateTimeFormat("it-IT", {
  timeZone: "Europe/Rome",
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

export function formatWhen(iso: string): string {
  return WHEN.format(new Date(iso));
}

export const STATUS_LABEL: Record<AssignDraftStatus, string> = {
  DA_INVIARE: "Da inviare",
  INVIATA: "Inviata a mano",
  NON_INVIATA: "Non inviata",
};
