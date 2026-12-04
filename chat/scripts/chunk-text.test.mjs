import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { chunkText, chunkMarkdown } from "./chunk-text.mjs";

function assertCompleteWordAlignedCoverage(text, chunks) {
  let previousStart = -1;
  let coveredUntil = 0;

  for (const chunk of chunks) {
    const start = text.indexOf(chunk, previousStart + 1);
    assert.notEqual(start, -1, "each chunk should be an original text slice");
    const end = start + chunk.length;

    assert.ok(start <= coveredUntil, "chunks should overlap or touch without gaps");
    assert.ok(end > coveredUntil, "each chunk should advance coverage");
    assert.ok(start === 0 || /\s/.test(text[start - 1]), "chunk start should not split a word");
    assert.ok(end === text.length || /\s/.test(text[end - 1]), "chunk end should not split a word");

    previousStart = start;
    coveredUntil = end;
  }

  assert.equal(coveredUntil, text.length, "all source characters should be covered");
}

test("prefers paragraph boundaries and retains overlapping source coverage", () => {
  const text = [
    "First paragraph. ".repeat(22).trim(),
    "Second paragraph. ".repeat(22).trim(),
    "Third paragraph. ".repeat(22).trim()
  ].join("\n\n");
  const chunks = chunkText(text);

  assert.ok(chunks.length > 1);
  assert.ok(chunks[0].endsWith("\n\n"));
  assertCompleteWordAlignedCoverage(text, chunks);
});

test("falls back to sentence and word boundaries for long passages", () => {
  const firstSentence = Array.from({ length: 20 }, (_, index) => `unique${index}`).join(" ");
  const laterSentences = Array.from({ length: 100 }, (_, index) => `detail${index}`).join(" ");
  const sentenceText = `The first sentence contains ${firstSentence}. ${laterSentences}`;
  const sentenceChunks = chunkText(sentenceText, 300, 25);
  assert.ok(sentenceChunks[0].trimEnd().endsWith("."));
  assertCompleteWordAlignedCoverage(sentenceText, sentenceChunks);

  const wordText = Array.from({ length: 60 }, (_, index) => `word${index}`).join(" ");
  const wordChunks = chunkText(wordText, 30, 5);
  assertCompleteWordAlignedCoverage(wordText, wordChunks);

  const nonOverlappingChunks = chunkText(wordText, 30, 0);
  assert.equal(
    nonOverlappingChunks.reduce((total, chunk) => total + chunk.length, 0),
    wordText.length
  );
});

test("keeps an overlong word intact and rejects settings that could prevent progress", () => {
  const text = `${"x".repeat(80)} tail`;
  const chunks = chunkText(text, 20, 5);

  assert.equal(chunks[0], `${"x".repeat(80)} `);
  assertCompleteWordAlignedCoverage(text, chunks);
  assert.throws(() => chunkText("text", 0), RangeError);
  assert.throws(() => chunkText("text", 10, 10), RangeError);
});

test("covers every active Markdown source without splitting words", async () => {
  const documentsDir = path.resolve(
    path.dirname(fileURLToPath(import.meta.url)),
    "../../documents"
  );
  const filenames = (await readdir(documentsDir))
    .filter(filename => filename.endsWith(".md"))
    .sort();

  for (const filename of filenames) {
    const text = await readFile(path.join(documentsDir, filename), "utf8");
    assertCompleteWordAlignedCoverage(text, chunkText(text));
  }
});


test("Markdown sections stay separate without dangling next headings", () => {
  const source = "# Project\n\n## Calculator\n\nDocker deployment.\n\n## Career\n\nCareer plans.\n";
  const chunks = chunkMarkdown(source);
  assert.equal(chunks.length, 2);
  assert.match(chunks[0], /Docker deployment/);
  assert.doesNotMatch(chunks[0], /Career/);
  assert.equal(chunks.join(""), source);
});
