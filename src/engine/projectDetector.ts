import { ALL_PROJECT_TYPES, PROJECT_TEMPLATES } from '../data/projectTemplates';
import { NEGATION_CUE_REGEX } from '../data/extractionRules';
import type { ProjectDetectionResult, ProjectType } from '../types/analysis';

/**
 * Detects the most probable project type using weighted domain signals,
 * discounting negated mentions (e.g. "no e-commerce" or "not a mobile app").
 * Falls back to `general-software` or `unknown` when signals are weak.
 */
export function detectProjectType(matchText: string): ProjectDetectionResult {
  const scores: Record<ProjectType, number> = {
    ecommerce: 0,
    'business-website': 0,
    portfolio: 0,
    'mobile-app': 0,
    saas: 0,
    'management-system': 0,
    'web-app': 0,
    'graphic-design': 0,
    'general-software': 0,
    unknown: 0,
  };

  const matchedMap: Record<ProjectType, string[]> = {
    ecommerce: [],
    'business-website': [],
    portfolio: [],
    'mobile-app': [],
    saas: [],
    'management-system': [],
    'web-app': [],
    'graphic-design': [],
    'general-software': [],
    unknown: [],
  };

  for (const type of ALL_PROJECT_TYPES) {
    if (type === 'unknown') continue;
    const template = PROJECT_TEMPLATES[type];
    for (const kw of template.keywords) {
      const m = matchText.match(kw.pattern);
      if (!m || m.index === undefined) continue;

      // Check local prefix before match for negation
      const prefixStart = Math.max(0, m.index - 28);
      const prefix = matchText.slice(prefixStart, m.index);
      if (NEGATION_CUE_REGEX.test(prefix)) {
        continue;
      }

      scores[type] += kw.weight;
      matchedMap[type].push(kw.label);
    }
  }

  // Pick top scoring type (excluding unknown)
  const ranked = ALL_PROJECT_TYPES.filter((t) => t !== 'unknown').sort(
    (a, b) => scores[b] - scores[a]
  );
  const topType = ranked[0];
  const topScore = scores[topType];
  const secondScore = scores[ranked[1]] ?? 0;

  if (topScore < 2) {
    return {
      type: 'unknown',
      label: PROJECT_TEMPLATES.unknown.label,
      confidence: 'low',
      matchedKeywords: [],
      scores,
      fallbackUsed: true,
      reasoning:
        'Insufficient project-type signals were found in the request. Applied the general baseline requirement template instead of guessing a specialized category.',
    };
  }

  // If only generic "website" matched with no stronger signal, classify as business-website with low/medium confidence
  const finalType: ProjectType = topType;
  let fallbackUsed = false;
  if (topType === 'general-software' && topScore <= 3) {
    fallbackUsed = true;
  }

  let confidence: 'high' | 'medium' | 'low' = 'low';
  if (topScore >= 7 && topScore - secondScore >= 2) {
    confidence = 'high';
  } else if (topScore >= 4) {
    confidence = 'medium';
  } else {
    confidence = 'low';
  }

  const matchedKeywords = matchedMap[finalType];
  return {
    type: finalType,
    label: PROJECT_TEMPLATES[finalType].label,
    confidence,
    matchedKeywords,
    scores,
    fallbackUsed,
    reasoning:
      matchedKeywords.length > 0
        ? `Classified as ${PROJECT_TEMPLATES[finalType].label} based on: ${matchedKeywords.join(', ')}.`
        : 'Applied fallback general template.',
  };
}
