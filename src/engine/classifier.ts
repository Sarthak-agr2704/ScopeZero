import type { Requirement } from '../types/analysis';
import type { DetectedAmbiguity } from './ambiguityDetector';
import type { ExtractedItem } from './extractor';
import type { MissingFieldResult } from './missingDetector';

/**
 * Combines extracted requirements, implied unresolved details, contextual ambiguities,
 * and template gaps into a single classified, uniquely-ID'd list of Requirements.
 *
 * Key principle:
 * - Never silently turn vague words or assumptions into confirmed requirements.
 * - Exclusions ("no online payments") are classified as confirmed with obligation="excluded".
 * - Optional features ("Google login would be nice") keep obligation="optional".
 */
export function classifyRequirements(
  extracted: ExtractedItem[],
  ambiguities: DetectedAmbiguity[],
  missingFields: MissingFieldResult[]
): Requirement[] {
  const requirements: Requirement[] = [];
  let counter = 1;
  const nextId = () => `REQ-${String(counter++).padStart(3, '0')}`;

  // Detect multiple conflicting budgets
  const budgetItems = extracted.filter((e) => e.key === 'budget' && e.obligation !== 'excluded');
  const hasMultipleBudgets = budgetItems.length > 1;

  // 1. Extracted items
  for (const item of extracted) {
    let status: Requirement['status'] = 'confirmed';
    let reasoning = '';

    if (item.obligation === 'excluded') {
      status = 'confirmed';
      reasoning = 'Client explicitly excluded this item from project scope. Recorded as out of scope so it is not implemented by assumption.';
    } else if (item.obligation === 'optional') {
      status = 'unclear';
      reasoning = 'Mentioned as optional / conditional. Confirm with the client whether it belongs in the initial release or a later phase.';
    } else if (item.key === 'budget' && hasMultipleBudgets) {
      status = 'unclear';
      reasoning = 'Multiple monetary values appear in the request. Confirm which amount applies to the project budget.';
    } else if (item.ruleId === 'ext-page-count') {
      status = 'unclear';
      reasoning = 'Page count is stated, but exact page names and contents are not specified.';
    } else if (item.key === 'timeline' && item.ruleId === 'ext-deadline-relative') {
      status = 'confirmed';
      reasoning = 'Explicit relative timeframe stated in the request. Exact calendar launch date depends on start date.';
    } else if (item.key === 'tech_stack') {
      status = 'confirmed';
      reasoning = 'Technology preference explicitly named in the original request.';
    } else {
      status = 'confirmed';
      reasoning = 'Explicitly stated in the original client request with verifiable supporting evidence.';
    }

    requirements.push({
      id: nextId(),
      title: item.title,
      description: item.description,
      category: item.category,
      status,
      priority: item.priority,
      obligation: item.obligation,
      evidence: item.evidence,
      reasoning,
      templateFieldKey: item.key,
      meta: {
        sourceType: 'original-request',
        confidence: status === 'confirmed' ? 'high' : 'medium',
        ruleId: item.ruleId,
      },
    });
  }

  // 2. Implied unresolved implementation details (e.g., online payments requested -> gateway unspecified)
  const seenImplied = new Set<string>();
  for (const item of extracted) {
    if (!item.impliedUnclearDetail) continue;
    if (seenImplied.has(item.impliedUnclearDetail.key)) continue;
    seenImplied.add(item.impliedUnclearDetail.key);

    const d = item.impliedUnclearDetail;
    requirements.push({
      id: nextId(),
      title: d.title,
      description: d.description,
      category: d.category,
      status: 'unclear',
      priority: d.priority,
      obligation: 'unspecified',
      evidence: [d.evidence],
      reasoning: d.reason,
      templateFieldKey: d.key,
      ambiguity: {
        expression: d.evidence.text,
        originalStatement: d.description,
        whyUnclear: d.reason,
        informationRequired: 'Specific provider, supported methods, and integration preferences.',
        suggestedQuestion: d.question,
      },
      meta: {
        sourceType: 'original-request',
        confidence: 'medium',
        ruleId: `implied-${d.key}`,
      },
    });
  }

  // 3. Ambiguous statements
  for (const amb of ambiguities) {
    requirements.push({
      id: nextId(),
      title: amb.title,
      description: amb.description,
      category: amb.category,
      status: 'unclear',
      priority: amb.priority,
      obligation: 'unspecified',
      evidence: [amb.evidence],
      reasoning: amb.detail.whyUnclear,
      templateFieldKey:
        amb.category === 'budget'
          ? 'budget'
          : amb.category === 'timeline'
            ? 'timeline'
            : amb.category === 'design'
              ? 'design_direction'
              : amb.key,
      ambiguity: amb.detail,
      meta: {
        sourceType: 'original-request',
        confidence: 'high',
        ruleId: amb.ruleId,
      },
    });
  }

  // 4. Missing template fields
  for (const m of missingFields) {
    requirements.push({
      id: nextId(),
      title: m.field.label,
      description: m.field.description,
      category: m.field.category,
      status: 'missing',
      priority: m.field.priority,
      obligation: 'unspecified',
      evidence: [],
      reasoning: m.reason,
      templateFieldKey: m.field.key,
      meta: {
        sourceType: 'template-gap',
        confidence: 'high',
        ruleId: `missing-${m.field.key}`,
      },
    });
  }

  return requirements;
}
