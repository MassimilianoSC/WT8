"use client";
import * as React from "react";
import type { AssignDraftDTO, AssignDraftListResponse, AssignDraftStatus } from "@/lib/contract";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { LoadError, loadErrorMessage } from "@/components/layout/load-error";
import { DraftCard } from "@/components/bozze-mail/draft-card";
import { STATUS_LABEL, loadAssignDrafts } from "@/components/bozze-mail/drafts-source";

const ALL = "all";

/** Every Assegna mail draft (everyone reads them), with the counts for the end-of-trial decision. */
export function DraftsPage() {
  const [data, setData] = React.useState<AssignDraftListResponse | null>(null);
  const [status, setStatus] = React.useState<string>(ALL);
  const [mine, setMine] = React.useState(false);
  const [loadError, setLoadError] = React.useState<string | null>(null);

  const load = React.useCallback(async () => {
    setLoadError(null);
    try {
      setData(await loadAssignDrafts({ status: status === ALL ? undefined : (status as AssignDraftStatus), mine, limit: 500 }));
    } catch (e) {
      setLoadError(loadErrorMessage(e));
    }
  }, [status, mine]);

  React.useEffect(() => {
    void load();
  }, [load]);

  // An outcome saved on a card changes the counts too: reload everything.
  const onChange = React.useCallback((_: AssignDraftDTO) => void load(), [load]);

  const c = data?.counts;
  const counts: Array<[string, number | undefined]> = [
    ["Bozze", c?.total],
    ["Da inviare", c?.daInviare],
    ["Inviate a mano", c?.inviate],
    ["Non inviate", c?.nonInviate],
    ["Destinatari cambiati", c?.destinatariCambiati],
    ["Testo cambiato", c?.testoCambiato],
  ];

  return (
    <div className="space-y-6" data-testid="drafts-page">
      <dl className="grid grid-cols-2 border border-border bg-card sm:grid-cols-3 xl:grid-cols-6" data-testid="drafts-counts">
        {counts.map(([label, n]) => (
          <div key={label} className="border-b border-r border-border p-4">
            <dt className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">{label}</dt>
            <dd className="mt-1 text-2xl font-black tabular-nums">{n ?? "–"}</dd>
          </div>
        ))}
      </dl>

      <div className="flex flex-wrap items-end gap-6 border border-border bg-card p-4">
        <div className="w-48 space-y-1.5">
          <Label>Esito</Label>
          <Select value={status} onValueChange={setStatus}>
            <SelectTrigger data-testid="drafts-status">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL}>Tutte</SelectItem>
              {(Object.keys(STATUS_LABEL) as AssignDraftStatus[]).map((s) => (
                <SelectItem key={s} value={s}>
                  {STATUS_LABEL[s]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <label className="flex h-10 items-center gap-3 text-sm">
          <Switch checked={mine} onCheckedChange={setMine} data-testid="drafts-mine" />
          Solo quelle delle mie Assegna
        </label>
      </div>

      {loadError ? (
        <div className="border border-border bg-card">
          <LoadError message={loadError} onRetry={() => void load()} testId="drafts-load-error" />
        </div>
      ) : data === null ? (
        <p className="font-mono text-xs text-muted-foreground">Caricamento…</p>
      ) : data.items.length === 0 ? (
        <p className="border border-border bg-card p-4 text-sm text-muted-foreground" data-testid="drafts-empty">
          Nessuna bozza.
        </p>
      ) : (
        <div className="space-y-4">
          {data.items.map((d) => (
            <DraftCard key={d.id} draft={d} onChange={onChange} />
          ))}
        </div>
      )}
    </div>
  );
}
