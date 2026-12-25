import fs from "node:fs";
import path from "node:path";

export function getDataDir(): string {
  const configured = process.env.SLIPWAY_DATA_DIR?.trim();
  const dir = configured
    ? path.resolve(configured)
    : path.join(process.cwd(), ".slipway");
  fs.mkdirSync(dir, { recursive: true });
  return dir;
}

export function getDbPath(): string {
  return path.join(getDataDir(), "slipway.db");
}

export function getBuildsDir(): string {
  const dir = path.join(getDataDir(), "builds");
  fs.mkdirSync(dir, { recursive: true });
  return dir;
}

export function getDeploymentsDir(): string {
  const dir = path.join(getDataDir(), "deployments");
  fs.mkdirSync(dir, { recursive: true });
  return dir;
}

export function getSecretKeyPath(): string {
  return path.join(getDataDir(), "secret.key");
}

/**
 * Ensures a resolved file path stays strictly inside the base directory.
 * Prevents path traversal when serving static deployment artifacts.
 */
export function resolveSafeChildPath(baseDir: string, relativePath: string): string | null {
  const normalizedBase = path.resolve(baseDir);
  const candidate = path.resolve(normalizedBase, relativePath);
  if (candidate === normalizedBase || candidate.startsWith(normalizedBase + path.sep)) {
    return candidate;
  }
  return null;
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48) || "app";
}
