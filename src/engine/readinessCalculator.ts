import { PROJECT_TEMPLATES } from '../data/projectTemplates';
import type {
  ProjectType,
  ReadinessAssessment,
  ReadinessFieldBreakdown,
  ReadinessLevel,
  Requirement,
} from '../types/analysis';

/**
 * Transparent basic project readiness assessment (Round 2 formula):
 *
 *   Readiness Score = Confirmed Applicable Requirement Fields / Total Applicable Requirement Fields × 100
 *
 * - Evaluates ONLY applicable template fields (skipping excluded dependencies).
 * - Never counts duplicates or irrelevant fields.
 * - Flags critical unresolved decisions even if the percentage is high.
 */
export function calculateReadiness(
  projectType: ProjectType,
  requirements: Requirement[]
): ReadinessAssessment {
  const template = PROJECT_TEMPLATES[projectType] ?? PROJECT_TEMPLATES.unknown;

  const excludedKeys = new Set(
    requirements.filter((r) => r.obligation === 'excluded').map((r) => r.templateFieldKey).filter(Boolean)
  );

  const breakdown: ReadinessFieldBreakdown[] = [];

  for (const field of template.fields) {
    // Skip inapplicable fields whose dependent feature was explicitly excluded
    if (
      field.skipIfExcludedKeys &&
      field.skipIfExcludedKeys.some((ek) => excludedKeys.has(ek))
    ) {
      continue;
    }

    // Check matching requirements for this template field
    const matches = requirements.filter((r) => {
      if (r.templateFieldKey === field.key) return true;
      if (r.templateFieldKey && field.matchKeys.includes(r.templateFieldKey)) return true;
      if (
        (field.key === 'budget' && r.category === 'budget') ||
        (field.key === 'timeline' && r.category === 'timeline') ||
        (field.key === 'design_direction' && r.category === 'design') ||
        (field.key === 'hosting' && r.category === 'hosting') ||
        (field.key === 'maintenance' && r.category === 'maintenance') ||
        (field.key === 'target_audience' && r.category === 'target-audience') ||
        (field.key === 'acceptance_criteria' && r.category === 'acceptance-criteria')
      ) {
        return true;
      }
      return false;
    });

    // Exclude negated requirements when evaluating whether a positive field is defined
    const activeMatches = matches.filter((m) => m.obligation !== 'excluded');

    let status: ReadinessFieldBreakdown['status'] = 'missing';
    let requirementId = matches[0]?.id ?? '';

    if (activeMatches.some((m) => m.status === 'confirmed') && !activeMatches.some((m) => m.status === 'unclear')) {
      status = 'confirmed';
      requirementId = activeMatches.find((m) => m.status === 'confirmed')?.id ?? requirementId;
    } else if (activeMatches.some((m) => m.status === 'unclear')) {
      status = 'unclear';
      requirementId = activeMatches.find((m) => m.status === 'unclear')?.id ?? requirementId;
    } else if (activeMatches.some((m) => m.status === 'missing')) {
      status = 'missing';
      requirementId = activeMatches.find((m) => m.status === 'missing')?.id ?? requirementId;
    } else if (matches.some((m) => m.obligation === 'excluded')) {
      // Explicitly excluded field is resolved (not missing!)
      status = 'confirmed';
      requirementId = matches.find((m) => m.obligation === 'excluded')?.id ?? requirementId;
    }

    breakdown.push({
      key: field.key,
      label: field.label,
      category: field.category,
      critical: field.critical,
      status,
      requirementId,
    });
  }

  const applicableCount = breakdown.length;
  const confirmedCount = breakdown.filter((b) => b.status === 'confirmed').length;
  const unclearCount = breakdown.filter((b) => b.status === 'unclear').length;
  const missingCount = breakdown.filter((b) => b.status === 'missing').length;

  const score = applicableCount === 0 ? 0 : Math.round((confirmedCount / applicableCount) * 100);

  let level: ReadinessLevel = 'insufficient';
  let levelLabel = 'Insufficient information';
  let summary =
    'Key decisions are missing or unclear. Gather clarifications before quoting or starting development.';

  if (score >= 90) {
    level = 'well-defined';
    levelLabel = 'Well defined';
    summary =
      'Most applicable requirement fields are explicitly confirmed. Perform a final human review before committing to delivery.';
  } else if (score >= 70) {
    level = 'mostly-defined';
    levelLabel = 'Mostly defined';
    summary =
      'Core requirements are largely captured, with a small number of unresolved details remaining.';
  } else if (score >= 40) {
    level = 'clarification-required';
    levelLabel = 'Clarification required';
    summary =
      'Several important decisions remain vague or unspecified. Share the generated questions with the client first.';
  }

  const criticalMissing = breakdown.filter((b) => b.critical && b.status === 'missing');
  const criticalUnclear = breakdown.filter((b) => b.critical && b.status === 'unclear');

  let warningMessage: string | undefined;
  if (criticalMissing.length > 0) {
    const names = criticalMissing.map((c) => c.label).join(', ');
    warningMessage = `Critical missing decision${criticalMissing.length > 1 ? 's' : ''}: ${names}. Do not treat this project as ready to build until resolved.`;
  } else if (criticalUnclear.length > 0) {
    const names = criticalUnclear.map((c) => c.label).join(', ');
    warningMessage = `Critical decision${criticalUnclear.length > 1 ? 's need' : ' needs'} clarification: ${names}.`;
  }

  return {
    score,
    level,
    levelLabel,
    summary,
    formulaDescription: `Confirmed Applicable Fields (${confirmedCount}) ÷ Total Applicable Fields (${applicableCount}) × 100 = ${score}%`,
    applicableCount,
    confirmedCount,
    unclearCount,
    missingCount,
    criticalMissing,
    criticalUnclear,
    fieldBreakdown: breakdown,
    warningMessage,
    disclaimer:
      'This readiness score measures information completeness against the project template, not technical feasibility, estimate accuracy, or guaranteed project success.',
  };
}
