import { copyFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const examplePath = join(root, ".env.example");
const localPath = join(root, ".env.local");

if (existsSync(localPath)) {
  console.log(".env.local already exists — nothing to do.");
  process.exit(0);
}

if (!existsSync(examplePath)) {
  console.error("Missing .env.example — cannot create .env.local.");
  process.exit(1);
}

copyFileSync(examplePath, localPath);
console.log("Created .env.local from .env.example.");
console.log("Edit .env.local and set JWT_SECRET and DB_PASSWORD, then restart the dev server.");
