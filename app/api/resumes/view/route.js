import { resumeView } from "@/actions/resumeView";

export async function POST(req) {
  try {
    const body = await req.json();
    const result = await resumeView(body);
    return Response.json(result);
  } catch (err) {
    return new Response(err.message || "Bad request", { status: 400 });
  }
}
