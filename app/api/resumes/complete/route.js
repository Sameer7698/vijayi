import { resumeComplete } from "@/actions/resumeComplete";

export async function POST(req) {
  try {
    const body = await req.json();
    const result = await resumeComplete(body);
    return Response.json(result);
  } catch (err) {
    return new Response(err.message || "Bad request", { status: 400 });
  }
}
