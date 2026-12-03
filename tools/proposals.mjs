// tools/proposals.mjs: what a proposal is, and every reason one may not stand.
//
// A proposal is one checked answer, one file: proposals/<id>.json, or passions/<key>/<id>.json when it belongs to a
// passion (2026-12-03, a folder per passion: everything given on one passion sits in one place, which anyone can read,
// add to, or copy out and take their own way). It is a commons entry exactly as chanio's rules
// define it (rules/check.mjs, copied byte for byte from chanio.com), plus the proposer's word that it is not paid work
// (not_paid_work: true, refused if missing or anything but true; since 2026-11-25), plus two things a proposal must also
// get right: its file is named by its id, and no two proposals carry the same id. The word stays in the proposal file;
// the commons file never carries it (chanio.com commons/next.mjs leaves it behind when it builds the next file).
//
// The rules themselves are never written here. If a proposal should be refused for a reason check.mjs does not know,
// the change belongs in chanio.com's commons/check.mjs, so the commons file, the stage gate and this repo cannot disagree.
import fs from "node:fs";
import path from "node:path";
import { proposalProblems as ruleProblems, entryId, passionProblems } from "../rules/check.mjs";

export const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");

/** The passion folder a proposal file sits in (passions/<key>/<id>.json), or null when it sits anywhere else. */
export function passionFolder(file) {
  const parts = String(file).split(/[\\/]/);
  const i = parts.lastIndexOf("passions");
  return i >= 0 && parts.length === i + 3 ? parts[i + 1] : null;
}

/** Every reason one proposal may not stand. `file` is its path; `seen` is a Set of ids already read. */
export function proposalProblems(file, entry, seen = new Set()) {
  const out = ruleProblems(entry);
  const base = path.basename(file);
  if (!/^c-[0-9a-f]{12}\.json$/.test(base)) out.push(`a file name that is not <id>.json (${base})`);
  else if (entry && entry.id && base !== `${entry.id}.json`) out.push(`a file named ${base} that holds ${entry.id}`);
  if (entry && entry.id) {
    if (seen.has(entry.id)) out.push(`the same entry as another proposal (${entry.id})`);
    seen.add(entry.id);
  }
  // An answer about a passion lives in that passion's folder, and only there; a folder holds only its own passion.
  const folder = passionFolder(file);
  const key = entry && entry.passion && typeof entry.passion === "object" ? entry.passion.key : undefined;
  if (folder && key !== folder) out.push(key ? `an answer about ${key} in the folder for ${folder} (it belongs in passions/${key}/)` : `an answer in passions/${folder}/ with no passion (add "passion": { "key": "${folder}" })`);
  if (!folder && key) out.push(`an answer about ${key} outside its folder (it belongs in passions/${key}/)`);
  return out;
}

/** Every reason a passion folder may not stand: its name is a passion key the rules accept, and it says what it is. */
export function passionFolderProblems(dir) {
  const key = path.basename(dir);
  const out = passionProblems({ key }).map((x) => `passions/${key}/: ${x}`);
  if (!fs.existsSync(path.join(dir, "README.md"))) out.push(`passions/${key}/ has no README.md saying what the passion is`);
  for (const f of fs.readdirSync(dir)) if (f !== "README.md" && !f.endsWith(".json")) out.push(`passions/${key}/${f} is neither the README nor an answer (<id>.json)`);
  return out;
}

/** Everything the repo holds: proposals/*.json, then each passions/<key>/ folder and its answers, one id space. */
export function checkAll(root = ROOT) {
  const seen = new Set();
  const out = checkDir(path.join(root, "proposals"), seen);
  const pdir = path.join(root, "passions");
  if (!fs.existsSync(pdir)) return out;
  for (const key of fs.readdirSync(pdir).sort()) {
    const dir = path.join(pdir, key);
    if (!fs.statSync(dir).isDirectory()) continue;
    out.push({ file: dir, problems: passionFolderProblems(dir) });
    out.push(...checkDir(dir, seen));
  }
  return out;
}

/** Reads every proposals/*.json under `dir` and returns [{ file, problems }]. */
export function checkDir(dir = path.join(ROOT, "proposals"), seen = new Set()) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir).filter((f) => f.endsWith(".json")).sort().map((f) => {
    const file = path.join(dir, f);
    let entry;
    try { entry = JSON.parse(fs.readFileSync(file, "utf8")); } catch (e) { return { file, problems: [`not JSON: ${e.message}`] }; }
    return { file, problems: proposalProblems(file, entry, seen) };
  });
}

/** Builds a proposal from what a person read. The id is computed, never typed. not_paid_work is written only when the
 *  person gave their word (notPaidWork: true); without it the proposal is refused. */
export function makeProposal({ claim, sources, verdict, finding, words, checked, lang = "en", notPaidWork = false, passion }) {
  const by = "a reviewer who read the cited source";
  const p = {
    id: entryId(claim, sources.map((s) => s.url)),
    claim, lang, verdict, finding, sources,
    checked_by: by, checked,
    history: [{ date: checked, verdict, by }],
    words,
  };
  if (passion) p.passion = passion;
  if (notPaidWork === true) p.not_paid_work = true;
  return p;
}
