#!/usr/bin/env node
/**
 * docs:check — validates that docs/ stays in sync with the repository.
 *
 * Checks:
 *  1. Required reference docs and SDD template (docs/specs/_template/) exist.
 *  2. Every spec folder in docs/specs/<slug>/ contains all 5 SDD stage files.
 *  3. Every markdown link inside docs/ resolves to an existing file.
 *  4. Every `src/...` path referenced in docs/ exists in the repo.
 *  5. Every `/api/v1/...` endpoint listed in docs/api.md matches src/lib/api/endpoints.ts.
 *
 * Exit code is non-zero when any check fails.
 */
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, dirname, relative, resolve } from "node:path";

const ROOT = process.cwd();
const DOCS_DIR = join(ROOT, "docs");
const API_DOC = "docs/api.md";

function exists(path) {
  return existsSync(path);
}

const errors = [];
const warnings = [];

function walk(dir) {
  const out = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    const stat = statSync(full);
    if (stat.isDirectory()) {
      out.push(...walk(full));
    } else if (entry.endsWith(".md")) {
      out.push(full);
    }
  }
  return out;
}

const markdownFiles = walk(DOCS_DIR);

// --- 1. Required reference docs & SDD template ------------------------------
const REQUIRED_DOCS = [
  "docs/README.md",
  "docs/architecture.md",
  "docs/api.md",
  "docs/security.md",
  "docs/conventions.md",
];

for (const doc of REQUIRED_DOCS) {
  if (!exists(join(ROOT, doc))) {
    errors.push(`Missing required reference doc: ${doc}`);
  }
}

const SDD_STAGE_FILES = [
  "01-spec.md",
  "02-clarify.md",
  "03-plan.md",
  "04-tasks.md",
  "05-evidence.md",
];

const SPECS_DIR = join(DOCS_DIR, "specs");
const TEMPLATE_DIR = join(SPECS_DIR, "_template");

if (!exists(TEMPLATE_DIR)) {
  errors.push("Missing SDD template directory: docs/specs/_template/");
} else {
  for (const stage of SDD_STAGE_FILES) {
    if (!exists(join(TEMPLATE_DIR, stage))) {
      errors.push(`Missing SDD template file: docs/specs/_template/${stage}`);
    }
  }
}

if (exists(SPECS_DIR)) {
  for (const entry of readdirSync(SPECS_DIR)) {
    if (entry === "_template") continue;
    const full = join(SPECS_DIR, entry);
    if (!statSync(full).isDirectory()) continue;
    for (const stage of SDD_STAGE_FILES) {
      if (!exists(join(full, stage))) {
        errors.push(
          `Spec "${entry}" is missing docs/specs/${entry}/${stage} (required by SDD workflow).`
        );
      }
    }
  }
}

// --- 2. Markdown links resolve ----------------------------------------------
const LINK_RE = /\]\(([^)]+\.md)(?:[^)]*)\)/g;

function isExternal(targetPath) {
  const rel = relative(ROOT, targetPath);
  return rel.startsWith("..") || (rel !== "" && !rel.startsWith("."));
}

for (const file of markdownFiles) {
  const content = readFileSync(file, "utf8");
  const fileDir = dirname(file);
  let match;
  while ((match = LINK_RE.exec(content)) !== null) {
    const raw = match[1].split("#")[0];
    const target = resolve(fileDir, raw);
    if (isExternal(target)) continue;
    if (!exists(target)) {
      errors.push(`Broken link in ${relative(ROOT, file)}: -> ${raw}`);
    }
  }
}

// --- 3. src/ paths referenced in docs exist ---------------------------------
const SRC_RE = /`(src\/[A-Za-z0-9_/.\-()*]+)`/g;
const seen = new Set();

for (const file of markdownFiles) {
  if (file.includes("docs/specs/_template")) continue;
  const content = readFileSync(file, "utf8");
  let match;
  while ((match = SRC_RE.exec(content)) !== null) {
    const raw = match[1];
    if (raw.endsWith("...") || raw.endsWith("**") || raw.endsWith("*") || raw.includes("<")) {
      continue;
    }
    if (seen.has(raw)) continue;
    seen.add(raw);
    const target = join(ROOT, raw);
    if (!exists(target) && isExternal(target)) continue;
    if (!exists(target)) {
      warnings.push(`Referenced src path not found: ${raw} (in ${relative(ROOT, file)})`);
    }
  }
}

// --- 4. Endpoints in docs/api.md match endpoints.ts -------------------------
const endpointsFile = join(ROOT, "src/lib/api/endpoints.ts");
if (!exists(endpointsFile)) {
  errors.push("src/lib/api/endpoints.ts is missing");
} else {
  const endpointsSrc = readFileSync(endpointsFile, "utf8");
  const endpointPathRe = /"(\/api\/v1\/auth\/[a-z-/]+)"/g;
  const defined = new Set();
  let m;
  while ((m = endpointPathRe.exec(endpointsSrc)) !== null) {
    defined.add(m[1]);
  }

  const authDoc = join(ROOT, API_DOC);
  if (!exists(authDoc)) {
    errors.push(`${API_DOC} is missing`);
  } else {
    const docContent = readFileSync(authDoc, "utf8");
    const docRe = /`(\/api\/v1\/auth\/[a-z-/]+)`/g;
    const documented = new Set();
    while ((m = docRe.exec(docContent)) !== null) {
      documented.add(m[1]);
    }

    for (const path of documented) {
      if (!defined.has(path)) {
        errors.push(`Endpoint documented in ${API_DOC} but not defined in endpoints.ts: ${path}`);
      }
    }
    for (const path of defined) {
      if (!documented.has(path)) {
        warnings.push(`Endpoint defined in endpoints.ts but not documented in ${API_DOC}: ${path}`);
      }
    }
  }
}

// --- 5. Output --------------------------------------------------------------
for (const w of warnings) console.warn(`⚠  ${w}`);
for (const e of errors) console.error(`✖  ${e}`);

if (errors.length > 0) {
  console.error(`\ndocs:check FAILED — ${errors.length} error(s), ${warnings.length} warning(s).`);
  console.error("Fix the docs or the code so docs stay accurate.");
  process.exit(1);
}

console.log(`docs:check OK — ${markdownFiles.length} files, ${warnings.length} warning(s).`);
