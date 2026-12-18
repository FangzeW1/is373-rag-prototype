import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { recommendDestinations, DESTINATIONS } from "./navigation-registry.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const docs = path.resolve(here, "../../documents");
const atlas = readFileSync(path.join(docs, "06-atlas.md"), "utf8");
const bench = readFileSync(path.join(docs, "07-bench-bolt.md"), "utf8");
const rag = readFileSync(path.join(docs, "02-rag-architecture.md"), "utf8");
const promptSource = readFileSync(path.resolve(here, "../src/app/api/chat/route.ts"), "utf8");

test("corpus explicitly identifies individual and group ownership", () => {
  assert.match(atlas, /individual IS218 creative project/i);
  assert.match(bench, /IS218.*group project/i);
  assert.match(rag, /individual IS373 project/i);
});
test("employer discovery is distinct from optional personal profiles", () => {
  assert.match(atlas, /Lever, Greenhouse and Ashby/);
  assert.match(atlas, /discovery is independent of career-profile persistence/i);
  assert.match(promptSource, /do not mention profiles unless/i);
});
test("prompt disallows unsupported attribution and raw navigation links", () => {
  assert.match(promptSource, /Do not invent collaborators/i);
  assert.match(promptSource, /do not output links or raw URLs/i);
});
test("navigation is opt-in and registry constrained", () => {
  assert.deepEqual(recommendDestinations("How does ATLAS retrieve listings?"), []);
  for (const question of ["Where can I read about ATLAS?", "Take me to the RAG case study", "Where is the contact form?"]) {
    const suggestions = recommendDestinations(question);
    assert.ok(suggestions.length > 0, question);
    assert.ok(suggestions.every(item => DESTINATIONS.includes(item)));
  }
});
test("answer correctness is not inferred from retrieval checks", () => {
  const evalSource = readFileSync(path.join(here, "evaluate-retrieval.mjs"), "utf8");
  assert.match(evalSource, /Expected evidence in top five/);
  assert.match(evalSource, /Diagnostic only/);
});

test("Sigils documentation distinguishes personal project, game systems and audio credits", () => {
  const sigils = readFileSync(path.join(docs, "11-sigils.md"), "utf8");
  assert.match(sigils, /personal creative software project/i);
  assert.match(sigils, /rituals unlock/i);
  assert.match(sigils, /audio credits/i);
  assert.match(promptSource, /Sigils is a personal project/);
  const manifest = JSON.parse(readFileSync(path.join(docs, "manifest.json"), "utf8"));
  assert.ok(manifest.documents.some(doc => doc.file === "11-sigils.md"));
});
