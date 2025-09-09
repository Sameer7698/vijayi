"use server";

import { z } from "zod";
import { supabaseAdmin, BUCKET } from "@/lib/supabaseAdmin";

const Body = z.object({
  fileName: z.string().max(200),
  mimeType: z.enum([
    "application/pdf",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "text/x-tex",
    "application/zip",
  ]),
  bytes: z.number().positive().max(15 * 1024 * 1024), // 15MB
});

// TODO: wire your real auth (Clerk/NextAuth/etc.)
function getUserId() { return "demo-user"; }

function guessKind(fileName, mimeType) {
  const ext = (fileName.split(".").pop() || "").toLowerCase();
  if (ext === "pdf" || mimeType === "application/pdf") return { kind: "pdf", ext: "pdf" };
  if (ext === "doc" || mimeType === "application/msword") return { kind: "doc", ext: "doc" };
  if (ext === "docx" || mimeType.includes("officedocument")) return { kind: "docx", ext: "docx" };
  if (ext === "tex" || mimeType === "text/x-tex") return { kind: "tex", ext: "tex" };
  if (ext === "zip" || mimeType === "application/zip") return { kind: "zip", ext: "zip" };
  throw new Error("Unsupported type");
}

export async function resumeUploadUrl(input) {
  const userId = getUserId();
  if (!userId) throw new Error("Unauthorized");

  const { fileName, mimeType } = Body.parse(input);
  const { kind, ext } = guessKind(fileName, mimeType);

  const storageKey = `resumes/${userId}/${crypto.randomUUID()}.${ext}`;

  const { data, error } = await supabaseAdmin
    .storage.from(BUCKET)
    .createSignedUploadUrl(storageKey);

  if (error) throw new Error(error.message);

  return { storageKey, token: data.token, kind };
}
