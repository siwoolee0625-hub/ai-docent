import { readFile } from "node:fs/promises";
import path from "node:path";

export async function loadLocalEnvFiles(): Promise<void> {
  const files = [".env.local", ".env"];
  for (const file of files) {
    const absolute = path.join(process.cwd(), file);
    let text: string;
    try {
      text = await readFile(absolute, "utf8");
    } catch (error) {
      if (isNotFound(error)) {
        continue;
      }
      throw error;
    }
    applyEnvText(text);
  }
}

function applyEnvText(text: string): void {
  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) {
      continue;
    }

    const eq = line.indexOf("=");
    if (eq <= 0) {
      continue;
    }

    const key = line.slice(0, eq).trim();
    if (!key || Object.prototype.hasOwnProperty.call(process.env, key)) {
      continue;
    }

    let value = line.slice(eq + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }

    process.env[key] = value;
  }
}

function isNotFound(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: string }).code === "ENOENT"
  );
}
