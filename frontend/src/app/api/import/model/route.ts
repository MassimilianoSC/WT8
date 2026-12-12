import { handle } from "@/lib/api";
import { requireCurrentUser } from "@/lib/auth-v2";
import { getStoreDb } from "@/lib/store/db";
import { importModel } from "@/services/import-v2/model";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// GET /api/import/model?templateId= (PM o team leader del gestore e ADMIN, D-211) → il modello .xlsx da compilare e ricaricare (contratto §12).
export const GET = handle(async (req) => {
  const user = await requireCurrentUser();
  const file = await importModel(await getStoreDb(), user, new URL(req.url).searchParams.get("templateId"));
  return new Response(Buffer.from(file.body), {
    status: 200,
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="${file.filename}"`,
      "Cache-Control": "no-store",
    },
  });
});
