import { AMBIGUITY_RULES } from '../data/ambiguityRules';
import type { AmbiguityDetail, EvidenceReference, Priority, RequirementCategory, SentenceSegment } from '../types/analysis';
import { createEvidenceFromSpan } from './evidenceMapper';

export interface DetectedAmbiguity {
  ruleId: string;
  key: string;
  title: string;
  description: string;
  category: RequirementCategory;
  priority: Priority;
  evidence: EvidenceReference;
  detail: AmbiguityDetail;
}

/**
 * Detects vague or subjective requirement expressions while checking the surrounding
 * sentence for measurable/quantified criteria (specificity guard).
 *
 * Example:
 *  - "The website should load quickly." -> FLAGGED as unclear.
 *  - "The homepage should load within two seconds on a standard broadband connection." -> NOT flagged.
 */
export function detectAmbiguities(
  originalText: string,
  matchText: string,
  segments: SentenceSegment[]
): DetectedAmbiguity[] {
  const results: DetectedAmbiguity[] = [];
  const seenKeys = new Set<string>();

  for (const segment of segments) {
    const segMatchText = matchText.slice(segment.startIndex, segment.endIndex);

    for (const rule of AMBIGUITY_RULES) {
      // Deduplicate same rule type to avoid spam, keeping the first clearest evidence span
      if (seenKeys.has(rule.id)) continue;

      const globalRegex = new RegExp(rule.pattern.source, rule.pattern.flags.includes('g') ? rule.pattern.flags : rule.pattern.flags + 'g');
      let match: RegExpExecArray | null;
      while ((match = globalRegex.exec(segMatchText)) !== null) {
        // Check if surrounding sentence contains a measurable clarification
        if (rule.specificityGuard && rule.specificityGuard.test(segMatchText)) {
          continue;
        }

        const ev = createEvidenceFromSpan(
          originalText,
          segment.startIndex,
          match.index,
          match[0].length,
          `Vague term: "${originalText.slice(segment.startIndex + match.index, segment.startIndex + match.index + match[0].length)}"`
        );
        if (!ev) continue;

        seenKeys.add(rule.id);
        const exactExpr = ev.text;

        results.push({
          ruleId: rule.id,
          key: `ambiguity_${rule.id}`,
          title: `Clarify "${exactExpr}"`,
          description: rule.whyUnclear,
          category: rule.category,
          priority: rule.priority,
          evidence: ev,
          detail: {
            expression: exactExpr,
            originalStatement: segment.text,
            whyUnclear: rule.whyUnclear,
            informationRequired: rule.informationRequired,
            suggestedQuestion: rule.suggestedQuestion,
          },
        });
        break;
      }
    }
  }

  return results;
}
