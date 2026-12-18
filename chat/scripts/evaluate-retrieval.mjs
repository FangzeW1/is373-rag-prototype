import path from "node:path";
import { fileURLToPath } from "node:url";
import * as lancedb from "@lancedb/lancedb";
import { pipeline } from "@huggingface/transformers";

const cases = [
  ["How do Sigils rituals use ring and focus connections?", "11-sigils.md", /ring.*focus/s],
  ["What rarities and discovery draws does Sigils have?", "11-sigils.md", /rarity.*Discovery/s],
  ["How does Sigils handle music and sound effects?", "11-sigils.md", /music.*sound effects/is],
  ["How does ATLAS import a resume?", "06-atlas.md", /PDF.*DOCX/s],
  ["What does Career Pathway Explorer's roadmap offer?", "10-career-pathway-explorer.md", /roadmap.*skills/is],
  ["Which recruitment providers does ATLAS support today?", "06-atlas.md", /Lever.*Greenhouse.*Ashby/s],
  ["Was ATLAS an individual or group IS218 project?", "06-atlas.md", /individual IS218 creative project/i],
  ["Is Bench & Bolt a group IS218 project?", "07-bench-bolt.md", /group project/i],
  ["Was the Portfolio Technical Knowledge Explorer built individually?", "02-rag-architecture.md", /individual IS373 project/i],
  ["How does ATLAS find unfamiliar employers across different industries?", "06-atlas.md", /Lever.*Greenhouse.*Ashby/s],
  ["Are private career profiles the source of ATLAS job listings?", "06-atlas.md", /discovery.*independent of career.profile/i],
  ["Where do I find the ATLAS case study in the portfolio?", "09-portfolio-navigation.md", /ATLAS case study/i],
  ["Does the assistant automatically redirect me to a portfolio page?", "09-portfolio-navigation.md", /does not.*redirect/i],
  ["How are signed-in ATLAS career profiles saved?", "06-atlas.md", /autosave|debounce/i],
  ["How does Bench & Bolt prevent invalid repair status transitions?", "07-bench-bolt.md", /Accepted.*Completed/s],
  ["How does Bench & Bolt protect staff routes?", "07-bench-bolt.md", /CSRF/],
  ["How does the knowledge explorer retrieve passages?", "02-rag-architecture.md", /LanceDB|vector/i],
  ["How does ATLAS infer employment and workplace types safely?", "06-atlas.md", /provider.*title|conflict|inference/i],
  ["How does ATLAS distinguish confirmed deadlines from priority and rolling?", "06-atlas.md", /priority.*rolling|explicit.*priority|confirmed.*priority/i],
  ["How does the portfolio use celestial animations and reduced motion?", "01-portfolio-overview.md", /celestial|constellation/i],
  ["What happens if a streamed answer is interrupted?", "02-rag-architecture.md", /interrupt|discard/i],
  ["Where is the static portfolio hosted?", "01-portfolio-overview.md", /GitHub Pages/],
  ["How many active generation requests does the RAG demo allow?", "03-deployment-security.md", /one active generation/i],
  ["What did the original TaskNest evaluation establish?", "04-testing-development.md", /historical|November/i],
];
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const db = await lancedb.connect(path.join(root, "rag-data"));
const table = await db.openTable("documents");
const embed = await pipeline("feature-extraction", "Xenova/all-MiniLM-L6-v2");
let hits = 0;
let misses = [];
for (const [question, source, expected] of cases) {
  const vector = await embed(question, {pooling:"mean", normalize:true});
  const candidates = await table.vectorSearch(Array.from(vector.data, Number)).limit(8).toArray();
  const matches = candidates.filter((candidate, index) => !candidates.slice(0,index).some(previous => String(previous.source) === String(candidate.source) && String(previous.text).trim() === String(candidate.text).trim())).slice(0,5);
  const rank = matches.findIndex(item => item.source === source && expected.test(item.text));
  if (rank >= 0) hits++; else misses.push({question, expectedSource:source});
  console.log(JSON.stringify({question, expectedSource:source, rank:rank < 0 ? null : rank+1, retrieved:matches.map(item=>({source:item.source,distance:item._distance,text:item.text}))}));
}
console.log("Expected evidence in top five: " + hits + "/" + cases.length);
console.log("Diagnostic only: inspect misses and answer quality before choosing any relevance threshold.");
if (misses.length) console.log("Missing expected evidence: " + JSON.stringify(misses));
