import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const root = path.resolve(import.meta.dirname, "..");

export async function resolve(specifier, context, nextResolve) {
  if (specifier.startsWith("next/") && path.extname(specifier) === "") {
    return nextResolve(`${specifier}.js`, context);
  }

  if (!specifier.startsWith("@/")) {
    return nextResolve(specifier, context);
  }

  return {
    shortCircuit: true,
    url: resolveAlias(specifier.slice(2)),
  };
}

function resolveAlias(withoutPrefix) {
  const base = path.join(root, withoutPrefix);
  const candidates = [
    base,
    `${base}.ts`,
    `${base}.tsx`,
    path.join(base, "index.ts"),
  ];

  for (const candidate of candidates) {
    if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
      return pathToFileURL(candidate).href;
    }
  }

  return pathToFileURL(`${base}.ts`).href;
}
