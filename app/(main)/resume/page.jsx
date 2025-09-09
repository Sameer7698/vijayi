import { getResume } from "@/actions/resume";
import ResumeBuilder from "./_components/resume-builder";
import ResumeUploader from "./_components/ResumeUploader"; 

export default async function ResumePage() {
  const resume = await getResume();

  return (
    <div className="container mx-auto py-6">
      <ResumeBuilder initialContent={resume?.content} />

       <section className="space-y-3">
        <h2 className="text-xl font-semibold text-white">Upload an existing resume</h2>
        <p className="text-sm text-gray-400">
          Supports PDF, DOC, DOCX, TEX, ZIP (LaTeX project). Max 15 MB.
        </p>
        <ResumeUploader /> {/* ← works same way */}
      </section>
    </div>
  );
}
