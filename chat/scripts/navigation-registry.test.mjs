import test from "node:test";
import assert from "node:assert/strict";
import { DESTINATIONS, recommendDestinations, isResumeRequest } from "./navigation-registry.mjs";

test("Every approved destination uses a canonical, secure HTTPS URL", () => {
  const unique = new Set();
  for (const destination of DESTINATIONS) {
    const url = new URL(destination.url);
    assert.equal(url.protocol, "https:");
    assert.ok(["fangzew1.github.io","atlas.fwang-is373.lol"].includes(url.hostname));
    assert.equal(url.username, "");
    assert.equal(url.password, "");
    assert.ok(!unique.has(destination.id));
    unique.add(destination.id);
  }
});

test("Technical questions do not cause unsolicited navigation suggestions", () => {
  assert.deepEqual(recommendDestinations("How does ATLAS use embeddings?"), []);
});

test("Navigation questions return only registered destinations", () => {
  const recommendations = recommendDestinations("Where can I read the ATLAS case study?");
  assert.ok(recommendations.some(destination => destination.id === "atlas"));
  for (const recommendation of recommendations) {
    assert.ok(DESTINATIONS.includes(recommendation));
  }
});

test("Unknown navigation questions fall back to approved site indexes", () => {
  assert.deepEqual(recommendDestinations("Where can I find everything about an unknown subject?").map(item => item.id),
    ["projects","research","contact"]);
});


test("Whole-term matching does not confuse storage with RAG", () => {
  const recommendations = recommendDestinations("Where can I read about storage?");
  assert.equal(recommendations[0]?.id, "persistence");
  assert.ok(!recommendations.some(item => item.id === "rag"));
});

test("Sigils navigation distinguishes playable game and case study", () => {
  assert.equal(recommendDestinations("Where can I play Sigils?")[0]?.id, "sigils-live");
  assert.equal(recommendDestinations("Where is the Sigils case study?")[0]?.id, "sigils");
  assert.deepEqual(recommendDestinations("How do rituals in Sigils work?"), []);
});

test("resume and CV requests offer only the private contact form", () => {
  for (const q of ["where can i find his resume", "Can I have Fangze’s résumé?", "Can you send me his CV?", "resume", "Can I get a copy of your curriculum vitae?"]) {
    assert.equal(isResumeRequest(q), true, q);
    assert.deepEqual(recommendDestinations(q).map(item => item.id), ["contact"], q);
  }
});
test("ATLAS resume import questions are not personal resume requests", () => {
  for (const q of ["How does ATLAS import resumes?", "Where can I upload my resume?", "How can I import my CV into ATLAS?"]) {
    assert.equal(isResumeRequest(q), false, q);

  }
});

test("ATLAS resume navigation stays on the ATLAS project", () => {
  const suggested = recommendDestinations("Where can I import my resume in ATLAS?");
  assert.equal(suggested[0]?.id, "atlas");
  assert.ok(!suggested.some(item => item.id === "contact"));
});
