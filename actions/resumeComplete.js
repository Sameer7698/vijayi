"use server";

import { z } from "zod";
import { prisma } from "@/lib/prisma";

const Body = z.object({
  storageKey: z.string(),
  fileName: z.string(),
  mimeType: z.string(),
  bytes: z.number(),
  kind: z.enum(["pdf","doc","docx","tex","zip"]),
});

function getUserId() { return "demo-user"; }

export async function resumeComplete(input) {
  const userId = getUserId();
  if (!userId) throw new Error("Unauthorized");

  const b = Body.parse(input);

  const resumeFile = await  prisma.resumeFile.create({
    data: {
      userId,
      fileName: b.fileName,
      mimeType: b.mimeType,
      bytes: b.bytes,
      storageKey: b.storageKey,
      kind: b.kind,
      status: b.kind === "pdf" ? "ready" : "uploaded",
    },
  });

  // TODO: enqueue background processing for non-PDFs (compile/extract)
  return { ok: true, resumeFile };
}
