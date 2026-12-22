import type { SentenceSegment } from '../types/analysis';

const ABBREVIATIONS = /\b(?:Mr|Mrs|Ms|Dr|Prof|Inc|Ltd|Co|vs|e\.g|i\.e|etc|Rs|No|St|Approx|approx)$/i;

/**
 * Segments original text into sentences, bullet items, and headings while preserving
 * exact [startIndex, endIndex) offsets pointing directly into `originalText`.
 */
export function segmentText(originalText: string): SentenceSegment[] {
  if (!originalText || originalText.trim().length === 0) return [];

  const segments: SentenceSegment[] = [];
  const lines = originalText.split(/(\r?\n)/);
  let cursor = 0;

  for (const part of lines) {
    if (part === '\n' || part === '\r\n') {
      cursor += part.length;
      continue;
    }

    const lineLen = part.length;
    if (part.trim().length === 0) {
      cursor += lineLen;
      continue;
    }

    // Detect bullet or numbered list line
    const bulletMatch = part.match(/^\s*(?:[-*•▪◦]|\d+[.)])\s+/);
    const isHeading = !bulletMatch && part.trim().length < 64 && /:\s*$/.test(part.trim());

    if (bulletMatch) {
      const startOffset = bulletMatch[0].length;
      const trimmedEnd = part.replace(/\s+$/, '').length;
      if (trimmedEnd > startOffset) {
        segments.push({
          text: originalText.slice(cursor + startOffset, cursor + trimmedEnd),
          startIndex: cursor + startOffset,
          endIndex: cursor + trimmedEnd,
          kind: 'bullet',
        });
      }
      cursor += lineLen;
      continue;
    }

    if (isHeading) {
      const lead = part.length - part.trimStart().length;
      const trimmedEnd = part.replace(/\s+$/, '').length;
      segments.push({
        text: originalText.slice(cursor + lead, cursor + trimmedEnd),
        startIndex: cursor + lead,
        endIndex: cursor + trimmedEnd,
        kind: 'heading',
      });
      cursor += lineLen;
      continue;
    }

    // Split prose line into sentences while protecting abbreviations and decimals
    let segStart = 0;
    for (let i = 0; i < part.length; i++) {
      const ch = part[i];
      if (ch === '.' || ch === '!' || ch === '?') {
        const nextChar = part[i + 1];
        const prevChar = part[i - 1];

        // Decimal or currency fraction (e.g., 1.5, $40.00, v2.0)
        if (ch === '.' && /\d/.test(prevChar ?? '') && /\d/.test(nextChar ?? '')) {
          continue;
        }
        // Ellipsis
        if (ch === '.' && nextChar === '.') {
          continue;
        }
        // End of line or followed by whitespace
        const isBoundary = nextChar === undefined || /\s/.test(nextChar);
        if (!isBoundary) continue;

        // Protect abbreviations (e.g., Rs. 500, e.g. Stripe)
        const beforeDot = part.slice(segStart, i).trim();
        if (ch === '.' && ABBREVIATIONS.test(beforeDot)) {
          continue;
        }

        const rawSeg = part.slice(segStart, i + 1);
        const lead = rawSeg.length - rawSeg.trimStart().length;
        const trail = rawSeg.length - rawSeg.trimEnd().length;
        const absStart = cursor + segStart + lead;
        const absEnd = cursor + i + 1 - trail;

        if (absEnd > absStart) {
          segments.push({
            text: originalText.slice(absStart, absEnd),
            startIndex: absStart,
            endIndex: absEnd,
            kind: 'sentence',
          });
        }
        segStart = i + 1;
      }
    }

    // Remainder after last punctuation
    if (segStart < part.length) {
      const rawSeg = part.slice(segStart);
      const lead = rawSeg.length - rawSeg.trimStart().length;
      const trail = rawSeg.length - rawSeg.trimEnd().length;
      const absStart = cursor + segStart + lead;
      const absEnd = cursor + part.length - trail;
      if (absEnd > absStart) {
        segments.push({
          text: originalText.slice(absStart, absEnd),
          startIndex: absStart,
          endIndex: absEnd,
          kind: 'sentence',
        });
      }
    }

    cursor += lineLen;
  }

  return segments;
}

export interface ClauseSpan {
  text: string;
  startIndex: number;
  endIndex: number;
}

/**
 * Splits a sentence into smaller clauses around `;`, `, and/but/or/while/without`,
 * keeping exact character indices referencing `originalText`.
 * Used for localizing negations and optionality accurately (e.g.,
 * "Add a contact form, but we do not need online payments.")
 */
export function splitIntoClauses(segment: SentenceSegment, originalText: string): ClauseSpan[] {
  const clauses: ClauseSpan[] = [];
  const text = segment.text;
  const splitRegex = /(?:;|\.\s+(?=[A-Z])|,\s+(?=(?:but|however|although|whereas|while|we\s+do\s+not|we\s+don't|no\s+|without\s+|and\s+(?:we\s+|it\s+|also\s+)?(?:do\s+not|don't|optional)))|\s+(?:but|however|whereas)\s+)/gi;

  let lastIndex = 0;
  let match: RegExpExecArray | null;
  while ((match = splitRegex.exec(text)) !== null) {
    const chunkEnd = match.index;
    const raw = text.slice(lastIndex, chunkEnd);
    const lead = raw.length - raw.trimStart().length;
    const trail = raw.length - raw.trimEnd().length;
    const s = segment.startIndex + lastIndex + lead;
    const e = segment.startIndex + chunkEnd - trail;
    if (e > s) {
      clauses.push({ text: originalText.slice(s, e), startIndex: s, endIndex: e });
    }
    lastIndex = match.index + match[0].length;
  }

  const tail = text.slice(lastIndex);
  const lead = tail.length - tail.trimStart().length;
  const trail = tail.length - tail.trimEnd().length;
  const s = segment.startIndex + lastIndex + lead;
  const e = segment.startIndex + text.length - trail;
  if (e > s) {
    clauses.push({ text: originalText.slice(s, e), startIndex: s, endIndex: e });
  }

  return clauses.length > 0 ? clauses : [{ text: segment.text, startIndex: segment.startIndex, endIndex: segment.endIndex }];
}
