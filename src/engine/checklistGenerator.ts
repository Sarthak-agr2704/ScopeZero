import type { Deliverable, Requirement } from '../types/analysis';

/**
 * Generates deliverables strictly from CONFIRMED, NON-EXCLUDED client requirements.
 * Excluded, unclear, optional, and missing items are never added as deliverables.
 */
export function generateDeliverables(requirements: Requirement[]): Deliverable[] {
  const deliverables: Deliverable[] = [];
  const seenTitles = new Set<string>();
  let counter = 1;

  for (const req of requirements) {
    if (req.status !== 'confirmed') continue;
    if (req.obligation === 'excluded' || req.obligation === 'optional') continue;

    // Budget, timeline, audience, and client-side responsibilities are not build deliverables
    if (
      req.category === 'budget' ||
      req.category === 'timeline' ||
      req.category === 'target-audience' ||
      (req.category === 'content' && /provided by client/i.test(req.title))
    ) {
      continue;
    }

    const title = req.title;
    const key = title.toLowerCase().trim();
    if (seenTitles.has(key)) continue;
    seenTitles.add(key);

    deliverables.push({
      id: `DEL-${String(counter++).padStart(2, '0')}`,
      title,
      completed: false,
      relatedRequirementId: req.id,
      relatedRequirementTitle: req.title,
      origin: 'extracted',
      category: req.category,
    });
  }

  return deliverables;
}

export function formatDeliverablesAsText(deliverables: Deliverable[]): string {
  if (deliverables.length === 0) return 'No deliverables listed.';
  return deliverables
    .map((d) => `- [${d.completed ? 'x' : ' '}] ${d.title}${d.origin === 'manual' ? ' (manual)' : ''}`)
    .join('\n');
}
