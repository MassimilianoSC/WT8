"use client";
import * as React from "react";
import Link from "next/link";
import type { AssignDraftDTO } from "@/lib/contract";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { DraftCard } from "@/components/bozze-mail/draft-card";

/** Shown right after an Assegna in draft mode: the mail to send by hand from Gmail. */
export function DraftDialog({ draft, onClose }: { draft: AssignDraftDTO | null; onClose: () => void }) {
  const [current, setCurrent] = React.useState(draft);
  React.useEffect(() => setCurrent(draft), [draft]);

  return (
    <Dialog open={current !== null} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto" data-testid="draft-dialog">
        <DialogHeader>
          <DialogTitle>Bozza della mail</DialogTitle>
          <DialogDescription>
            In questo periodo di prova la mail dell&apos;Assegna non parte da sola: aprila in Gmail, inviala e poi segna
            l&apos;esito. La ritrovi sempre in{" "}
            <Link href="/bozze-mail" className="underline underline-offset-2">
              Bozze mail
            </Link>
            .
          </DialogDescription>
        </DialogHeader>
        {current && <DraftCard draft={current} onChange={setCurrent} showPracticeLink={false} />}
      </DialogContent>
    </Dialog>
  );
}
