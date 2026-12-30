const MAX_AGE_MS = 1000 * 60 * 60 * 12;

function secret() {
  return process.env.STAFF_PASSWORD || "";
}

function bytesToBase64Url(bytes: ArrayBuffer) {
  const view = new Uint8Array(bytes);
  let binary = "";
  for (const byte of view) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

async function hmac(value: string, key: string) {
  const cryptoKey = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(key),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const signature = await crypto.subtle.sign("HMAC", cryptoKey, new TextEncoder().encode(value));
  return bytesToBase64Url(signature);
}

export function safeEqual(a: string, b: string) {
  const encoder = new TextEncoder();
  const left = encoder.encode(a);
  const right = encoder.encode(b);
  const length = Math.max(left.length, right.length);
  let diff = left.length === right.length ? 0 : 1;
  for (let index = 0; index < length; index += 1) {
    diff |= (left[index] ?? 0) ^ (right[index] ?? 0);
  }
  return diff === 0;
}

export async function createSessionToken() {
  const key = secret();
  if (!key) throw new Error("Falta STAFF_PASSWORD");
  const payload = `v1.${Date.now() + MAX_AGE_MS}`;
  const signature = await hmac(payload, key);
  return `${payload}.${signature}`;
}

export async function verifySessionToken(token: string | undefined) {
  const key = secret();
  if (!key || !token) return false;
  const [version, expRaw, signature, extra] = token.split(".");
  if (!version || !expRaw || !signature || extra) return false;
  if (version !== "v1") return false;
  const expiresAt = Number(expRaw);
  if (!Number.isFinite(expiresAt) || expiresAt < Date.now()) return false;
  const expected = await hmac(`${version}.${expRaw}`, key);
  return safeEqual(signature, expected);
}

export const SESSION_MAX_AGE = MAX_AGE_MS / 1000;
