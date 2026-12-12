import { handle, json } from "@/lib/api";
import { requireCurrentUser } from "@/lib/auth-v2";
import { getStoreDb } from "@/lib/store/db";
import { listAssignDrafts, parseAssignDraftQuery } from "@/services/assign-drafts";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// GET /api/assign-drafts?practiceId=&status=&mine=&limit= → AssignDraftListResponse (bozze delle mail dell'Assegna).
export const GET = handle(async (req) => {
  const user = await requireCurrentUser();
  return json(await listAssignDrafts(await getStoreDb(), user, parseAssignDraftQuery(new URL(req.url).searchParams)));
});
