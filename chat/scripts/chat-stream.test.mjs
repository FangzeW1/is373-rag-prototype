import assert from "node:assert/strict";
import test from "node:test";
import { consumeChatStream } from "./chat-stream.mjs";

function readerFor(events, fail = false) {
  const encoder = new TextEncoder();
  let offset = 0;
  const bytes = encoder.encode(events);
  return { async read() {
    if(fail && offset > 0) throw new Error("network interrupted");
    if(offset>=bytes.length) return {done:true,value:undefined};
    const next=bytes.slice(offset,Math.min(offset+13,bytes.length));
    offset+=next.length;
    return {done:false,value:next};
  }};
}
const delta = 'data: '+JSON.stringify({choices:[{delta:{content:"An explanation"}}]})+'\n\n';
const finish = 'data: '+JSON.stringify({choices:[{delta:{},finish_reason:"stop"}]})+'\n\n';
const evidence = 'data: '+JSON.stringify({choices:[{delta:{retrievedEvidence:[{source:"notes.md",text:"Evidence"}]}}]})+'\n\n';
const complete = 'data: '+JSON.stringify({type:"complete"})+'\n\n';

test("accepts completed streamed response with evidence",async()=>{
  const result=await consumeChatStream(readerFor(delta+finish+evidence+complete));
  assert.equal(result.answer,"An explanation");
  assert.deepEqual(result.evidence,[{source:"notes.md",text:"Evidence"}]);
});
test("rejects explicit provider error after partial text",async()=>{
  await assert.rejects(consumeChatStream(readerFor(delta+'data: {"error":{"message":"failure"}}\n\n')),/Provider stream error/);
});
test("rejects early EOF",async()=>{
  await assert.rejects(consumeChatStream(readerFor(delta)),/Incomplete stream/);
});
test("rejects network read rejection",async()=>{
  await assert.rejects(consumeChatStream(readerFor(delta+finish+evidence+complete,true)),/network interrupted/);
});
test("rejects completion without provider finish",async()=>{
  await assert.rejects(consumeChatStream(readerFor(delta+evidence+complete)),/Incomplete stream/);
});
test("rejects provider truncation finish reason",async()=>{
  const truncated='data: '+JSON.stringify({choices:[{delta:{},finish_reason:"length"}]})+'\n\n';
  await assert.rejects(consumeChatStream(readerFor(delta+truncated+evidence+complete)),/did not finish normally/);
});
