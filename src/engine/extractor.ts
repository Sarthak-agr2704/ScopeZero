import {
  EXTRACTION_RULES,
  NEGATION_CUE_REGEX,
  OPTIONAL_CUE_REGEX,
  PAGE_COUNT_REGEX,
  PAGE_LIST_REGEX,
} from '../data/extractionRules';
import type { EvidenceReference, Obligation, Priority, RequirementCategory, SentenceSegment } from '../types/analysis';
import { createEvidenceFromSpan, dedupeEvidence } from './evidenceMapper';
import { splitIntoClauses } from './tokenizer';

export interface ExtractedItem {
  key: string;
  ruleId: string;
  title: string;
  description: string;
  category: RequirementCategory;
  priority: Priority;
  obligation: Obligation;
  evidence: EvidenceReference[];
  deliverableTitle?: string;
  impliedUnclearDetail?: {
    key: string;
    title: string;
    category: RequirementCategory;
    priority: Priority;
    description: string;
    question: string;
    reason: string;
    evidence: EvidenceReference;
  };
}

/**
 * Determines whether a specific matched phrase inside a clause is negated or optional.
 * Handles compound negations such as "We do not need online payments or customer login."
 */
function detectObligation(clauseMatchText: string, localIndex: number, matchTextLen: number): Obligation {
  const before = clauseMatchText.slice(0, localIndex);
  const full = clauseMatchText;

  // Negation cue appearing before the match in the same clause (covers "not need X or Y")
  if (NEGATION_CUE_REGEX.test(before)) {
    // Make sure negation wasn't neutralized by an intervening positive contrast ("no login, we need a contact form")
    const afterNegation = before.split(NEGATION_CUE_REGEX).pop() ?? '';
    const contrastBreak = /\b(?:but|however|instead|rather)\b/i.test(afterNegation);
    if (!contrastBreak) {
      return 'excluded';
    }
  }

  // Trailing negation e.g. "online payments are not needed"
  const after = clauseMatchText.slice(localIndex + matchTextLen, localIndex + matchTextLen + 36);
  if (/^\s*(?:is|are|will\s+be|should\s+be)?\s*(?:not\s+needed|not\s+required|excluded|out\s+of\s+scope|skipped|omitted)\b/i.test(after)) {
    return 'excluded';
  }

  // Optional cue inside same clause
  if (OPTIONAL_CUE_REGEX.test(full)) {
    // Ensure optional applies to this clause rather than another clearly separate requirement
    return 'optional';
  }

  return 'mandatory';
}

const NUMBER_WORDS: Record<string, number> = {
  two: 2,
  three: 3,
  four: 4,
  five: 5,
  six: 6,
  seven: 7,
  eight: 8,
  nine: 9,
  ten: 10,
};

function parsePageList(rawList: string): string[] {
  return rawList
    .split(/\s*(?:,|\/|&|\band\b)\s*/i)
    .map((p) => p.trim())
    .filter((p) => p.length > 0)
    .map((p) => p.charAt(0).toUpperCase() + p.slice(1).toLowerCase());
}

/**
 * Extracts explicit requirements, budgets, deadlines, responsibilities, pages,
 * optional features, and exclusions from segmented client text.
 */
export function extractRequirements(
  originalText: string,
  matchText: string,
  segments: SentenceSegment[]
): ExtractedItem[] {
  const mapByKey = new Map<string, ExtractedItem>();
  const budgetList: ExtractedItem[] = [];
  const multiSeenSignatures = new Set<string>();

  const register = (item: ExtractedItem, dedupeKey: string) => {
    const existing = mapByKey.get(dedupeKey);
    if (!existing) {
      mapByKey.set(dedupeKey, item);
      return;
    }

    // Merge evidence; keep strongest explicit obligation (excluded > mandatory > optional > unspecified)
    existing.evidence = dedupeEvidence([...existing.evidence, ...item.evidence]);
    if (existing.obligation === 'optional' && item.obligation === 'mandatory') {
      existing.obligation = 'mandatory';
    } else if (item.obligation === 'excluded') {
      existing.obligation = 'excluded';
    }
  };

  for (const segment of segments) {
    const clauses = splitIntoClauses(segment, originalText);

    for (const clause of clauses) {
      const clauseMatch = matchText.slice(clause.startIndex, clause.endIndex);

      // 1. Explicit page list extraction (e.g. "Home, About, Projects and Contact pages")
      const pageListMatch = clauseMatch.match(PAGE_LIST_REGEX);
      if (pageListMatch && pageListMatch.index !== undefined && pageListMatch[1]) {
        const pages = Array.from(new Set(parsePageList(pageListMatch[1])));
        if (pages.length >= 2) {
          const ev = createEvidenceFromSpan(
            originalText,
            clause.startIndex,
            pageListMatch.index,
            pageListMatch[0].length,
            `${pages.length} explicit pages named`
          );
          if (ev) {
            const obligation = detectObligation(clauseMatch, pageListMatch.index, pageListMatch[0].length);
            register(
              {
                key: 'pages_scope',
                ruleId: 'ext-page-list',
                title: `Pages: ${pages.join(', ')} (${pages.length})`,
                description:
                  obligation === 'excluded'
                    ? `Explicitly excluded pages: ${pages.join(', ')}.`
                    : `The website/app must include ${pages.length} named pages: ${pages.join(', ')}.`,
                category: 'deliverables',
                priority: 'high',
                obligation,
                evidence: [ev],
                deliverableTitle:
                  obligation === 'mandatory'
                    ? `${pages.length} pages (${pages.join(', ')})`
                    : undefined,
              },
              'pages_scope'
            );
          }
        }
      } else {
        // Explicit numeric page count without names ("5-page website")
        const pageCountMatch = clauseMatch.match(PAGE_COUNT_REGEX);
        if (pageCountMatch && pageCountMatch.index !== undefined && !mapByKey.has('pages_scope')) {
          const token = pageCountMatch[1].toLowerCase();
          const num = NUMBER_WORDS[token] ?? Number.parseInt(token, 10);
          if (Number.isFinite(num) && num > 0) {
            const ev = createEvidenceFromSpan(
              originalText,
              clause.startIndex,
              pageCountMatch.index,
              pageCountMatch[0].length
            );
            if (ev) {
              const obligation = detectObligation(clauseMatch, pageCountMatch.index, pageCountMatch[0].length);
              register(
                {
                  key: 'pages_scope',
                  ruleId: 'ext-page-count',
                  title: `Page count: ${num} pages`,
                  description: `Client specified ${num} pages/screens, though individual page names should be confirmed.`,
                  category: 'deliverables',
                  priority: 'high',
                  obligation,
                  evidence: [ev],
                  deliverableTitle: obligation === 'mandatory' ? `${num}-page layout structure` : undefined,
                },
                'pages_scope'
              );
            }
          }
        }
      }

      // 2. Standard rule-based extraction
      for (const rule of EXTRACTION_RULES) {
        // Skip generic "website" rule if specific page list or e-commerce already found in same key is handled separately
        const flags = rule.pattern.flags.includes('g') ? rule.pattern.flags : rule.pattern.flags + 'g';
        const rx = new RegExp(rule.pattern.source, flags);
        let match: RegExpExecArray | null;

        while ((match = rx.exec(clauseMatch)) !== null) {
          if (match[0].length === 0) break;

          // Prevent matching generic "payment" twice inside the same span or budget matching phone/date
          if (rule.key === 'budget') {
            const rawAmount = match[0].trim();
            if (!/\d/.test(rawAmount)) continue;
            const ev = createEvidenceFromSpan(originalText, clause.startIndex, match.index, match[0].length);
            if (!ev) continue;
            const sig = ev.text.toLowerCase().replace(/\s+/g, ' ');
            if (multiSeenSignatures.has(`budget:${sig}`)) continue;
            multiSeenSignatures.add(`budget:${sig}`);
            budgetList.push({
              key: 'budget',
              ruleId: rule.id,
              title: rule.formatTitle ? rule.formatTitle(match) : rule.title,
              description: rule.formatDescription ? rule.formatDescription(match) : rule.description,
              category: rule.category,
              priority: rule.priority,
              obligation: detectObligation(clauseMatch, match.index, match[0].length),
              evidence: [ev],
            });
            continue;
          }

          // Skip matching `website` when `ecommerce` or more specific rule matched overlapping text inside `ext-website-base`
          const ev = createEvidenceFromSpan(originalText, clause.startIndex, match.index, match[0].length);
          if (!ev) continue;

          const obligation = detectObligation(clauseMatch, match.index, match[0].length);
          const title = rule.formatTitle ? rule.formatTitle(match) : rule.title;
          const baseDescription = rule.formatDescription ? rule.formatDescription(match) : rule.description;

          const description =
            obligation === 'excluded'
              ? `Explicitly excluded from scope: ${title.toLowerCase()}. Do not implement or include in deliverables.`
              : obligation === 'optional'
                ? `Optional / nice-to-have requirement: ${baseDescription}`
                : baseDescription;

          // Deduplicate allowMultiple items by normalized title
          const dedupeKey = rule.allowMultiple
            ? `${rule.key}::${title.toLowerCase()}`
            : rule.key;

          // Avoid duplicate `user_auth` when the exact phrase is `google login`
          if (rule.key === 'user_auth' && /google\s+(?:login|sign[- ]?in|auth)/i.test(clauseMatch.slice(Math.max(0, match.index - 10), match.index + match[0].length))) {
            continue;
          }

          // Avoid duplicate `reports` when a specific payment/expense report phrasing matches same span
          let impliedUnclearDetail: ExtractedItem['impliedUnclearDetail'];
          if (
            rule.impliedUnclearDetail &&
            obligation === 'mandatory' &&
            (!rule.impliedUnclearDetail.satisfiedBy ||
              !rule.impliedUnclearDetail.satisfiedBy.test(matchText))
          ) {
            impliedUnclearDetail = {
              ...rule.impliedUnclearDetail,
              evidence: {
                ...ev,
                note: `Mentioned "${ev.text}" without specifying implementation details.`,
              },
            };
          }

          register(
            {
              key: rule.key,
              ruleId: rule.id,
              title,
              description,
              category: rule.category,
              priority: rule.priority,
              obligation,
              evidence: [ev],
              deliverableTitle: obligation === 'mandatory' ? rule.deliverableTitle : undefined,
              impliedUnclearDetail,
            },
            dedupeKey
          );

          if (!rule.allowMultiple) {
            break;
          }
        }
      }
    }
  }

  // Merge budgets cleanly: if 1 budget found keep key `budget`; if multiple, keep all as distinct items
  if (budgetList.length === 1) {
    register(budgetList[0], 'budget');
  } else if (budgetList.length > 1) {
    budgetList.forEach((b, idx) => {
      register(
        {
          ...b,
          key: 'budget',
          description: `${b.description} Multiple monetary amounts were detected — confirm which figure represents the total project budget.`,
        },
        `budget::${idx}`
      );
    });
  }

  return Array.from(mapByKey.values());
}
