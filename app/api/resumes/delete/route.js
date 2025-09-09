import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { supabaseAdmin, BUCKET } from "@/lib/supabaseAdmin";

const Body = z.object({ id: z.string() });

// TODO: real auth
function getUserId() { return "demo-user"; }

export async function POST(req) {
  try {
    const userId = getUserId();
    if (!userId) return new Response("Unauthorized", { status: 401 });

    const { id } = Body.parse(await req.json());
    const row = await prisma.resumeFile.findUnique({ where: { id } });
    if (!row || row.userId !== userId) return new Response("Not found", { status: 404 });

    await supabaseAdmin.storage.from(BUCKET).remove([row.storageKey]);
    await prisma.resumeFile.delete({ where: { id } });

    return Response.json({ ok: true });
  } catch (err) {
    return new Response(err.message || "Bad request", { status: 400 });
  }
}
