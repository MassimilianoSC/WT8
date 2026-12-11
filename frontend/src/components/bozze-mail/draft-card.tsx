"use client";
import * as React from "react";
import Link from "next/link";
import { Copy, ExternalLink } from "lucide-react";
import { toast } from "sonner";
import type { AssignDraftDTO } from "@/lib/contract";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { STATUS_LABEL, draftAsText, formatWhen, gmailComposeUrl, saveDraftOutcome } from "@/components/bozze-mail/drafts-source";

/**
 * One Assegna mail draft: recipients (To / Cc), subject and text, the
 * "Apri in Gmail" and "Copia" buttons, and the outcome (sent by hand or not,
 * recipients or text changed) that whoever assigned (or an ADMIN) records.
 */
export function DraftCard({
  draft,
  onChange,
  showPracticeLink = true,
}: {
  draft: AssignDraftDTO;
  onChange: (d: AssignDraftDTO) => void;
  showPracticeLink?: boolean;
}) {
  const to = draft.recipients.filter((r) => !r.perConoscenza);
  const cc = draft.recipients.filter((r) => r.perConoscenza);
  const open = draft.status === "DA_INVIARE";

  async function copy() {
    try {
      await navigator.clipboard.writeText(draftAsText(draft));
      toast.success("Mail copiata: incollala in Gmail");
    } catch {
      toast.error("Copia non riuscita: seleziona il testo a mano");
    }
  }

  return (
    <article className="space-y-4 border border-border bg-card p-4" data-testid={`draft-${draft.id}`}>
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-0.5">
          <p className="font-semibold">
            {draft.codiceSito} – {draft.nomeSito} <span className="font-normal text-muted-foreground">({draft.gestore})</span>
          </p>
          <p className="text-xs text-muted-foreground">
            {formatWhen(draft.createdAt)} · assegnata da {draft.actorName}
          </p>
        </div>
        <span
          className={cn(
            "border px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider",
            open ? "border-status-progress text-foreground" : "border-border text-muted-foreground"
          )}
          data-testid="draft-status"
        >
          {STATUS_LABEL[draft.status]}
        </span>
      </header>

      <dl className="grid grid-cols-[5rem_1fr] gap-x-3 gap-y-1 text-sm">
        <dt className="font-mono text-xs uppercase tracking-wider text-muted-foreground">A</dt>
        <dd data-testid="draft-to">
          {to.length ? to.map((r) => `${r.name} <${r.email}>`).join(", ") : <span className="text-muted-foreground">Nessun destinatario</span>}
        </dd>
        {cc.length > 0 && (
          <>
            <dt className="font-mono text-xs uppercase tracking-wider text-muted-foreground">Cc</dt>
            <dd data-testid="draft-cc">
              {cc.map((r) => `${r.name} <${r.email}>`).join(", ")} <span className="text-muted-foreground">(per conoscenza)</span>
            </dd>
          </>
        )}
        <dt className="font-mono text-xs uppercase tracking-wider text-muted-foreground">Oggetto</dt>
        <dd>{draft.subject}</dd>
      </dl>

      <pre className="whitespace-pre-wrap border-l-2 border-border pl-3 font-sans text-sm" data-testid="draft-body">
        {draft.body}
      </pre>

      <div className="flex flex-wrap gap-2">
        <Button asChild={draft.recipients.length > 0} disabled={draft.recipients.length === 0} data-testid="draft-gmail">
          {draft.recipients.length > 0 ? (
            <a href={gmailComposeUrl(draft)} target="_blank" rel="noopener noreferrer">
              <ExternalLink className="h-4 w-4" /> Apri in Gmail
            </a>
          ) : (
            <span>Apri in Gmail</span>
          )}
        </Button>
        <Button variant="outline" onClick={() => void copy()} data-testid="draft-copy">
          <Copy className="h-4 w-4" /> Copia
        </Button>
        {showPracticeLink && (
          <Button variant="ghost" asChild>
            <Link href={`/pratiche/${encodeURIComponent(draft.practiceId)}`}>Apri la pratica</Link>
          </Button>
        )}
      </div>

      <Outcome draft={draft} onChange={onChange} />
    </article>
  );
}

function Outcome({ draft, onChange }: { draft: AssignDraftDTO; onChange: (d: AssignDraftDTO) => void }) {
  const [editing, setEditing] = React.useState(draft.status === "DA_INVIARE");
  const [sent, setSent] = React.useState(draft.status !== "NON_INVIATA");
  const [recipientsChanged, setRecipientsChanged] = React.useState(draft.recipientsChanged === true);
  const [textChanged, setTextChanged] = React.useState(draft.textChanged === true);
  const [comment, setComment] = React.useState(draft.comment ?? "");
  const [busy, setBusy] = React.useState(false);

  if (!draft.canClose && draft.status === "DA_INVIARE") {
    return <p className="text-xs text-muted-foreground">L&apos;esito lo segna {draft.actorName} (o un amministratore).</p>;
  }

  if (!editing || !draft.canClose) {
    return (
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3 text-sm" data-testid="draft-outcome">
        <p>
          <strong>{STATUS_LABEL[draft.status]}</strong>
          {draft.closedAt && ` il ${formatWhen(draft.closedAt)}${draft.closedByName ? ` da ${draft.closedByName}` : ""}`}
          {draft.status === "INVIATA" && (
            <>
              {" · destinatari "}
              {draft.recipientsChanged ? <strong>cambiati</strong> : "invariati"}
              {" · testo "}
              {draft.textChanged ? <strong>cambiato</strong> : "invariato"}
            </>
          )}
          {draft.comment && <span className="block text-muted-foreground">{draft.comment}</span>}
        </p>
        {draft.canClose && (
          <Button variant="outline" size="sm" onClick={() => setEditing(true)} data-testid="draft-edit-outcome">
            Correggi l&apos;esito
          </Button>
        )}
      </div>
    );
  }

  async function save() {
    setBusy(true);
    try {
      const updated = await saveDraftOutcome(draft.id, {
        status: sent ? "INVIATA" : "NON_INVIATA",
        ...(sent ? { recipientsChanged, textChanged } : {}),
        ...(comment.trim() ? { comment: comment.trim() } : {}),
      });
      toast.success("Esito salvato");
      setEditing(false);
      onChange(updated);
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <fieldset className="space-y-3 border-t border-border pt-3" data-testid="draft-outcome-form">
      <legend className="sr-only">Esito della mail</legend>
      <div className="flex flex-wrap gap-2">
        <Button variant={sent ? "default" : "outline"} size="sm" onClick={() => setSent(true)} aria-pressed={sent} data-testid="draft-sent">
          L&apos;ho inviata
        </Button>
        <Button variant={!sent ? "default" : "outline"} size="sm" onClick={() => setSent(false)} aria-pressed={!sent} data-testid="draft-not-sent">
          Non l&apos;ho inviata
        </Button>
      </div>
      {sent && (
        <div className="space-y-1.5 text-sm">
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={recipientsChanged} onChange={(e) => setRecipientsChanged(e.target.checked)} className="h-4 w-4" data-testid="draft-recipients-changed" />
            Ho dovuto cambiare i destinatari (qualcuno mancava o era di troppo)
          </label>
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={textChanged} onChange={(e) => setTextChanged(e.target.checked)} className="h-4 w-4" data-testid="draft-text-changed" />
            Ho dovuto cambiare il testo
          </label>
        </div>
      )}
      <div className="space-y-1.5">
        <Label htmlFor={`draft-comment-${draft.id}`}>Commento (facoltativo): cosa hai cambiato o perché non l&apos;hai inviata</Label>
        <Textarea id={`draft-comment-${draft.id}`} rows={2} value={comment} onChange={(e) => setComment(e.target.value)} maxLength={2000} data-testid="draft-comment" />
      </div>
      <Button onClick={() => void save()} disabled={busy} data-testid="draft-save-outcome">
        Salva l&apos;esito
      </Button>
    </fieldset>
  );
}
