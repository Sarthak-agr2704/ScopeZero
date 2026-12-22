import { PROJECT_TEMPLATES, type TemplateField } from '../data/projectTemplates';
import type { ProjectType } from '../types/analysis';
import type { DetectedAmbiguity } from './ambiguityDetector';
import type { ExtractedItem } from './extractor';

export interface MissingFieldResult {
  field: TemplateField;
  reason: string;
}

/**
 * Evaluates the detected project type's requirement template against extracted items
 * and detected ambiguities. Only flags genuinely applicable gaps.
 *
 * - Excluded items suppress dependent missing fields (e.g., if online payments are
 *   explicitly excluded, do NOT flag missing payment gateway preference).
 * - Portfolio sites never get flagged for shopping cart or payment gateway.
 */
export function detectMissingInformation(
  projectType: ProjectType,
  extracted: ExtractedItem[],
  ambiguities: DetectedAmbiguity[]
): MissingFieldResult[] {
  const template = PROJECT_TEMPLATES[projectType] ?? PROJECT_TEMPLATES.unknown;
  const missing: MissingFieldResult[] = [];

  const activeKeys = new Set(
    extracted.filter((e) => e.obligation !== 'excluded').map((e) => e.key)
  );
  const excludedKeys = new Set(
    extracted.filter((e) => e.obligation === 'excluded').map((e) => e.key)
  );
  const impliedKeys = new Set(
    extracted.map((e) => e.impliedUnclearDetail?.key).filter((k): k is string => Boolean(k))
  );

  const ambiguityCategories = new Set(ambiguities.map((a) => a.category));

  for (const field of template.fields) {
    // Skip if excluded explicitly (e.g. "We do not need online payments")
    if (
      field.skipIfExcludedKeys &&
      field.skipIfExcludedKeys.some((ek) => excludedKeys.has(ek))
    ) {
      continue;
    }

    // Satisfied by an extracted requirement key
    const satisfiedByExtracted = field.matchKeys.some((mk) => activeKeys.has(mk));
    if (satisfiedByExtracted) continue;

    // Already surfaced as an implied unclear detail from an extracted feature
    // (e.g., online payments confirmed -> payment_gateway surfaced as unclear, not duplicated as missing)
    const coveredByImplied =
      impliedKeys.has(field.key) || field.matchKeys.some((mk) => impliedKeys.has(mk));
    if (coveredByImplied) continue;

    // If an ambiguity in budget/timeline already exists (e.g., "affordable", "ASAP"),
    // keep the specific unclear requirement linked to evidence instead of duplicating a generic missing card
    if (
      (field.key === 'budget' || field.key === 'timeline') &&
      ambiguityCategories.has(field.category)
    ) {
      continue;
    }

    // Note: design_direction stays visible as missing even if "modern" is flagged as unclear?
    // Better: avoid double-counting identical concept on readiness; if ambiguity is "modern" in design,
    // keep "modern" as unclear evidence card rather than creating duplicate missing card for design.
    if (field.key === 'design_direction' && ambiguityCategories.has('design')) {
      continue;
    }

    missing.push({
      field,
      reason: `Required by the ${template.label} template, with no corresponding information found in the original request.`,
    });
  }

  return missing;
}
