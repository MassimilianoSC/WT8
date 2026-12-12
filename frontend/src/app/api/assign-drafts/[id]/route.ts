import { handle, json, parseBody } from "@/lib/api";
import { requireCurrentUser } from "@/lib/auth-v2";
import { getStoreDb } from "@/lib/store/db";
import { assignDraftCloseRequestSchema } from "@/lib/validators";
import { closeAssignDraft } from "@/services/assign-drafts";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// PATCH /api/assign-drafts/{id} { status; recipientsChanged?; textChanged?; comment? } → AssignDraftDTO
// (chi ha assegnato e l'ADMIN; 403 gli altri, 404 se non esiste).
export const PATCH = handle(async (req, { params }) => {
  const user = await requireCurrentUser();
  const body = await parseBody(req, assignDraftCloseRequestSchema);
  return json(await closeAssignDraft(await getStoreDb(), user, params.id, body));
});
