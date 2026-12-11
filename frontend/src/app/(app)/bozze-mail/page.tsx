import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { PageHeader } from "@/components/layout/page-header";
import { MissingUser } from "@/components/me/missing-user";
import { resolvePageUser } from "@/components/me/resolve-page-user";
import { DraftsPage } from "@/components/bozze-mail/drafts-page";

export const metadata = { title: "Bozze mail — WT8" };

/**
 * Assegna mail drafts (December 2026 trial, PH_ASSEGNA_BOZZE). Every user reads them. The menu entry shows only
 * with the switch on, but the page stays reachable afterwards, so the drafts can still be reviewed.
 */
export default async function Page() {
  const session = await auth();
  if (!session?.user) redirect("/login");
  const { state, me } = await resolvePageUser();
  if (!me) return <MissingUser state={state} />;

  return (
    <div className="space-y-6" data-testid="bozze-mail-page">
      <PageHeader
        title="Bozze mail"
        description="Prova dell'invio delle mail dell'Assegna: la mail non parte da sola, chi ha assegnato la invia da Gmail e segna l'esito. A fine prova i conteggi dicono se riattivare l'invio automatico."
      />
      <DraftsPage />
    </div>
  );
}
