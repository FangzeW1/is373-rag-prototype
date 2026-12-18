// Shared, deterministic conversation scoping; no extra model calls or server sessions.
const PROJECTS = [
  { id: "sigils", name: "Sigils", source: "11-sigils.md", pattern: /\b(?:sigils|sigil game|emblem game|collectible emblem game)\b/i },
  { id: "career", name: "Career Pathway Explorer", source: "10-career-pathway-explorer.md", pattern: /\b(?:career pathway explorer|career pathways?|pathway explorer|is373 group (?:project|work)|career matching)\b/i },
  { id: "atlas", name: "ATLAS", source: "06-atlas.md", pattern: /\batlas\b/i },
  { id: "bench", name: "Bench & Bolt", source: "07-bench-bolt.md", pattern: /\b(?:bench\s*(?:&|and)\s*bolt|bench-bolt)\b/i },
  { id: "rag", name: "Portfolio Technical Knowledge Explorer", source: "02-rag-architecture.md", pattern: /\b(?:rag chatbot|rag assistant|knowledge explorer|portfolio assistant|this chatbot|this database|rag architecture|rag prototype)\b/i },
];
const TURN_LIMIT = 5;
const QUESTION_LIMIT = 500;
const ANSWER_LIMIT = 600;

/** Validate client-controlled history, which is context only and never trusted as evidence. */
export function boundedHistory(value) {
  if (!Array.isArray(value)) return [];
  return value.slice(-TURN_LIMIT).flatMap(turn => {
    if (!turn || typeof turn !== "object" || typeof turn.question !== "string" || typeof turn.answer !== "string") return [];
    if (!turn.question.trim() || !turn.answer.trim()) return [];
    return [{ question: turn.question.slice(0, QUESTION_LIMIT), answer: turn.answer.slice(0, ANSWER_LIMIT) }];
  });
}

export function namedProjects(question) {
  return PROJECTS.filter(project => project.pattern.test(question));
}

export function resolveConversation(question, history = []) {
  const turns = boundedHistory(history);
  const explicit = namedProjects(question);
  let selected = explicit;
  if (!selected.length) {
    // Only the previous *user question* can determine a referent. Never infer it from
    // model output, which can be wrong or polluted by unrelated retrieved passages.
    for (let i = turns.length - 1; i >= 0; i--) {
      const found = namedProjects(turns[i].question);
      if (found.length) { selected = found; break; }
    }
  }
  // An explicitly named topic supersedes old history, including in comparisons.
  // A context-free question should still use semantic search rather than be forced
  // into the previous project's documents.
  const contextual = /\b(it|its|that|this|he|his|him|they|their|those|previous|same|what about|why did|what work|compare|comparison|versus|vs\.?|different from)\b/i.test(question);
  const prior = turns.length ? [...turns].reverse().map(turn => namedProjects(turn.question)).find(found => found.length) ?? [] : [];
  // In "compare it with ATLAS", "it" refers to the last discussed project.
  // Explicit project mentions still take priority for ordinary topic switches.
  const comparison = /\b(compare|comparison|versus|vs\.?|different from)\b/i.test(question);
  if (comparison && explicit.length && prior.length) {
    selected = [...explicit, ...prior.filter(project => !explicit.some(item => item.id === project.id))];
  }
  const useProject = explicit.length > 0 || (contextual && selected.length > 0);
  const projects = useProject ? selected : [];
  const topic = projects.map(project => project.name).join(" and ");
  const retrievalQuery = projects.length ? `${topic}: ${question}` : question;
  return { projects, retrievalQuery, history: turns };
}

/** Prefer matching source documents and reject unrelated project documents. */
export function selectProjectEvidence(candidates, projects, max = 5) {
  const unique = candidates.filter((candidate, index) => !candidates.slice(0, index).some(previous =>
    String(previous.source) === String(candidate.source) && String(previous.text).trim() === String(candidate.text).trim()));
  if (!projects.length) return unique.slice(0, max);
  const primarySources = new Set(projects.map(project => project.source));
  const otherProjectSources = new Set(PROJECTS.map(project => project.source).filter(source => !primarySources.has(source)));
  // Comparisons must include both projects instead of allowing the first one's
  // chunks to fill all five slots. Preserve retrieval order within each source.
  const queues = projects.map(project => unique.filter(candidate => String(candidate.source) === project.source));
  const selected = [];
  while (selected.length < max && queues.some(queue => queue.length)) {
    for (const queue of queues) {
      if (selected.length >= max) break;
      const item = queue.shift();
      if (item) selected.push(item);
    }
  }
  if (selected.length) return selected;
  // Fail softly if a project document has not yet been ingested; never substitute
  // chunks from a different dedicated project document.
  return unique.filter(candidate => !otherProjectSources.has(String(candidate.source))).slice(0, max);
}
