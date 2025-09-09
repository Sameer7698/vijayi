import { resumeUploadUrl } from "@/actions/resumeUploadUrl";

export async function POST(req) {
  try {
    const body = await req.json();
    const result = await resumeUploadUrl(body);
    return Response.json(result);
  } catch (err) {
    return new Response(err.message || "Bad request", { status: 400 });
  }
}
