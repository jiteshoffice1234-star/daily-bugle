#!/usr/bin/env node
// Copies pipeline output into public/data so client components can fetch it.
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const dest = path.join(ROOT, "public", "data");
fs.mkdirSync(dest, { recursive: true });
for (const f of ["index.json", "breaking.json", "market.json", "logs.json"]) {
  const src = path.join(ROOT, "content", f);
  try { fs.copyFileSync(src, path.join(dest, f)); } catch {
    if (!fs.existsSync(path.join(dest, f))) {
      const fallback = f === "index.json" ? [] : f === "logs.json" ? [] : { items: [], updatedAt: null };
      fs.writeFileSync(path.join(dest, f), JSON.stringify(fallback));
    }
  }
}
console.log("[sync-public] data files synced");
