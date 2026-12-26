import "server-only";
import { createHash } from "node:crypto";

// Pictures go straight from the browser to Cloudinary: Vercel refuses requests over 4.5 MB.

export const paperKinds = ["cert", "degreeCert", "photo"] as const;
export type PaperKind = (typeof paperKinds)[number];
export type Paper = { publicId: string; version: number; format: string };

function keys() {
  const { CLOUDINARY_CLOUD_NAME: cloud, CLOUDINARY_API_KEY: key, CLOUDINARY_API_SECRET: secret } = process.env;
  if (!cloud || !key || !secret) throw new Error("The CLOUDINARY_ values are missing. See .env.example.");
  return { cloud, key, secret };
}

const sign = (params: Record<string, string | number>, secret: string) =>
  createHash("sha1")
    .update(Object.keys(params).sort().map((k) => `${k}=${params[k]}`).join("&") + secret)
    .digest("hex");

/** The photo goes on the public page. Certificates are private: only a signed link opens them. */
const typeOf = (kind: PaperKind) => (kind === "photo" ? "upload" : "authenticated");
const idOf = (userId: string, kind: PaperKind) => `careio/doctors/${userId}/${kind}`;

/** What the browser needs to upload one file to one place, and nowhere else. */
export function uploadTicket(userId: string, kind: PaperKind) {
  const { cloud, key, secret } = keys();
  const params = {
    allowed_formats: kind === "photo" ? "jpg,png,webp" : "jpg,png,webp,pdf",
    overwrite: "true",
    public_id: idOf(userId, kind),
    timestamp: Math.floor(Date.now() / 1000),
    type: typeOf(kind),
  };
  return {
    url: `https://api.cloudinary.com/v1_1/${cloud}/image/upload`,
    fields: { ...params, timestamp: String(params.timestamp), api_key: key, signature: sign(params, secret) },
  };
}

/** Checks Cloudinary's answer, sent back through the browser, really is this person's own upload. */
export function checkUpload(userId: string, kind: PaperKind, raw: string): Paper | null {
  try {
    const { public_id, version, format, signature } = JSON.parse(raw);
    if (public_id !== idOf(userId, kind) || !Number.isInteger(version) || !/^(jpg|png|webp|pdf)$/.test(format)) return null;
    if (sign({ public_id, version }, keys().secret) !== signature) return null;
    return { publicId: public_id, version, format };
  } catch {
    return null;
  }
}

/** A link to a private certificate that stops working in ten minutes. */
export function privateLink(paper: Paper) {
  const { cloud, key, secret } = keys();
  const now = Math.floor(Date.now() / 1000);
  const params = { expires_at: now + 600, format: paper.format, public_id: paper.publicId, timestamp: now, type: "authenticated" };
  const query = new URLSearchParams(Object.entries({ ...params, api_key: key, signature: sign(params, secret) }).map(([k, v]) => [k, String(v)]));
  return `https://api.cloudinary.com/v1_1/${cloud}/image/download?${query}`;
}

export const photoUrl = (photo: Paper) =>
  `https://res.cloudinary.com/${keys().cloud}/image/upload/c_fill,g_face,w_600,h_750/v${photo.version}/${photo.publicId}.jpg`;
