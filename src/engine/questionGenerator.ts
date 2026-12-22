import { PROJECT_TEMPLATES } from '../data/projectTemplates';
import type { ClarificationQuestion, Priority, ProjectType, Requirement } from '../types/analysis';

function normalizeQuestionFingerprint(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, '')
    .replace(/\b(the|a|an|is|are|be|to|for|of|your|do|you|what|which|would|should|can|could|please)\b/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

const PRIORITY_RANK: Record<Priority, number> = { high: 0, medium: 1, low: 2 };

/**
 * Generates prioritised, deduplicated clarification questions directly from
 * unclear and missing requirements. Links every question back to its requirementId.
 */
export function generateClarificationQuestions(
  projectType: ProjectType,
  requirements: Requirement[]
): { questions: ClarificationQuestion[]; requirements: Requirement[] } {
  const template = PROJECT_TEMPLATES[projectType] ?? PROJECT_TEMPLATES.unknown;
  const templateByKey = new Map(template.fields.map((f) => [f.key, f]));

  const questions: ClarificationQuestion[] = [];
  const seenFingerprints = new Set<string>();
  const reqToQuestion = new Map<string, string>();
  let counter = 1;

  const candidates = requirements
    .filter((r) => r.status === 'unclear' || r.status === 'missing')
    .sort((a, b) => PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority]);

  for (const req of candidates) {
    let qText = '';
    let reason = req.reasoning;

    if (req.ambiguity?.suggestedQuestion) {
      qText = req.ambiguity.suggestedQuestion;
      reason = req.ambiguity.whyUnclear;
    } else if (req.status === 'missing' && req.templateFieldKey) {
      const tpl = templateByKey.get(req.templateFieldKey);
      if (tpl) {
        qText = tpl.question;
        reason = tpl.reason;
      }
    } else if (req.obligation === 'optional') {
      qText = `Should "${req.title}" be included in the initial release, or deferred to a future phase?`;
      reason = 'Optional features affect estimate accuracy, testing effort, and launch date.';
    } else if (req.meta?.ruleId === 'ext-page-count') {
      qText = 'Which exact pages or screens should be included in the stated page count?';
      reason = 'Named pages are required to define navigation, content, and layout scope.';
    } else if (req.category === 'budget' && req.status === 'unclear') {
      qText = 'Multiple monetary figures were mentioned — which amount represents the total approved project budget?';
      reason = 'Confirming one budget avoids pricing and scope mismatches.';
    }

    if (!qText) {
      qText = `Could you clarify the exact requirements and expectations for "${req.title}"?`;
    }

    const fp = normalizeQuestionFingerprint(qText);
    if (seenFingerprints.has(fp)) {
      continue;
    }
    seenFingerprints.add(fp);

    const id = `Q-${String(counter++).padStart(2, '0')}`;
    questions.push({
      id,
      text: qText,
      originalText: qText,
      relatedRequirementId: req.id,
      relatedRequirementTitle: req.title,
      category: req.category,
      priority: req.priority,
      reason,
      isEdited: false,
      selectedForMessage: req.priority !== 'low',
    });
    reqToQuestion.set(req.id, id);
  }

  const updatedRequirements = requirements.map((req) => ({
    ...req,
    relatedQuestionId: reqToQuestion.get(req.id),
  }));

  return { questions, requirements: updatedRequirements };
}

/**
 * Formats selected questions into a clean, professional client-ready message.
 */
export function formatClientMessage(
  questions: ClarificationQuestion[],
  projectName?: string
): string {
  const active = questions.filter((q) => q.selectedForMessage && q.text.trim().length > 0);
  const list = active.length > 0 ? active : questions.filter((q) => q.text.trim().length > 0);

  if (list.length === 0) {
    return 'Hi, thanks for sharing your project details. All key requirements appear clear for initial planning.';
  }

  const titlePart = projectName?.trim() ? ` for ${projectName.trim()}` : '';
  const header = `Hi, thanks for sharing your project requirements${titlePart}. Before starting development, I would like to clarify a few details to ensure we are aligned on the scope:\n\n`;
  const body = list.map((q, idx) => `${idx + 1}. ${q.text.trim()}`).join('\n');
  const footer = `\n\nOnce these are confirmed, I can share a finalized project brief, timeline, and estimate. Thanks!`;

  return header + body + footer;
}
