
"use client";

import { createElement, useEffect, useRef, useState, type ReactNode } from "react";
import { DESTINATIONS, recommendDestinations } from "../../scripts/navigation-registry.mjs";
import styles from "./page.module.css";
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
  // A generated Markdown link is not automatically trustworthy.
  // Navigation destinations are exclusively sourced from the approved registry.
  return DESTINATIONS.find(destination => destination.url === href)?.url ?? null;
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

const STORAGE_KEY = "portfolio-knowledge-explorer-v1";
type Turn = { question: string; answer: string; evidence: RetrievedEvidence[] };
function isTurn(value: unknown): value is Turn {
  if (!value || typeof value !== "object") return false;
  const turn = value as Partial<Turn>;
  return typeof turn.question === "string" && typeof turn.answer === "string" &&
    Array.isArray(turn.evidence) && turn.evidence.length > 0 && turn.evidence.every(item =>
      typeof item?.source === "string" && typeof item?.text === "string");
}
function NavigationLinks({ question }: { question: string }) {
  const suggestions = recommendDestinations(question);
  if (!suggestions.length) return null;
  return <nav className={styles.destinationLinks} aria-label="Suggested portfolio destinations">
    <strong>Suggested pages</strong>
    {suggestions.map(destination => <a key={destination.id} href={destination.url}
      target="_blank" rel="noopener noreferrer">{destination.label} ↗</a>)}
    <small>Only approved destinations are offered. Links open when you choose them.</small>
  </nav>;
}

function EvidencePanel({ evidence, keyPrefix }: { evidence: RetrievedEvidence[]; keyPrefix: string }) {
  if (!evidence.length) return null;
  const grouped = new Map<string, RetrievedEvidence[]>();
  for (const passage of evidence) {
    const entries = grouped.get(passage.source) ?? [];
    entries.push(passage);
    grouped.set(passage.source, entries);
  }
  return <section className={styles.evidence}><h2>Retrieved evidence <small>{evidence.length} {evidence.length === 1 ? "passage" : "passages"}</small></h2>
    {Array.from(grouped, ([source, passages]) => <details className={styles.source} key={source}>
      <summary>{source} <span>{passages.length} {passages.length === 1 ? "passage" : "passages"}</span></summary>
      <p>These passages were supplied to the model; retrieval does not independently verify generated claims.</p>
      <a href={`https://github.com/FangzeW1/is373-rag-prototype/blob/main/documents/${encodeURIComponent(source)}`} target="_blank" rel="noopener noreferrer">Open source document ↗</a>
      {passages.map((passage, index) => <article key={passage.id ?? index} className={styles.passage}>
        <strong>Passage {passage.passage ?? index + 1}</strong>{renderMarkdown(passage.text, `${keyPrefix}-${source}-${index}`)}
      </article>)}
    </details>)}
  </section>;
}

export default function ChatClient({ compact, portfolioEmbed, mobile, returnUrl }: { compact: boolean; portfolioEmbed: boolean; mobile: boolean; returnUrl: string }) {
  const [narrowTopLevel, setNarrowTopLevel] = useState(false);
  const mobileLayout = mobile || narrowTopLevel;
  const [history, setHistory] = useState<Turn[]>([]);
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [lastQuestion, setLastQuestion] = useState("");
  const [retrievedEvidence, setRetrievedEvidence] = useState<RetrievedEvidence[]>([]);
  const [loading, setLoading] = useState(false);
  const [phase, setPhase] = useState<"idle" | "retrieving" | "generating" | "complete" | "stopped" | "error">("idle");
  const [error, setError] = useState("");

  const inFlight = useRef(false);
  const abortRef = useRef<AbortController | null>(null);
  const conversationRef = useRef<HTMLDivElement | null>(null);
  const responseRef = useRef<HTMLElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);
  const questionRef = useRef<HTMLTextAreaElement | null>(null);
  // Session-scoped restoration survives static page navigation. Do not persist partial output.
  const [restored, setRestored] = useState(false);
  useEffect(() => {
    // Restore after hydration rather than synchronously updating state in an effect.
    const frame = window.requestAnimationFrame(() => {
      try {
        const saved = JSON.parse(sessionStorage.getItem(STORAGE_KEY) || "null");
        if (saved && Array.isArray(saved.turns)) {
          const turns = saved.turns.filter(isTurn).slice(-12);
          setHistory(turns.slice(0, -1));
          if (turns.length) {
            const recent = turns[turns.length - 1];
            setLastQuestion(recent.question);
            setAnswer(recent.answer);
            setRetrievedEvidence(recent.evidence);
            setPhase("complete");
          }
        }
      } catch { /* Storage may be unavailable in privacy contexts. */ }
      setRestored(true);
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);
  useEffect(() => {
    if (!restored || loading) return;
    const turns = [...history];
    if (phase === "complete" && lastQuestion && answer) {
      turns.push({ question: lastQuestion, answer, evidence: retrievedEvidence });
    }
    try { sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ turns: turns.slice(-12) })); }
    catch { /* No storage, in-memory behavior still works. */ }
  }, [restored, loading, history, phase, lastQuestion, answer, retrievedEvidence]);
  // Only the top-level page decides mobile layout. A desktop floating iframe
  // has a narrow viewport too, but must retain its original compact styling.
  useEffect(() => {
    if (window.parent !== window) return;
    const media = window.matchMedia("(max-width:760px)");
    const sync = () => setNarrowTopLevel(media.matches);
    const frame = window.requestAnimationFrame(sync);
    media.addEventListener("change", sync);
    return () => {
      window.cancelAnimationFrame(frame);
      media.removeEventListener("change", sync);
    };
  }, []);
  // A direct mobile visit follows the visible viewport, including the keyboard.
  // Embedded views are sized by the host iframe, so never use the top-level
  // viewport dimensions there.
  useEffect(() => {
    if (window.parent !== window) return;
    const viewport = window.visualViewport;
    if (!viewport) return;
    const sync = () => document.documentElement.style.setProperty("--chat-visible-height", viewport.height + "px");
    viewport.addEventListener("resize", sync);
    sync();
    return () => {
      viewport.removeEventListener("resize", sync);
      document.documentElement.style.removeProperty("--chat-visible-height");
    };
  }, []);
  // Only the desktop full-size portfolio embed reports its natural document height.
  // The parent verifies origin, source window and message shape.
  useEffect(() => {
    if (!portfolioEmbed || window.parent === window) return;
    // The parent redirects narrow top-level visitors to the mobile chat.
    // An iframe can itself be narrower than 760px even on a desktop host,
    // so keep reporting its natural height regardless of its own width.
    const root = document.documentElement;
    root.setAttribute("data-portfolio-rag-frame", "");
    let lastHeight = 0;
    const notify = () => {
      const content = contentRef.current;
      if (!content) return;
      const height = Math.ceil(content.getBoundingClientRect().height);
      if (height !== lastHeight && height > 0) {
        lastHeight = height;
        window.parent.postMessage({ type: "portfolio-rag-height", height }, "https://fangzew1.github.io");
      }
    };
    const observer = new ResizeObserver(notify);
    if (contentRef.current) observer.observe(contentRef.current);
    notify();
    return () => {
      observer.disconnect();
      root.removeAttribute("data-portfolio-rag-frame");
    };
  }, [portfolioEmbed]);

  useEffect(() => {
    if (!compact && !window.matchMedia("(max-width:760px)").matches) return;
    const frame = window.requestAnimationFrame(() => {
      const area = conversationRef.current;
      const response = responseRef.current;
      if (area && response) area.scrollTop += response.getBoundingClientRect().top - area.getBoundingClientRect().top;
    });
    return () => window.cancelAnimationFrame(frame);
  }, [compact, lastQuestion]);

  async function ask(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!question.trim() || inFlight.current) return;
    inFlight.current = true;
    const controller = new AbortController();
    abortRef.current = controller;

    setLoading(true);
    setPhase("retrieving");
    const submittedQuestion = question.trim();
    if (phase === "complete" && lastQuestion && answer) setHistory(items => [...items, { question: lastQuestion, answer, evidence: retrievedEvidence }]);
    setLastQuestion(submittedQuestion);
    setAnswer("");
    setQuestion("");
    let failureMessage = "The Knowledge Explorer could not complete your request. Please try again shortly.";
    setError("");
    setRetrievedEvidence([]);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        signal: controller.signal,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: submittedQuestion,
          presentationMode: compact ? "compact" : portfolioEmbed ? "portfolio" : "standalone",
          history: [...history, ...(phase === "complete" && lastQuestion && answer
            ? [{ question: lastQuestion, answer }] : [])].slice(-5).map(turn => ({
            question: turn.question.slice(0, 500), answer: turn.answer.slice(0, 600)
          }))
        }),
      });

      if (!response.ok) {
        if (response.status === 429) {
          const data = await response.json().catch(() => null);
          failureMessage = data?.error === "Hourly demo limit reached. Try again later."
            ? "The hourly Knowledge Explorer limit has been reached. Please try again later."
            : data?.error === "Demo is busy. Try again shortly."
              ? "The Knowledge Explorer is answering another question. Please try again shortly."
              : "The Knowledge Explorer is temporarily rate-limited. Please wait a moment before trying again.";
        } else if (response.status === 400 || response.status === 413) {
          failureMessage = "Please enter a valid question of up to 2,000 characters.";
        } else if (response.status >= 500) {
          failureMessage = "The Knowledge Explorer service is temporarily unavailable. Please try again shortly.";
        }
        throw new Error("HTTP " + response.status);
      }
      if (!response.body || !response.headers.get("content-type")?.includes("text/event-stream")) {
        throw new Error("Unexpected response format");
      }

      const reader = response.body.getReader();
      try {
        const result = await consumeChatStream(reader, (partialAnswer: string) => { setAnswer(partialAnswer); setPhase("generating"); });
        setAnswer(
          result.answer
            .replace(/^\s*\*?Source:\s*[^\n]+\*?\s*$/gim, "")
            .replace(/\n{3,}/g, "\n\n")
            .trim()
        );
        const evidence = result.evidence.filter((item: RetrievedEvidence) => item.source.trim() && item.text.trim());
        if (!evidence.length) {
          failureMessage = "No inspectable source passages were returned. Please try again.";
          throw new Error("Missing retrieved evidence");
        }
        setRetrievedEvidence(evidence);
        setPhase("complete");
      } finally {
        reader.releaseLock();
      }
    } catch (err) {
      console.warn("Knowledge Explorer request failed:", err);
      setAnswer("");
      setRetrievedEvidence([]);
      setQuestion(current => current || submittedQuestion);
      setError(controller.signal.aborted ? "Generation stopped. The incomplete response was discarded." : failureMessage);
      setPhase(controller.signal.aborted ? "stopped" : "error");
    } finally {
      abortRef.current = null;
      inFlight.current = false;
      setLoading(false);
    }
  }

  function clearConversation() {
    if (inFlight.current) return;
    setHistory([]);
    setLastQuestion("");
    setAnswer("");
    setRetrievedEvidence([]);
    setPhase("idle");
    setError("");
    setQuestion("");
    try { sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ turns: [] })); } catch { /* Storage may be unavailable. */ }
    if (portfolioEmbed) {
      window.parent.postMessage({ type: "portfolio-rag-reset-scroll" }, "https://fangzew1.github.io");
      questionRef.current?.focus({ preventScroll: true });
    }
  }

  const suggestions = [
    "What projects has Fangze worked on?",
    "What are Fangze's technical skills and interests?",
    "What makes ATLAS different from other job platforms?",
    "What is Bench & Bolt, and what did Fangze contribute?",
  ];
  return (
    <main data-chat-mode={compact ? "compact" : portfolioEmbed ? "portfolio" : "standalone"} data-chat-layout={mobileLayout ? "mobile" : "desktop"} className={`${styles.shell} ${compact ? styles.embedded : ""} ${portfolioEmbed ? styles.portfolioEmbed : ""}`}>
      {compact && mobileLayout && <header className={styles.mobileHeader}>
        <div><strong>✦ RAG-powered portfolio guide</strong><span>Knowledge Explorer</span></div>
        <a className={styles.mobileClose} href={returnUrl} aria-label="Return to portfolio">×</a>
      </header>}
      {!compact && !portfolioEmbed && <header className={styles.nav}>
        <a className={styles.brand} target="_top" href="https://fangzew1.github.io/portfolio-research/">✦ <span>Fangze Wang <small>/ Knowledge Explorer</small></span></a>
        <a target="_top" href="https://fangzew1.github.io/portfolio-research/projects.html">← Portfolio</a>
      </header>}
      <div className={styles.content} ref={contentRef}>
        <section className={styles.intro}>
          {!compact && <p className={styles.mobileIntro}>Ask me about Fangze and his projects.</p>}
          {!compact && <div className={styles.stars} aria-hidden="true">✦ · ✧ · ✦</div>}
          {!compact && <p className={styles.eyebrow}>PORTFOLIO / DOCUMENT-GROUNDED AI</p>}
          {!compact && <h1>Explore the thinking behind the work<span>.</span></h1>}
          {compact ? <p>Ask me about Fangze and his projects.</p> : <p>Ask about Fangze’s projects, architecture, engineering decisions, deployment, and testing.</p>}
        </section>
        <div className={styles.conversation} ref={conversationRef}>
        {!answer && !loading && history.length === 0 && <section className={styles.examples} aria-label="Suggested questions">
          <h2>START A CONVERSATION</h2>
          <div className={styles.promptGrid}>
            {suggestions.map(item => <button key={item} type="button" onClick={() => { setQuestion(item); document.getElementById("question-input")?.focus(); }}>{item}<span aria-hidden="true">↗</span></button>)}
          </div>
        </section>}
        {history.map((turn, index) => <div key={index}>
          <div className={styles.questionBubble}><span>YOU</span><p>{turn.question}</p></div>
          <section className={styles.response}><div className={styles.responseTop}>✦ KNOWLEDGE EXPLORER</div><div className={styles.markdown}>{renderMarkdown(turn.answer, `history-${index}`)}</div>
          <NavigationLinks question={turn.question} />
          <EvidencePanel evidence={turn.evidence} keyPrefix={`history-${index}`} /></section>
        </div>)}
        {(answer || loading || error) && <>
          {lastQuestion && <div className={styles.questionBubble}><span>YOU</span><p>{lastQuestion}</p></div>}
          <section ref={responseRef} className={styles.response} aria-busy={loading}>
          <div className={styles.responseTop}><span aria-hidden="true">✦</span> KNOWLEDGE EXPLORER
            <span className={styles.status} role="status">{phase === "retrieving" ? "Retrieving evidence…" : phase === "generating" ? "Writing response…" : phase === "complete" ? "Complete" : phase === "stopped" ? "Stopped" : "Interrupted"}</span>
          </div>
          {error && <p role="alert" className={styles.notice}>{error}</p>}
          <div className={styles.markdown}>
            {answer ? renderMarkdown(answer, "answer") : <p>{loading ? "Searching project documents…" : "Ask another question to continue."}</p>}
            {loading && answer && <span className={styles.cursor} aria-hidden="true">▍</span>}
          </div>
          {phase === "complete" && <NavigationLinks question={lastQuestion} />}
          <EvidencePanel evidence={retrievedEvidence} keyPrefix="answer" />
        </section></>}
        </div>
        <div className={styles.dock}>
          <div className={styles.conversationActions}><button type="button" onClick={clearConversation} disabled={loading || (!history.length && !answer && !lastQuestion)} aria-label="Clear completed conversation">Clear conversation</button></div>
          <form className={styles.composer} onSubmit={ask}>
            <label htmlFor="question-input" className={styles.visuallyHidden}>Ask a question about the projects</label>
            <textarea ref={questionRef} id="question-input" value={question} onChange={event => setQuestion(event.target.value)}
              placeholder={compact || mobileLayout ? "Ask about Fangze’s work…" : "Ask about Fangze’s projects, research, or technologies…"}
              onKeyDown={event => { if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) { event.preventDefault(); event.currentTarget.form?.requestSubmit(); } }}
              rows={2} maxLength={2000} aria-describedby="composer-hint" />
            <div className={styles.controls}><span id="composer-hint">{question.length}/2000<span className={styles.keyboardHint}> · Enter to ask · Shift+Enter for a new line</span></span>
              {loading ? <button className={styles.stop} type="button" onClick={() => abortRef.current?.abort()}>■ Stop</button>
                : <button className={styles.send} type="submit" aria-label="Ask question" disabled={!question.trim()}>↑</button>}
            </div>
          </form>
          <p className={styles.disclaimer}>
            <span className={compact ? undefined : styles.mobileDisclaimer}>Answers may be inaccurate. Inspect evidence. Completed chats stay in this tab when storage is available. Do not submit sensitive information.</span>
            {!compact && <span className={styles.desktopDisclaimer}>Each question is retrieved independently. Completed turns are retained in this browser tab when storage is available. Generated answers may contain mistakes. Inspect evidence before relying on a claim. Do not submit sensitive information.</span>}
          </p>
        </div>
      </div>
    </main>
  );
}
