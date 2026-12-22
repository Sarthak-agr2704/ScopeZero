import type {
  BriefSection,
  ClarificationQuestion,
  ProjectBrief,
  ProjectDetectionResult,
  ProjectRequest,
  Requirement,
} from '../types/analysis';

const TBC = 'To be confirmed';

function formatList(items: Requirement[]): string {
  if (items.length === 0) return TBC;
  return items.map((r) => `- ${r.title}: ${r.description}`).join('\n');
}

function sectionStatus(items: Requirement[], hasUnclear = false): BriefSection['status'] {
  if (items.length === 0) return 'tbc';
  if (hasUnclear) return 'partial';
  return 'confirmed';
}

/**
 * Generates an editable Project Brief strictly from CONFIRMED requirements.
 * Unresolved or missing fields always render as "To be confirmed" — never invented.
 */
export function generateProjectBrief(
  request: ProjectRequest,
  detection: ProjectDetectionResult,
  requirements: Requirement[],
  questions: ClarificationQuestion[],
  generatedAt: string
): ProjectBrief {
  const confirmed = requirements.filter((r) => r.status === 'confirmed' && r.obligation !== 'excluded');
  const excluded = requirements.filter((r) => r.obligation === 'excluded');
  const optional = requirements.filter((r) => r.obligation === 'optional');
  const unclear = requirements.filter((r) => r.status === 'unclear');
  const missing = requirements.filter((r) => r.status === 'missing');

  const byCat = (cats: Requirement['category'][]) =>
    confirmed.filter((r) => cats.includes(r.category));

  const objectives = byCat(['objectives', 'target-audience']);
  const functional = byCat(['functional', 'integrations']);
  const nonFunctional = byCat(['non-functional', 'technical']);
  const deliverables = byCat(['deliverables']);
  const timeline = byCat(['timeline']);
  const budget = byCat(['budget']);
  const responsibilities = byCat(['content', 'responsibilities', 'maintenance']);
  const hosting = byCat(['hosting']);
  const acceptance = byCat(['acceptance-criteria']);

  const hasPendingInCat = (cats: Requirement['category'][]) =>
    unclear.some((r) => cats.includes(r.category)) || missing.some((r) => cats.includes(r.category));

  const confirmedScopeLines: string[] = [];
  for (const r of confirmed) {
    confirmedScopeLines.push(`- ${r.title}`);
  }
  if (optional.length > 0) {
    confirmedScopeLines.push(
      `\nOptional (not yet confirmed for initial release):\n${optional.map((o) => `- ${o.title}`).join('\n')}`
    );
  }
  if (excluded.length > 0) {
    confirmedScopeLines.push(
      `\nExplicitly excluded from scope:\n${excluded.map((e) => `- ${e.title}`).join('\n')}`
    );
  }

  const projectTitle = request.projectName.trim() || `${detection.label} Project`;
  const overviewContent =
    confirmed.length > 0
      ? `${projectTitle} (${detection.label}). ${detection.reasoning}\nThis brief includes only requirements explicitly confirmed in the client request. Unresolved items are marked "${TBC}".`
      : `${projectTitle} (${detection.label}). No confirmed functional details have been extracted yet. Review pending clarifications before beginning work.`;

  const pendingLines =
    questions.length > 0
      ? questions.map((q, idx) => `${idx + 1}. [${q.priority.toUpperCase()}] ${q.text}`).join('\n')
      : 'No open clarification questions detected.';

  const makeSection = (
    id: string,
    title: string,
    content: string,
    status: BriefSection['status'],
    relatedIds: string[]
  ): BriefSection => ({
    id,
    title,
    content,
    generatedContent: content,
    status,
    isUserEdited: false,
    relatedRequirementIds: relatedIds,
  });

  const sections: BriefSection[] = [
    makeSection(
      'overview',
      'Project Overview',
      overviewContent,
      confirmed.length > 0 ? (unclear.length > 0 || missing.length > 0 ? 'partial' : 'confirmed') : 'tbc',
      confirmed.map((r) => r.id)
    ),
    makeSection(
      'objectives',
      'Objectives & Audience',
      formatList(objectives),
      sectionStatus(objectives, hasPendingInCat(['objectives', 'target-audience'])),
      objectives.map((r) => r.id)
    ),
    makeSection(
      'confirmed-scope',
      'Confirmed Scope & Exclusions',
      confirmedScopeLines.length > 0 ? confirmedScopeLines.join('\n') : TBC,
      confirmed.length > 0 ? 'confirmed' : 'tbc',
      [...confirmed, ...excluded].map((r) => r.id)
    ),
    makeSection(
      'functional',
      'Functional Requirements',
      formatList(functional),
      sectionStatus(functional, hasPendingInCat(['functional', 'integrations'])),
      functional.map((r) => r.id)
    ),
    makeSection(
      'non-functional',
      'Non-Functional & Technical Requirements',
      formatList(nonFunctional),
      sectionStatus(nonFunctional, hasPendingInCat(['non-functional', 'technical'])),
      nonFunctional.map((r) => r.id)
    ),
    makeSection(
      'deliverables',
      'Deliverables',
      formatList(deliverables),
      sectionStatus(deliverables, hasPendingInCat(['deliverables'])),
      deliverables.map((r) => r.id)
    ),
    makeSection(
      'timeline',
      'Timeline',
      formatList(timeline),
      sectionStatus(timeline, hasPendingInCat(['timeline'])),
      timeline.map((r) => r.id)
    ),
    makeSection(
      'budget',
      'Budget',
      formatList(budget),
      sectionStatus(budget, hasPendingInCat(['budget'])),
      budget.map((r) => r.id)
    ),
    makeSection(
      'responsibilities',
      'Responsibilities & Hosting',
      [...responsibilities, ...hosting].length > 0
        ? formatList([...responsibilities, ...hosting])
        : TBC,
      sectionStatus(
        [...responsibilities, ...hosting],
        hasPendingInCat(['content', 'responsibilities', 'hosting', 'maintenance'])
      ),
      [...responsibilities, ...hosting].map((r) => r.id)
    ),
    makeSection(
      'constraints',
      'Constraints & Out of Scope',
      excluded.length > 0
        ? excluded.map((r) => `- Excluded: ${r.title}`).join('\n')
        : TBC,
      excluded.length > 0 ? 'confirmed' : 'tbc',
      excluded.map((r) => r.id)
    ),
    makeSection(
      'acceptance-criteria',
      'Acceptance Criteria',
      formatList(acceptance),
      sectionStatus(acceptance, hasPendingInCat(['acceptance-criteria'])),
      acceptance.map((r) => r.id)
    ),
    makeSection(
      'pending-clarifications',
      'Pending Clarifications',
      pendingLines,
      questions.length === 0 ? 'confirmed' : 'partial',
      questions.map((q) => q.relatedRequirementId)
    ),
  ];

  return {
    projectName: projectTitle,
    projectTypeLabel: detection.label,
    generatedAt,
    sections,
  };
}

/**
 * Exports a ProjectBrief into clean plain-text / Markdown using its latest edited contents.
 */
export function formatBriefAsMarkdown(brief: ProjectBrief): string {
  const header = `# ${brief.projectName}\n\n**Project Type:** ${brief.projectTypeLabel}\n**Generated:** ${new Date(brief.generatedAt).toLocaleString()}\n\n---\n\n`;
  const body = brief.sections
    .map((s) => {
      const editTag = s.isUserEdited ? ' *(User-edited — not verified against original request)*' : '';
      return `## ${s.title}${editTag}\n\n${s.content.trim() || TBC}`;
    })
    .join('\n\n');
  return `${header}${body}\n`;
}
