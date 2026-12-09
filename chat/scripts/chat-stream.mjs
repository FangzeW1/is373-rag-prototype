// A stream completes only after the model finished normally and the server appended evidence.
export function parseStreamEvent(event) {
  const dataLines = event.split(/\r?\n/).filter(line => line.startsWith("data:"))
    .map(line => line.slice(5).trimStart());
  if (!dataLines.length) return null;
  const data = dataLines.join("\n");
  if (data === "[DONE]") return { type: "provider-done" };
  let parsed;
  try { parsed = JSON.parse(data); } catch {
    throw new Error("Invalid stream event");
  }
  if (parsed.error) throw new Error("Provider stream error");
  if (parsed.type === "complete") return { type: "complete" };
  if (parsed.type === "stream-error") throw new Error("Stream interrupted");
  const choice = parsed.choices?.[0];
  if (choice?.finish_reason && choice.finish_reason !== "stop") {
    throw new Error("Model did not finish normally");
  }
  const delta = choice?.delta;
  if (Array.isArray(delta?.retrievedEvidence)) {
    const evidence = delta.retrievedEvidence.filter(item =>
      typeof item === "object" && item !== null &&
      typeof item.source === "string" && typeof item.text === "string"
    );
    return { type: "evidence", evidence };
  }
  if (choice?.finish_reason === "stop") return { type: "model-finished" };
  if (typeof delta?.content === "string") return { type: "token", token: delta.content };
  return null;
}

/** @param {{read: () => Promise<{done: boolean, value?: Uint8Array}>}} reader
 * @param {(answer: string) => void} [onUpdate]
 */
export async function consumeChatStream(reader, onUpdate = () => {}) {
  const decoder = new TextDecoder();
  let buffer = "";
  let answer = "";
  let evidence = [];
  let modelFinished = false;
  let evidenceReceived = false;
  let completed = false;
  while (true) {
    const {done,value} = await reader.read();
    if (done) break;
    buffer += decoder.decode(value,{stream:true});
    buffer = buffer.replace(/\r\n/g,"\n");
    const events=buffer.split("\n\n");
    buffer=events.pop() ?? "";
    for(const event of events){
      const parsed=parseStreamEvent(event);
      if(!parsed) continue;
      if(completed) throw new Error("Unexpected data after completion");
      if(parsed.type==="token") {
        answer += parsed.token;
        onUpdate(answer);
      } else if(parsed.type==="model-finished") modelFinished=true;
      else if(parsed.type==="evidence"){evidence=parsed.evidence;evidenceReceived=true;}
      else if(parsed.type==="complete"){
        if(!modelFinished || !evidenceReceived) throw new Error("Incomplete stream");
        completed=true;
      }
    }
  }
  buffer += decoder.decode();
  if(buffer.trim()) throw new Error("Truncated event");
  if(!completed || !modelFinished || !evidenceReceived || !answer.trim()) {
    throw new Error("Incomplete stream");
  }
  return {answer,evidence};
}
