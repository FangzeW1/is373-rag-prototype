
"use client";

import { createElement, useRef, useState, type ReactNode } from "react";
import { consumeChatStream } from "../../scripts/chat-stream.mjs";

type RetrievedEvidence = {
  passage?: number;
  id?: string;
  source: string;
  text: string;
};

const headingTags = ["h1", "h2", "h3", "h4", "h5", "h6"] as const;
const inlineMarkdownPattern = /(\*\*[^*]+\*\*|__[^_]+__|`[^`]+`|\*[^*\n]+\*|_[^_\n]+_|\[[^\]]+\]\([^)]+\))/g;

function safeMarkdownHref(href: string) {
  if ((href.startsWith("/") && !href.startsWith("//")) || href.startsWith("#")) {
    return href;
  }

  try {
    const url = new URL(href);
    return url.protocol === "http:" || url.protocol === "https:"
      ? url.toString()
      : null;
  } catch {
    return null;
  }
}

function renderInlineMarkdown(text: string, keyPrefix: string): ReactNode[] {
  return text.split(inlineMarkdownPattern).filter(Boolean).map((part, index) => {
    const key = `${keyPrefix}-${index}`;

    if (part.startsWith("**") || part.startsWith("__")) {
      return <strong key={key}>{part.slice(2, -2)}</strong>;
    }
    if (part.startsWith("*") || part.startsWith("_")) {
      return <em key={key}>{part.slice(1, -1)}</em>;
    }
    if (part.startsWith("`")) {
      return <code key={key}>{part.slice(1, -1)}</code>;
    }

    const link = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (link) {
      const href = safeMarkdownHref(link[2]);
      return href
        ? <a key={key} href={href} target="_blank" rel="noopener noreferrer">{link[1]}</a>
        : link[1];
    }

    return part;
  });
}

function isMarkdownBlockStart(line: string) {
  return /^\s*(?:#{1,6}\s|```|>|[-*+]\s|\d+[.)]\s|(?:-{3,}|\*{3,}|_{3,})\s*$)/.test(line);
}

function renderMarkdown(text: string, keyPrefix: string): ReactNode[] {
  const lines = text.split(/\r?\n/);
  const blocks: ReactNode[] = [];
  let index = 0;

  while (index < lines.length) {
    const line = lines[index];
    if (!line.trim()) {
      index++;
      continue;
    }

    const key = `${keyPrefix}-block-${index}`;
    const heading = line.match(/^\s*(#{1,6})\s+(.+)$/);
    if (heading) {
      const Tag = headingTags[heading[1].length - 1];
      blocks.push(createElement(Tag, { key }, ...renderInlineMarkdown(heading[2], key)));
      index++;
      continue;
    }

    if (/^\s*```/.test(line)) {
      const codeLines: string[] = [];
      index++;
      while (index < lines.length && !/^\s*```/.test(lines[index])) {
        codeLines.push(lines[index]);
        index++;
      }
      if (index < lines.length) index++;
      blocks.push(<pre key={key}><code>{codeLines.join("\n")}</code></pre>);
      continue;
    }

    if (/^\s*(?:-{3,}|\*{3,}|_{3,})\s*$/.test(line)) {
      blocks.push(<hr key={key} />);
      index++;
      continue;
    }

    if (/^\s*>/.test(line)) {
      const quoteLines: string[] = [];
      while (index < lines.length && /^\s*>/.test(lines[index])) {
        quoteLines.push(lines[index].replace(/^\s*>\s?/, ""));
        index++;
      }
      blocks.push(
        <blockquote key={key}>
          {renderInlineMarkdown(quoteLines.join(" "), key)}
        </blockquote>
      );
      continue;
    }

    const firstListItem = line.match(/^\s*(?:[-*+]\s+|\d+[.)]\s+)/);
    if (firstListItem) {
      const ordered = /^\s*\d+[.)]\s+/.test(line);
      const items: ReactNode[] = [];
      while (index < lines.length) {
        const item = lines[index].match(/^\s*(?:[-*+]\s+|\d+[.)]\s+)(.+)$/);
        if (!item || /^\s*\d+[.)]\s+/.test(lines[index]) !== ordered) break;
        items.push(
          <li key={`${key}-item-${index}`}>
            {renderInlineMarkdown(item[1], `${key}-item-${index}`)}
          </li>
        );
        index++;
      }
      blocks.push(ordered ? <ol key={key}>{items}</ol> : <ul key={key}>{items}</ul>);
      continue;
    }

    const paragraph = [line];
    index++;
    while (index < lines.length && lines[index].trim() && !isMarkdownBlockStart(lines[index])) {
      paragraph.push(lines[index]);
      index++;
    }
    blocks.push(
      <p key={key} style={{ margin: "8px 0", whiteSpace: "normal" }}>
        {renderInlineMarkdown(paragraph.join(" "), key)}
      </p>
    );
  }

  return blocks;
}

export default function Home() {
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [retrievedEvidence, setRetrievedEvidence] = useState<RetrievedEvidence[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const inFlight = useRef(false);
  const abortRef = useRef<AbortController | null>(null);
  const evidenceGroups = new Map<string, RetrievedEvidence[]>();
  for (const evidence of retrievedEvidence) {
    const passages = evidenceGroups.get(evidence.source) ?? [];
    passages.push(evidence);
    evidenceGroups.set(evidence.source, passages);
  }

  async function ask(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!question.trim() || inFlight.current) return;
    inFlight.current = true;
    const controller = new AbortController();
    abortRef.current = controller;

    setLoading(true);
    const previousAnswer = answer;
    setAnswer("");
    const previousEvidence = retrievedEvidence;
    let failureMessage = "The demo could not complete your request. Please try again shortly.";
    setError("");
    setRetrievedEvidence([]);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        signal: controller.signal,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question }),
      });

      if (!response.ok) {
        if (response.status === 429) {
          const data = await response.json().catch(() => null);
          failureMessage = data?.error === "Hourly demo limit reached. Try again later."
            ? "The hourly demo limit has been reached. Please try again later."
            : data?.error === "Demo is busy. Try again shortly."
              ? "The demo is answering another question. Please try again shortly."
              : "The demo is temporarily rate-limited. Please wait a moment before trying again.";
        } else if (response.status === 400 || response.status === 413) {
          failureMessage = "Please enter a valid question of up to 2,000 characters.";
        } else if (response.status >= 500) {
          failureMessage = "The demo service is temporarily unavailable. Please try again shortly.";
        }
        throw new Error("HTTP " + response.status);
      }
      if (!response.body || !response.headers.get("content-type")?.includes("text/event-stream")) {
        throw new Error("Unexpected response format");
      }

      const reader = response.body.getReader();
      try {
        const result = await consumeChatStream(reader, (partialAnswer: string) => setAnswer(partialAnswer));
        setAnswer(
          result.answer
            .replace(/^\s*\*?Source:\s*[^\n]+\*?\s*$/gim, "")
            .replace(/\n{3,}/g, "\n\n")
            .trim()
        );
        setRetrievedEvidence(result.evidence);
      } finally {
        reader.releaseLock();
      }
    } catch (err) {
      console.warn("Demo request failed:", err);
      setAnswer(previousAnswer);
      setRetrievedEvidence(previousEvidence);
      setError(controller.signal.aborted ? "Generation stopped. The incomplete response was discarded." : failureMessage);
    } finally {
      abortRef.current = null;
      inFlight.current = false;
      setLoading(false);
    }
  }

  return (
    <main
      style={{
        maxWidth: 760,
        margin: "24px auto",
        padding: 24,
        fontFamily: "system-ui, sans-serif",
      }}
    >
      <h1>RAG Chatbot</h1>
      <p style={{ margin: "8px 0 24px", lineHeight: 1.55 }}>A portfolio technical knowledge explorer covering the engineering decisions, architecture, deployment, testing, and limitations behind my projects.</p>

      <form onSubmit={ask}>
        <label htmlFor="question-input" style={{ display: "block", fontWeight: 600, marginBottom: 8 }}>
          Ask a question about my projects
        </label>
        <p id="question-guidance" style={{ margin: "0 0 8px", fontSize: 14 }}>
          Ask about documented engineering decisions, architecture, or testing (up to 2,000 characters).
        </p>
        <textarea
          id="question-input"
          aria-describedby="question-guidance"
          value={question}
          onChange={(event) => setQuestion(event.target.value)}
          placeholder="Ask about my projects…"
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
              event.preventDefault();
              event.currentTarget.form?.requestSubmit();
            }
          }}
          rows={4}
          maxLength={2000}
          style={{
            width: "100%",
            font: "inherit",
            lineHeight: 1.5,
            padding: 12,
            border: "1px solid #888",
            borderRadius: 8,
            color: "#111",
            background: "#fff",
          }}
        />

        <button
          type="submit"
          aria-label="Submit question"
          disabled={loading || !question.trim()}
          style={{
            marginTop: 12,
            padding: "10px 18px",
            borderRadius: 8,
            background: "#245fc4",
            color: "white",
            cursor: loading ? "wait" : "pointer",
            opacity: loading || !question.trim() ? 0.65 : 1,
          }}
        >
          {loading ? "Generating…" : "↑"}
        </button>
        {loading && <button type="button" onClick={() => abortRef.current?.abort()} style={{ marginLeft: 12, padding: "10px 18px" }}>Stop generation</button>}
      </form>

      {error && (
        <div role="alert" style={{ marginTop: 16, padding: 14, border: "1px solid #e5c98b", borderRadius: 8, background: "#fff8e8", color: "#674900" }}>
          <strong>Demo notice</strong>
          <p style={{ margin: "4px 0 0" }}>{error}</p>
          {answer && <p style={{ margin: "4px 0 0" }}>Your previous response is shown below.</p>}
        </div>
      )}
      {loading && <p role="status">Retrieving documents and generating a response…</p>}

      <section aria-busy={loading} style={{ marginTop: 32, lineHeight: 1.6 }}>
        <h2>{error && answer ? "Previous response" : "Response"}</h2>
        <div className="answer-markdown" style={{ margin: "12px 0 24px" }}>
          {answer ? renderMarkdown(answer, "answer") : <p>{loading ? "Retrieving evidence…" : "No response yet."}</p>}
          {loading && answer && <span aria-hidden="true">▍</span>}
        </div>
        {Array.from(evidenceGroups, ([source, passages]) => (
          <details
            key={source}
            style={{
              marginTop: 10,
              padding: "10px 12px",
              border: "1px solid #d5dbe5",
              borderRadius: 8,
              background: "#f8faff",
              color: "#1f2937",
            }}
          >
            <summary style={{ cursor: "pointer", fontWeight: 600 }}>
              Source evidence · {source} · {passages.length}{" "}
              {passages.length === 1 ? "passage" : "passages"}
            </summary>
            <p style={{ margin: "10px 0 6px", fontSize: 14, color: "#333" }}>
              Retrieved passages are numbered to match answer references. References are model-generated and not independently verified.
            </p>
            <a
              href={`https://github.com/FangzeW1/is373-rag-prototype/blob/main/documents/${encodeURIComponent(source)}`}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                fontSize: 14,
                color: "#1d4ed8",
                textDecoration: "underline",
              }}
            >
              Open Markdown document
            </a>
            {passages.map((passage, index) => (
              <article
                key={`${source}-${index}`}
                style={{
                  marginTop: 12,
                  paddingTop: 10,
                  borderTop: "1px solid #d5dbe5",
                  fontSize: 13,
                  lineHeight: 1.6,
                }}
              >
                <strong>Passage {passage.passage ?? index + 1}</strong>
                <div style={{ whiteSpace: "normal" }}>
                  {renderMarkdown(passage.text, `${source}-${index}`)}
                </div>
              </article>
            ))}
          </details>
        ))}
      </section>
    </main>
  );
}
