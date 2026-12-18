import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { resumeResponseBody } from "./resume-response.mjs";
import { consumeChatStream } from "./chat-stream.mjs";

test("resume response supplies contact guidance and exact document evidence through SSE", async () => {
  const document = await readFile(new URL("../../documents/09-portfolio-navigation.md", import.meta.url), "utf8");
  const reader = new Response(resumeResponseBody(document)).body.getReader();
  const result = await consumeChatStream(reader);
  assert.match(result.answer, /Contact page/);
  assert.match(result.answer, /Resume request/);
  assert.equal(result.evidence.length, 1);
  assert.equal(result.evidence[0].source, "09-portfolio-navigation.md");
  assert.ok(document.includes(result.evidence[0].text));
  assert.match(result.evidence[0].text, /follow up privately/);
});
test("missing source fails closed rather than inventing evidence", () => {
  assert.throws(() => resumeResponseBody("# Unrelated document"), /source is missing/);
});
