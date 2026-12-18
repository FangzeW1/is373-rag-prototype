import test from "node:test";
import assert from "node:assert/strict";
import { boundedHistory, resolveConversation, selectProjectEvidence } from "./conversation-context.mjs";
const history = question => [{ question, answer: "Prior response with a [1] citation." }];
const sources = [
  { source: "11-sigils.md", text: "Sigils ritual and audio content" },
  { source: "06-atlas.md", text: "ATLAS content" },
  { source: "07-bench-bolt.md", text: "Repair content" },
  { source: "10-career-pathway-explorer.md", text: "Career content" },
  { source: "02-rag-architecture.md", text: "LanceDB content" },
  { source: "08-portfolio-research.md", text: "General background" },
];
test("Career Pathway Explorer follow-up retains the team-project referent", () => {
  const result = resolveConversation("What work has Fangze done for it?", history("What is the Career Pathway Explorer?"));
  assert.equal(result.projects[0].id, "career");
  assert.match(result.retrievalQuery, /^Career Pathway Explorer:/);
  assert.equal(selectProjectEvidence(sources, result.projects)[0].source, "10-career-pathway-explorer.md");
  assert.ok(!selectProjectEvidence(sources, result.projects).some(row => row.source === "06-atlas.md"));
});
test("ATLAS to Bench & Bolt switches topics explicitly", () => {
  const result = resolveConversation("What about Bench & Bolt?", history("What is ATLAS?"));
  assert.equal(result.projects[0].id, "bench");
  assert.equal(selectProjectEvidence(sources, result.projects)[0].source, "07-bench-bolt.md");
});
test("RAG database follow-up stays with LanceDB rather than ATLAS SQLite", () => {
  const result = resolveConversation("Why did he choose that database?", history("Tell me about the RAG chatbot."));
  assert.equal(result.projects[0].id, "rag");
  assert.equal(selectProjectEvidence(sources, result.projects)[0].source, "02-rag-architecture.md");
  assert.ok(!selectProjectEvidence(sources, result.projects).some(row => row.source === "06-atlas.md"));
});
test("unsupported ATLAS statistics still cannot acquire unrelated evidence", () => {
  const result = resolveConversation("How many people have used it?", history("What is ATLAS?"));
  assert.equal(result.projects[0].id, "atlas");
  assert.ok(selectProjectEvidence(sources, result.projects).every(row => row.source !== "07-bench-bolt.md"));
});
test("Bench & Bolt comparison with ATLAS includes both documented projects", () => {
  const result = resolveConversation("Compare it with ATLAS.", history("What is Bench & Bolt?"));
  assert.equal(result.projects[0].id, "atlas");
  // An explicit project name and a pronoun in a comparison should preserve the
  // prior project too, rather than replacing it.
  assert.equal(result.projects[1]?.id, "bench");
  assert.deepEqual(selectProjectEvidence(sources, result.projects).slice(0, 2).map(row => row.source),
    ["06-atlas.md", "07-bench-bolt.md"]);
});
test("new unrelated question does not inherit a previous project", () => {
  assert.equal(resolveConversation("What are Fangze's technical skills?", history("What is ATLAS?")).projects.length, 0);
});
test("untrusted history is size bounded and strips malformed turns", () => {
  const result = boundedHistory([...Array.from({length: 10}, () => ({question:"q".repeat(900),answer:"a".repeat(900)})), null]);
  assert.equal(result.length, 4);
  assert.equal(result[0].question.length, 500);
  assert.equal(result[0].answer.length, 600);
});

test("comparison reserves evidence slots for both projects when one dominates candidates", () => {
  const result = resolveConversation("Compare it with ATLAS.", history("What is Bench & Bolt?"));
  const candidates = [
    ...Array.from({length: 8}, (_, n) => ({ source: "06-atlas.md", text: `ATLAS chunk ${n}` })),
    { source: "07-bench-bolt.md", text: "Bench & Bolt workflow details" },
  ];
  const evidence = selectProjectEvidence(candidates, result.projects);
  assert.equal(evidence.length, 5);
  assert.ok(evidence.some(row => row.source === "07-bench-bolt.md"));
});

test("Sigils follow-ups retain their game evidence and exclude other projects", () => {
  const result = resolveConversation("How do its rituals work?", history("Tell me about Sigils."));
  assert.equal(result.projects[0].id, "sigils");
  assert.deepEqual(selectProjectEvidence(sources, result.projects).map(row => row.source), ["11-sigils.md"]);
});
test("Explicit switch from Sigils to ATLAS does not retain game evidence", () => {
  const result = resolveConversation("How does ATLAS rank jobs?", history("Tell me about Sigils."));
  assert.deepEqual(selectProjectEvidence(sources, result.projects).map(row => row.source), ["06-atlas.md"]);
});
