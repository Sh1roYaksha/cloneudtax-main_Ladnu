// Which board (municipality) this build is for. Set NEXT_PUBLIC_BOARD in the
// environment or .env.local; it defaults to "ladnu".
import fs from "node:fs";
import path from "node:path";

export const DEFAULT_BOARD = "ladnu";

export function boardId() {
  return (process.env.NEXT_PUBLIC_BOARD || DEFAULT_BOARD).trim().toLowerCase();
}

export function boardDir(root) {
  const id = boardId();
  const dir = path.join(root, "boards", id);
  if (!/^[a-z0-9-]+$/.test(id) || !fs.existsSync(path.join(dir, "profile.mjs"))) {
    const known = fs
      .readdirSync(path.join(root, "boards"), { withFileTypes: true })
      .filter((entry) => entry.isDirectory())
      .map((entry) => entry.name);
    throw new Error(
      `NEXT_PUBLIC_BOARD="${id}" has no boards/${id}/profile.mjs. Known boards: ${known.join(", ")}`
    );
  }
  return dir;
}
