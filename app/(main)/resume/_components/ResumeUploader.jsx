"use client";
import { useState, useRef, useCallback } from "react";
import { supabase } from "@/lib/supabaseClient";

const ALLOWED = [
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "text/x-tex",
  "application/zip",
];

export default function ResumeUploader() {
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [link, setLink] = useState("");
  const inputRef = useRef(null);

  const handleFile = useCallback(async (file) => {
    setError(""); setLink(""); if (!file) return;

    if (!ALLOWED.includes(file.type)) {
      setError("Allowed: PDF, DOC, DOCX, TEX, ZIP");
      return;
    }
    if (file.size > 15 * 1024 * 1024) {
      setError("Max size: 15 MB");
      return;
    }

    // 1) presign
    setStatus("Requesting upload URL...");
    const presign = await fetch("/api/resumes/upload-url", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ fileName: file.name, mimeType: file.type, bytes: file.size }),
    }).then((r) => (r.ok ? r.json() : r.text().then((t) => Promise.reject(t))))
      .catch((e) => { setError(String(e)); return null; });
    if (!presign) return;

    // 2) upload directly to Supabase
    setStatus("Uploading to storage...");
    const { error: upErr } = await supabase.storage
      .from("resumes")
      .uploadToSignedUrl(presign.storageKey, presign.token, file);
    if (upErr) {
      setError(upErr.message || "Upload failed");
      setStatus("");
      return;
    }

    // 3) save metadata
    setStatus("Saving metadata...");
    const saved = await fetch("/api/resumes/complete", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        storageKey: presign.storageKey,
        fileName: file.name,
        mimeType: file.type,
        bytes: file.size,
        kind: presign.kind,
      }),
    }).then((r) => (r.ok ? r.json() : r.text().then((t) => Promise.reject(t))))
      .catch((e) => { setError(String(e)); return null; });
    if (!saved) return;

    // 4) get short-lived view link
    const view = await fetch("/api/resumes/view", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ storageKey: presign.storageKey, expires: 60 }),
    }).then((r) => r.json());

    setLink(view.url);
    setStatus("Done!");
  }, []);

  const onPick = (e) => handleFile(e.target.files?.[0]);
  const onDrop = (e) => { e.preventDefault(); handleFile(e.dataTransfer.files?.[0]); };

  return (
    <div className="max-w-md space-y-3">
      <div
        onDrop={onDrop}
        onDragOver={(e) => e.preventDefault()}
        className="border-2 border-dashed rounded-xl p-6 text-center"
        style={{ cursor: "pointer" }}
        onClick={() => inputRef.current?.click()}
      >
        <p><strong>Upload resume</strong></p>
        <p>PDF, DOC, DOCX, TEX, or ZIP (≤ 15 MB)</p>
        <p className="opacity-70 mt-1">Drag & drop or click to choose</p>
        <input
          ref={inputRef}
          type="file"
          accept=".pdf,.doc,.docx,.tex,.zip"
          onChange={onPick}
          hidden
        />
      </div>

      {status && <p>⏳ {status}</p>}
      {error && <p style={{ color: "crimson" }}>❌ {error}</p>}
      {link && (
        <p>
          ✅ Uploaded.&nbsp;
          <a href={link} target="_blank" rel="noreferrer">Open temporary link</a>
        </p>
      )}
    </div>
  );
}

