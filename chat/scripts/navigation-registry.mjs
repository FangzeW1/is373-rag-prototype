/**
 * Approved portfolio destinations. Never accept a URL supplied by a model.
 * These records are also the only links the interface recommends.
 */
export const DESTINATIONS = Object.freeze([
  { id: "home", label: "Portfolio home", url: "https://fangzew1.github.io/portfolio-research/", terms: ["home", "homepage", "portfolio", "introduction"] },
  { id: "projects", label: "All projects", url: "https://fangzew1.github.io/portfolio-research/projects.html", terms: ["project", "projects", "work", "applications"] },
  { id: "research", label: "Research articles", url: "https://fangzew1.github.io/portfolio-research/research.html", terms: ["research", "articles", "writing", "notes"] },
  { id: "contact", label: "Contact form", url: "https://fangzew1.github.io/portfolio-research/contact.html", terms: ["contact", "email", "reach out", "message"] },
  { id: "atlas", label: "ATLAS case study", url: "https://fangzew1.github.io/portfolio-research/atlas-case-study.html", terms: ["atlas", "jobs", "internships", "opportunities"] },
  { id: "atlas-live", label: "Try ATLAS", url: "https://atlas.fwang-is373.lol/", terms: ["atlas demo", "atlas application", "try atlas"] },
  { id: "sigils-live", label: "Play Sigils", url: "https://fangzew1.github.io/sigils/", terms: ["play sigils", "try sigils", "sigils game", "sigils demo"] },
  { id: "sigils", label: "Sigils case study", url: "https://fangzew1.github.io/portfolio-research/sigils-case-study.html", terms: ["sigils", "sigils case study", "emblem game"] },
  { id: "calculator", label: "Calculator case study", url: "https://fangzew1.github.io/portfolio-research/calculator-case-study.html", terms: ["calculator", "calculator case study"] },
  { id: "bench-bolt", label: "Bench & Bolt case study", url: "https://fangzew1.github.io/portfolio-research/bench-bolt.html", terms: ["bench", "bolt", "repair", "flask"] },
  { id: "rag", label: "RAG chatbot project", url: "https://fangzew1.github.io/portfolio-research/rag-chatbot.html", terms: ["rag", "chatbot", "knowledge explorer"] },
  { id: "rag-study", label: "RAG case study", url: "https://fangzew1.github.io/portfolio-research/rag-case-study.html", terms: ["rag architecture", "rag case study", "retrieval"] },
  { id: "career", label: "Career Pathway case study", url: "https://fangzew1.github.io/portfolio-research/career-pathway-case-study.html", terms: ["career pathway", "bls", "pathways"] },
  { id: "study", label: "Interactive study lab", url: "https://fangzew1.github.io/portfolio-research/study.html", terms: ["study", "quiz", "practice"] },
  { id: "testing", label: "Testing research", url: "https://fangzew1.github.io/portfolio-research/testing-strategy.html", terms: ["tests", "testing", "pytest", "ci"] },
  { id: "persistence", label: "Persistence research", url: "https://fangzew1.github.io/portfolio-research/persistence.html", terms: ["persistence", "storage", "database", "sqlite"] },
  { id: "authentication", label: "Authentication research", url: "https://fangzew1.github.io/portfolio-research/authentication.html", terms: ["authentication", "sessions", "security", "login"] },
  { id: "backend", label: "Backend architecture research", url: "https://fangzew1.github.io/portfolio-research/backend-architecture.html", terms: ["backend", "architecture", "flask", "nextjs"] },
  { id: "deployment", label: "Hosting research", url: "https://fangzew1.github.io/portfolio-research/hosting-infrastructure.html", terms: ["hosting", "deployment", "digitalocean", "traefik"] }
]);
const DIRECT_INTENT = /\b(where|find|navigate|navigation|go to|take me|show me|which page|link to|visit|open|how do i get|looking for|read about|play sigils|try sigils)\b/i;
// Personal resume requests are distinct from using a resume inside ATLAS.
export function isResumeRequest(question) {
  if (typeof question !== "string") return false;
  const q = question.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
  const resume = "(?:resume|cv|curriculum vitae)";
  if (!new RegExp("\\b" + resume + "\\b").test(q)) return false;
  if (new RegExp("\\b(?:fangze(?:\\s+wang)?['’]s|his|your)\\s+(?:professional\\s+)?" + resume + "\\b").test(q)) return true;
  if (/\b(?:atlas|import|upload|parse|extract|my resume|my cv|own resume|write|build|improve|review|tailor)\b/.test(q)) return false;
  return /\b(?:where|find|download|request|copy|send|share|see|view|get|have|contact|access|available|link|provide|show|receive)\b/.test(q) ||
    new RegExp("^" + resume + "[?.!]*$").test(q);
}
export function recommendDestinations(question, limit = 3) {
  if (isResumeRequest(question)) return DESTINATIONS.filter(item => item.id === "contact").slice(0, limit);
  if (typeof question !== "string" || !DIRECT_INTENT.test(question)) return [];
  const normalized = " " + question.toLowerCase().replace(/[^a-z0-9 ]/g," ").replace(/\s+/g, " ").trim() + " ";
  const hits = DESTINATIONS.map(item => ({
    item, score: item.terms.reduce((best,term) =>
      normalized.split(" ").join(" ").includes(" " + term + " ") ? Math.max(best,term.split(" ").length + (term === item.id ? 1 : 0)) : best,0)
  })).filter(hit=>hit.score>0).sort((a,b)=>b.score-a.score);
  if (!hits.length) {
    return DESTINATIONS.filter(item=>["projects","research","contact"].includes(item.id)).slice(0,limit);
  }
  return hits.slice(0,limit).map(hit=>hit.item);
}
