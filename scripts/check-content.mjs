#!/usr/bin/env node
/* Checks that content/es.json and content/en.json carry the same keys.
   Run from the repo root: node scripts/check-content.mjs */
import { readFileSync } from "node:fs";

const read = (lang) => JSON.parse(readFileSync(new URL(`../content/${lang}.json`, import.meta.url), "utf8"));

function flatten(value, prefix = "", out = new Map()) {
  if (Array.isArray(value)) {
    if (value.length === 0) out.set(prefix, "array");
    value.forEach((item, i) => flatten(item, `${prefix}[${i}]`, out));
  } else if (value && typeof value === "object") {
    for (const [key, child] of Object.entries(value)) {
      flatten(child, prefix ? `${prefix}.${key}` : key, out);
    }
  } else {
    out.set(prefix, typeof value);
  }
  return out;
}

const es = read("es");
const en = read("en");
const esKeys = flatten(es);
const enKeys = flatten(en);

const missingInEn = [...esKeys.keys()].filter((k) => !enKeys.has(k));
const missingInEs = [...enKeys.keys()].filter((k) => !esKeys.has(k));

console.log(`es.json: ${esKeys.size} keys`);
console.log(`en.json: ${enKeys.size} keys`);

if (missingInEn.length || missingInEs.length) {
  if (missingInEn.length) console.error("missing in en.json:", missingInEn.join(", "));
  if (missingInEs.length) console.error("missing in es.json:", missingInEs.join(", "));
  process.exit(1);
}

const at = (obj, path) => path.split(/[.[\]]/).filter(Boolean).reduce((node, part) => (node == null ? node : node[part]), obj);

for (const key of esKeys.keys()) {
  const a = at(es, key);
  if (typeof a === "string" && a.trim() === "") {
    console.error(`empty string: ${key}`);
    process.exit(1);
  }
  if (typeof a === "string" && a === at(en, key)) {
    // Allowed for language codes, numbers, proper nouns and the email address.
    console.log(`same in both: ${key}`);
  }
}

console.log("content parity OK");
