export function chunkText(text, size = 650, overlap = 100) {
  if (!Number.isInteger(size) || size < 1) {
    throw new RangeError("Chunk size must be a positive integer.");
  }
  if (!Number.isInteger(overlap) || overlap < 0 || overlap >= size) {
    throw new RangeError("Overlap must be a non-negative integer smaller than chunk size.");
  }

  const wordBoundaries = [];
  const sentenceBoundaries = [];
  const paragraphBoundaries = [];
  const whitespace = /\s+/g;
  let match;

  while ((match = whitespace.exec(text)) !== null) {
    const boundary = match.index + match[0].length;
    wordBoundaries.push(boundary);

    if (/(?:\r?\n[ \t]*){2,}/.test(match[0])) {
      paragraphBoundaries.push(boundary);
    }

    if (/[.!?]["'’”)\]]*$/.test(text.slice(0, match.index).trimEnd())) {
      sentenceBoundaries.push(boundary);
    }
  }

  const chunks = [];
  let start = 0;

  while (start < text.length) {
    const limit = Math.min(start + size, text.length);
    let end = text.length;

    if (limit < text.length) {
      const minimumBoundary = start + Math.floor(Math.min(size, text.length - start) / 2);
      const paragraphBoundary = paragraphBoundaries
        .filter(boundary => boundary >= minimumBoundary && boundary <= limit)
        .pop();
      const sentenceBoundary = sentenceBoundaries
        .filter(boundary => boundary >= minimumBoundary && boundary <= limit)
        .pop();
      const wordBoundary = wordBoundaries
        .filter(boundary => boundary > start && boundary <= limit)
        .pop();

      end = paragraphBoundary ?? sentenceBoundary ?? wordBoundary
        ?? wordBoundaries.find(boundary => boundary > limit)
        ?? text.length;
    }

    chunks.push(text.slice(start, end));
    if (end === text.length) break;

    const overlapTarget = end - overlap;
    const nextStart = overlap === 0
      ? end
      : wordBoundaries.find(
        boundary => boundary > start && boundary >= overlapTarget && boundary < end
      ) ?? wordBoundaries
        .filter(boundary => boundary > start && boundary < end)
        .pop()
        ?? end;

    start = nextStart;
  }

  return chunks;
}

// Keep Markdown sections separate; retain the original word-aligned fallback.
export function chunkMarkdown(text) {
  const sections = [];
  let current = "";
  let fenced = false;
  for (const line of text.split(/(?<=\n)/)) {
    if (/^\s*```/.test(line)) fenced = !fenced;
    if (!fenced && /^#{1,6}\s+/.test(line) && current.trim()) {
      // Keep consecutive headings together with their following content.
      if (current.split(/\r?\n/).some(l => l.trim() && !/^#{1,6}\s+/.test(l))) {
        sections.push(current);
        current = "";
      }
    }
    current += line;
  }
  if (current.trim()) sections.push(current);
  return sections.flatMap(section => chunkText(section, 1100, 0).filter(chunk => chunk.trim()));
}
