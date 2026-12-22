export interface NormalizedDocument {
  /** Exact untouched original text submitted by the user */
  originalText: string;
  /** Safe normalized copy used internally for matching (preserves exact char length 1:1 with originalText) */
  matchText: string;
  wordCount: number;
  charCount: number;
  lineCount: number;
  isEmpty: boolean;
}

/**
 * Produces a 1:1 index-aligned matching view without EVER altering originalText.
 * Smart quotes, non-breaking spaces, and CRLF are normalized carefully so indices
 * remain valid against originalText whenever possible.
 */
export function normalizeRequest(rawText: string): NormalizedDocument {
  const originalText = typeof rawText === 'string' ? rawText : '';

  // Single-character replacements preserve exact character indices 1:1
  const matchText = originalText
    .replace(/\u2018|\u2019/g, "'")
    .replace(/\u201C|\u201D/g, '"')
    .replace(/\u00A0/g, ' ')
    .replace(/\u2013|\u2014/g, '-');

  const trimmed = originalText.trim();
  const wordCount = trimmed.length === 0 ? 0 : trimmed.split(/\s+/).length;
  const lineCount = originalText.length === 0 ? 0 : originalText.split(/\r?\n/).length;

  return {
    originalText,
    matchText,
    wordCount,
    charCount: originalText.length,
    lineCount,
    isEmpty: trimmed.length === 0,
  };
}
