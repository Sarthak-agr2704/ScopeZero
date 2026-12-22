import {
  MAX_REQUEST_LENGTH,
  SHORT_REQUEST_WORD_THRESHOLD,
  type ProjectAnalysis,
  type ProjectRequest,
} from '../types/analysis';
import { detectAmbiguities } from './ambiguityDetector';
import { generateProjectBrief } from './briefGenerator';
import { generateDeliverables } from './checklistGenerator';
import { classifyRequirements } from './classifier';
import { validateAllEvidence } from './evidenceMapper';
import { extractRequirements } from './extractor';
import { detectMissingInformation } from './missingDetector';
import { normalizeRequest } from './normalizer';
import { detectProjectType } from './projectDetector';
import { generateClarificationQuestions } from './questionGenerator';
import { calculateReadiness } from './readinessCalculator';
import { segmentText } from './tokenizer';

export interface AnalyzeOptions {
  projectName?: string;
}

/**
 * Main ScopeZero deterministic requirement analysis pipeline.
 * Runs 100% locally in the browser with zero external API calls.
 *
 * Pipeline:
 * Original Request → Normalisation → Segmentation → Project Type Detection
 * → Requirement Extraction → Ambiguity Detection → Missing Information Detection
 * → Classification → Evidence Validation → Questions / Brief / Deliverables / Readiness
 */
export function analyzeRequest(rawInput: string, options: AnalyzeOptions = {}): ProjectAnalysis {
  const startedAt = typeof performance !== 'undefined' ? performance.now() : Date.now();
  const warnings: string[] = [];

  if (typeof rawInput !== 'string' || rawInput.trim().length === 0) {
    throw new Error('Please enter a client project request before running analysis.');
  }

  let safeInput = rawInput;
  if (rawInput.length > MAX_REQUEST_LENGTH) {
    safeInput = rawInput.slice(0, MAX_REQUEST_LENGTH);
    warnings.push(
      `Input exceeded the ${MAX_REQUEST_LENGTH.toLocaleString()} character limit and was truncated for browser stability.`
    );
  }

  const normalized = normalizeRequest(safeInput);
  if (normalized.wordCount < SHORT_REQUEST_WORD_THRESHOLD) {
    warnings.push(
      `This request is very brief (${normalized.wordCount} word${normalized.wordCount === 1 ? '' : 's'}). Results will rely heavily on general clarification prompts.`
    );
  }

  const analyzedAt = new Date().toISOString();
  const request: ProjectRequest = {
    projectName: options.projectName?.trim() || '',
    rawText: normalized.originalText, // Exact untouched original text
    submittedAt: analyzedAt,
  };

  // 1. Segment original text while retaining exact character offsets
  const segments = segmentText(normalized.originalText);

  // 2. Detect project type
  const projectDetection = detectProjectType(normalized.matchText);
  if (projectDetection.fallbackUsed) {
    warnings.push(
      'No strong specialized project type signals were detected, so a general baseline template was applied.'
    );
  }

  // 3. Extract explicit requirements, obligations, pages, budgets, deadlines, responsibilities
  const extracted = extractRequirements(normalized.originalText, normalized.matchText, segments);

  // 4. Detect contextual ambiguities (with measurability guards)
  const ambiguities = detectAmbiguities(normalized.originalText, normalized.matchText, segments);

  // 5. Identify applicable missing information using project-aware template
  const missingFields = detectMissingInformation(projectDetection.type, extracted, ambiguities);

  // 6. Classify into confirmed / unclear / missing
  const rawRequirements = classifyRequirements(extracted, ambiguities, missingFields);

  // 7. Strict evidence invariant check: originalText.slice(startIndex, endIndex) === text
  const { requirements: validatedRequirements, summary: validation } = validateAllEvidence(
    normalized.originalText,
    rawRequirements
  );

  // 8. Generate deduplicated clarification questions
  const { questions, requirements } = generateClarificationQuestions(
    projectDetection.type,
    validatedRequirements
  );

  // 9. Generate default project name if user left it blank
  const finalProjectName =
    request.projectName || `${projectDetection.label} Request`;
  const finalRequest: ProjectRequest = { ...request, projectName: finalProjectName };

  // 10. Generate Brief (confirmed details only, unresolved -> "To be confirmed")
  const brief = generateProjectBrief(finalRequest, projectDetection, requirements, questions, analyzedAt);

  // 11. Generate Deliverables checklist (strictly from confirmed non-excluded items)
  const deliverables = generateDeliverables(requirements);

  // 12. Calculate transparent basic readiness score
  const readiness = calculateReadiness(projectDetection.type, requirements);

  const endedAt = typeof performance !== 'undefined' ? performance.now() : Date.now();
  const processingTimeMs = Math.max(0, Number((endedAt - startedAt).toFixed(2)));

  return {
    id: `AN-${Date.now().toString(36).toUpperCase()}`,
    request: finalRequest,
    projectDetection,
    segments,
    requirements,
    questions,
    brief,
    deliverables,
    readiness,
    validation,
    warnings,
    processingTimeMs,
    analyzedAt,
    schemaVersion: '2.0',
  };
}
