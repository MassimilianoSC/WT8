import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { PageHeader } from "@/components/layout/page-header";
import { MissingUser } from "@/components/me/missing-user";
import { resolvePageUser } from "@/components/me/resolve-page-user";
import { importTemplates } from "@/components/me/me-derive";
import { ImportWizard } from "@/components/import/import-wizard";

export const metadata = { title: "Import — WT8" };

/** Import of a client's workbook (§12, D-49): PMs and team leaders of the client, and ADMIN (D-211). */
export default async function Page() {
  const session = await auth();
  if (!session?.user) redirect("/login");
  const { state, me } = await resolvePageUser();
  if (!me) return <MissingUser state={state} />;
  const allowed = importTemplates(me);
  if (allowed.length === 0) redirect("/pratiche");

  return (
    <div className="space-y-6" data-testid="config-import-page">
      <PageHeader title="Import" description="Carica il file Excel di un gestore: vedi cosa succederebbe, poi confermi." />
      <ImportWizard allowed={allowed} />
    </div>
  );
}
