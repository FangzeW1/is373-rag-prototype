import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
const route = readFileSync(new URL("../src/app/api/chat/route.ts", import.meta.url), "utf8");
const page = readFileSync(new URL("../src/app/chat-client.tsx", import.meta.url), "utf8");
const css = readFileSync(new URL("../src/app/page.module.css", import.meta.url), "utf8");
const globalCss = readFileSync(new URL("../src/app/globals.css", import.meta.url), "utf8");

test("GPT-OSS requests use supported low reasoning and completion-token budget", () => {
  assert.match(route, /model: "openai\/gpt-oss-20b"/);
  assert.match(route, /reasoning_effort: "low"/);
  assert.match(route, /max_completion_tokens: presentationMode === "compact" \? 1400 : 2400/);
  assert.doesNotMatch(route, /max_tokens:/);
});
test("non-stop model endings remain rejected with diagnostic finish reasons", () => {
  assert.match(route, /finishReason && finishReason !== "stop"/);
  assert.match(route, /Groq completion ended unexpectedly/);
  assert.match(route, /finishReason, model:/);
  assert.match(route, /modelFinished, providerDone/);
});
test("compact system instruction is conversational, brief and grounded", () => {
  assert.match(route, /Aim for 35–60 words/);
  assert.match(route, /Refer to him as Fangze/);
  assert.match(route, /Only reference passage numbers supplied in the context/);
});
test("both chat presentations use the same four prompts", () => {
  const questions = [
    "What projects has Fangze worked on?",
    "What are Fangze's technical skills and interests?",
    "What makes ATLAS different from other job platforms?",
    "What is Bench & Bolt, and what did Fangze contribute?",
  ];
  for (const question of questions) assert.ok(page.includes(question));
  assert.match(page, /const suggestions = \[/);
  assert.doesNotMatch(page, /technicalSuggestions|compactSuggestions/);
});
test("iframe reports intrinsic content height and never viewport scrollHeight", () => {
  assert.match(page, /content\.getBoundingClientRect\(\)\.height/);
  assert.match(page, /observer\.observe\(contentRef\.current\)/);
  assert.doesNotMatch(page, /document\.documentElement\.scrollHeight|document\.body\.scrollHeight/);
  assert.match(page, /portfolio-rag-reset-scroll/);
  assert.match(page, /https:\/\/fangzew1\.github\.io/);
  assert.match(css, /\.portfolioEmbed \.content \{height:auto;min-height:0;\}/);
  assert.match(globalCss, /body:has\(main\[data-chat-mode="portfolio"\]\)/);
});
test("floating chat has condensed intro and a single scrolling conversation", () => {
  assert.match(page, /compact \? <p>Ask me about Fangze and his projects\.<\/p>/);
  assert.match(css, /\.embedded \.conversation \{flex:1 1 auto;min-height:0;min-width:0;overflow-y:auto/);
  assert.match(css, /\.embedded \.dock \{flex:0 0 auto;position:static/);
});

test("completed answers retain inspectable retrieval regardless of citation formatting", () => {
  assert.match(page, /setRetrievedEvidence\(evidence\)/);
  assert.match(page, /if \(!evidence.length\) \{/);
  assert.match(page, /throw new Error\("Missing retrieved evidence"\)/);
  assert.match(page, /turn.evidence.length > 0/);
  assert.doesNotMatch(page, /cited.has\(item.passage\)/);
  assert.doesNotMatch(page, /"The demo|"The hourly demo/);
});

test("first render uses server-selected compact mode and compact fills the iframe", () => {
  const entry = readFileSync(new URL("../src/app/page.tsx", import.meta.url), "utf8");
  assert.match(entry, /const params = await searchParams/);
  assert.match(entry, /const compact = params.compact === "1"/);
  assert.match(entry, /<ChatClient compact={compact} portfolioEmbed={portfolioEmbed}/);
  assert.doesNotMatch(page, /useSyncExternalStore|serverEmbedded/);
  assert.match(css, /\.embedded \{position:fixed;inset:0;display:flex;flex-direction:column;width:100%;height:100%/);
  assert.match(css, /\.embedded \.content \{display:flex;flex-direction:column;flex:1 1 0;min-width:0;min-height:0;width:100%;max-width:none/);
});

test("mobile chat uses a top-level route, with narrow desktop iframes excluded from mobile styles", () => {
  assert.match(css, /@media\(max-width:760px\)/);
  assert.match(css, /\.shell\[data-chat-layout="mobile"\] \.content/);
  assert.match(css, /flex:1 1 0;width:100%;min-width:0;min-height:0;\s*overflow-y:auto/);
  assert.match(css, /\.shell\[data-chat-layout="mobile"\] \.dock/);
  assert.match(css, /font-size:16px;line-height:1\.35/);
  assert.match(page, /if \(window\.parent !== window\) return;/);
  assert.match(page, /data-chat-layout=\{mobileLayout \? "mobile" : "desktop"\}/);
  assert.match(page, /aria-label="Return to portfolio"/);
  assert.match(page, /window\.visualViewport/);
  const entry = readFileSync(new URL("../src/app/page.tsx", import.meta.url), "utf8");
  assert.match(entry, /const mobile = compact && params\.mobile === "1"/);
  assert.match(entry, /candidate\.origin === portfolioOrigin/);
});
