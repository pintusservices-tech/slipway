import crypto from "node:crypto";
import fs from "node:fs";
import { getSecretKeyPath } from "./paths";

let cachedKey: Buffer | null = null;

function getEncryptionKey(): Buffer {
  if (cachedKey) return cachedKey;

  const envSecret = process.env.SLIPWAY_SECRET?.trim();
  if (envSecret && envSecret.length >= 16) {
    cachedKey = crypto.createHash("sha256").update(envSecret).digest();
    return cachedKey;
  }

  const keyPath = getSecretKeyPath();
  if (fs.existsSync(keyPath)) {
    const raw = fs.readFileSync(keyPath, "utf8").trim();
    cachedKey = Buffer.from(raw, "hex");
    if (cachedKey.length === 32) return cachedKey;
  }

  const generated = crypto.randomBytes(32);
  fs.writeFileSync(keyPath, generated.toString("hex"), { mode: 0o600 });
  cachedKey = generated;
  return cachedKey;
}

export function encryptValue(plainText: string): string {
  const key = getEncryptionKey();
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);
  const encrypted = Buffer.concat([cipher.update(plainText, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  return `${iv.toString("hex")}:${tag.toString("hex")}:${encrypted.toString("hex")}`;
}

export function decryptValue(payload: string): string {
  const parts = payload.split(":");
  if (parts.length !== 3) return "";
  const [ivHex, tagHex, dataHex] = parts;
  const key = getEncryptionKey();
  const decipher = crypto.createDecipheriv(
    "aes-256-gcm",
    key,
    Buffer.from(ivHex, "hex")
  );
  decipher.setAuthTag(Buffer.from(tagHex, "hex"));
  const decrypted = Buffer.concat([
    decipher.update(Buffer.from(dataHex, "hex")),
    decipher.final(),
  ]);
  return decrypted.toString("utf8");
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const [salt, keyHex] = stored.split(":");
  if (!salt || !keyHex) return false;
  const hash = crypto.scryptSync(password, salt, 64);
  const key = Buffer.from(keyHex, "hex");
  if (hash.length !== key.length) return false;
  return crypto.timingSafeEqual(hash, key);
}

export function hashToken(token: string): string {
  return crypto.createHash("sha256").update(token).digest("hex");
}

export function generateId(prefix = "id"): string {
  return `${prefix}_${crypto.randomBytes(8).toString("hex")}`;
}

export function generateShortSha(): string {
  return crypto.randomBytes(4).toString("hex");
}
