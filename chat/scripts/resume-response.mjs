// A deterministic, source-backed answer for the portfolio's private resume request route.
export function resumeResponseBody(document) {
  const match = document.match(/^## Resume requests\s*\n([\s\S]*?)(?=\n## |$)/m);
  if (!match?.[1]?.trim()) throw new Error("Resume request source is missing");
  const evidence = [{ passage: 1, id: "resume-request-policy", source: "09-portfolio-navigation.md", text: match[1].trim() }];
  const answer = "You can request Fangze’s resume through the Contact page. Select “Resume request” as the reason for contact and submit the form; he’ll follow up privately. [1]";
  // Use the normal completion/evidence wire format, without calling the model.
  return [
    { choices: [{ delta: { content: answer } }] },
    { choices: [{ finish_reason: "stop", delta: {} }] },
    { choices: [{ delta: { retrievedEvidence: evidence } }] },
    { type: "complete" },
  ].map(event => "data: " + JSON.stringify(event) + "\n\n").join("");
}
