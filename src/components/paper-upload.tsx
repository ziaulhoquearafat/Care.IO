"use client";

import { useState } from "react";
import { paperTicket } from "@/app/(public)/for-doctors/apply/actions";
import { Button } from "@/components/ui/button";
import type { PaperKind } from "@/server/cloudinary";

/**
 * Sends one file straight to Cloudinary and keeps the signed answer in a hidden box called `name`,
 * for the form to hand to the server.
 */
export function PaperUpload({ kind, label, error, onDone }: { kind: PaperKind; label: string; error?: string; onDone?: (answer: string) => void }) {
  const [file, setFile] = useState("");
  const [answer, setAnswer] = useState("");
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");
  const pdf = kind !== "photo";
  const said = problem || (answer ? "" : error);

  async function upload(picked: File) {
    const okType = /^image\/(jpeg|png|webp)$/.test(picked.type) || (pdf && picked.type === "application/pdf");
    if (!okType) return setProblem(pdf ? "Choose a JPG, PNG or PDF file." : "Choose a JPG or PNG photo.");
    if (picked.size > 5_000_000) return setProblem("That file is over 5 MB. Try a smaller photo.");
    setProblem("");
    setBusy(true);
    try {
      const ticket = await paperTicket(kind);
      if (!ticket) return setProblem("Too many tries. Wait an hour.");
      const body = new FormData();
      for (const [key, value] of Object.entries(ticket.fields)) body.set(key, value);
      body.set("file", picked);
      const response = await fetch(ticket.url, { method: "POST", body });
      if (!response.ok) throw new Error();
      const { public_id, version, format, signature } = await response.json();
      const kept = JSON.stringify({ public_id, version, format, signature });
      setAnswer(kept);
      setFile(picked.name);
      onDone?.(kept);
    } catch {
      setProblem("It didn’t upload. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid gap-1.5">
      <input type="hidden" name={kind} value={answer} />
      {file ? (
        <div className="flex items-center justify-between gap-3 rounded-control border-[1.5px] border-input bg-card px-4 py-3">
          <div className="min-w-0">
            <b className="block font-semibold">{label}</b>
            <span className="block truncate text-small text-muted-foreground">{file}</span>
          </div>
          <Button variant="outline" size="md" onClick={() => { setFile(""); setAnswer(""); onDone?.(""); }} aria-label={`Remove ${label}`}>
            Remove
          </Button>
        </div>
      ) : (
        <label className="grid cursor-pointer gap-0.5 rounded-control border-[1.5px] border-dashed border-input bg-card px-4 py-4 focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-link has-[[aria-invalid=true]]:border-destructive" aria-busy={busy}>
          <b className="font-semibold">{label}</b>
          <span className="text-small text-muted-foreground">{busy ? "Uploading…" : `Choose a ${pdf ? "photo or PDF" : "photo"}, up to 5 MB`}</span>
          <input
            type="file"
            className="sr-only"
            accept={pdf ? "image/jpeg,image/png,image/webp,application/pdf" : "image/jpeg,image/png,image/webp"}
            disabled={busy}
            aria-invalid={said ? true : undefined}
            onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])}
          />
        </label>
      )}
      {said && <p role="alert" className="text-small text-destructive">{said}</p>}
    </div>
  );
}
