"use server";

import { z } from "zod";
import { supabaseAdmin, BUCKET } from "@/lib/supabaseAdmin";

const Body = z.object({
  storageKey: z.string(),
  expires: z.number().default(60),
});

export async function resumeView(input) {
  const { storageKey, expires } = Body.parse(input);
  const { data, error } = await supabaseAdmin
    .storage.from(BUCKET)
    .createSignedUrl(storageKey, expires);

  if (error) throw new Error(error.message);
  return { url: data.signedUrl };
}
