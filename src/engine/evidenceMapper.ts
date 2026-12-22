import type { AnalysisValidationSummary, EvidenceReference, Requirement } from '../types/analysis';

/**
 * Validates that an EvidenceReference points to the exact substring in originalText.
 * Strictly checks: originalText.slice(startIndex, endIndex) === text
 */
export function isValidEvidence(originalText: string, ev: EvidenceReference): boolean {
  if (!ev || typeof ev.text !== 'string' || ev.text.length === 0) return false;
  if (!Number.isInteger(ev.startIndex) || !Number.isInteger(ev.endIndex)) return false;
  if (ev.startIndex < 0 || ev.endIndex > originalText.length || ev.startIndex >= ev.endIndex) return false;
  return originalText.slice(ev.startIndex, ev.endIndex) === ev.text;
}

/**
 * Attempts to repair an invalid EvidenceReference by searching for an exact match
 * in originalText nearest to `ev.startIndex`. Returns null if no exact match exists
 * (never fabricates evidence).
 */
export function repairEvidence(
  originalText: string,
  ev: EvidenceReference,
  claimedRanges: Array<{ start: number; end: number }> = []
): EvidenceReference | null {
  if (!ev || !ev.text || ev.text.trim().length === 0) return null;

  if (isValidEvidence(originalText, ev)) return ev;

  const target = ev.text;
  const candidates: number[] = [];
  let from = 0;
  while (from <= originalText.length - target.length) {
    const idx = originalText.indexOf(target, from);
    if (idx === -1) break;
    candidates.push(idx);
    from = idx + 1;
  }

  if (candidates.length === 0) return null;

  // Prefer an occurrence not already claimed, then closest to original startIndex
  const anchor = Number.isFinite(ev.startIndex) ? Math.max(0, ev.startIndex) : 0;
  candidates.sort((a, b) => {
    const aClaimed = claimedRanges.some((r) => a < r.end && a + target.length > r.start) ? 1 : 0;
    const bClaimed = claimedRanges.some((r) => b < r.end && b + target.length > r.start) ? 1 : 0;
    if (aClaimed !== bClaimed) return aClaimed - bClaimed;
    return Math.abs(a - anchor) - Math.abs(b - anchor);
  });

  const best = candidates[0];
  const repaired: EvidenceReference = {
    text: originalText.slice(best, best + target.length),
    startIndex: best,
    endIndex: best + target.length,
    requirementId: ev.requirementId,
    note: ev.note,
  };

  return isValidEvidence(originalText, repaired) ? repaired : null;
}

/**
 * Builds an exact EvidenceReference directly from a match inside a known span offset.
 */
export function createEvidenceFromSpan(
  originalText: string,
  baseStart: number,
  localIndex: number,
  matchLength: number,
  note?: string
): EvidenceReference | null {
  const startIndex = baseStart + localIndex;
  const endIndex = startIndex + matchLength;
  if (startIndex < 0 || endIndex > originalText.length || endIndex <= startIndex) {
    return null;
  }
  const text = originalText.slice(startIndex, endIndex);
  if (text.trim().length === 0) return null;
  return { text, startIndex, endIndex, note };
}

/**
 * Deduplicates identical (startIndex, endIndex) evidence entries for a single requirement.
 */
export function dedupeEvidence(refs: EvidenceReference[]): EvidenceReference[] {
  const seen = new Set<string>();
  const out: EvidenceReference[] = [];
  for (const ref of refs) {
    const key = `${ref.startIndex}:${ref.endIndex}`;
    if (!seen.has(key)) {
      seen.add(key);
      out.push(ref);
    }
  }
  return out.sort((a, b) => a.startIndex - b.startIndex);
}

/**
 * Runs a full validation pass over every requirement's evidence references.
 * Enforces the strict invariant that confirmed/unclear requirements cannot carry
 * invalid or fabricated evidence offsets.
 */
export function validateAllEvidence(
  originalText: string,
  requirements: Requirement[]
): { requirements: Requirement[]; summary: AnalysisValidationSummary } {
  let totalEvidenceChecked = 0;
  let validEvidenceCount = 0;
  let repairedEvidenceCount = 0;
  let droppedEvidenceCount = 0;

  const validatedRequirements = requirements.map((req) => {
    if (req.status === 'missing') {
      return { ...req, evidence: [] };
    }

    const nextEvidence: EvidenceReference[] = [];
    for (const ev of req.evidence) {
      totalEvidenceChecked += 1;
      const withId: EvidenceReference = { ...ev, requirementId: req.id };
      if (isValidEvidence(originalText, withId)) {
        validEvidenceCount += 1;
        nextEvidence.push(withId);
      } else {
        const repaired = repairEvidence(originalText, withId);
        if (repaired) {
          repairedEvidenceCount += 1;
          validEvidenceCount += 1;
          nextEvidence.push(repaired);
        } else {
          droppedEvidenceCount += 1;
        }
      }
    }

    const deduped = dedupeEvidence(nextEvidence);

    // If an extracted non-template requirement lost all valid evidence, downgrade to unclear with no fabricated quote
    if (deduped.length === 0 && req.meta?.sourceType === 'original-request') {
      return {
        ...req,
        status: 'unclear' as const,
        evidence: [],
        reasoning: `${req.reasoning} (Source offset could not be verified against the original text.)`,
      };
    }

    return { ...req, evidence: deduped };
  });

  const allInvariantsPass = validatedRequirements.every((req) =>
    req.evidence.every((ev) => isValidEvidence(originalText, ev))
  );

  return {
    requirements: validatedRequirements,
    summary: {
      totalEvidenceChecked,
      validEvidenceCount,
      repairedEvidenceCount,
      droppedEvidenceCount,
      allInvariantsPass,
    },
  };
}
