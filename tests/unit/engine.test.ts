import { describe, expect, it } from 'vitest';
import { analyzeRequest } from '../../src/engine/analyzer';
import { isValidEvidence, repairEvidence, validateAllEvidence } from '../../src/engine/evidenceMapper';
import { formatClientMessage } from '../../src/engine/questionGenerator';
import { formatBriefAsMarkdown } from '../../src/engine/briefGenerator';
import { formatDeliverablesAsText } from '../../src/engine/checklistGenerator';
import { MAX_REQUEST_LENGTH } from '../../src/types/analysis';

describe('ScopeZero Core Requirement Analysis Engine', () => {
  it('Sample 1: clothing e-commerce vague request extracts features, flags ambiguities, identifies missing decisions', () => {
    const input =
      'Build a modern website for my clothing business with online payments. I need it ASAP.';
    const result = analyzeRequest(input);

    expect(result.projectDetection.type).toBe('ecommerce');
    expect(result.requirements.some((r) => r.templateFieldKey === 'online_payments' && r.status === 'confirmed')).toBe(true);
    expect(result.requirements.some((r) => r.ambiguity?.expression.toLowerCase() === 'modern' && r.status === 'unclear')).toBe(true);
    expect(result.requirements.some((r) => r.ambiguity?.expression.toUpperCase() === 'ASAP' && r.status === 'unclear')).toBe(true);
    // Payment feature requested -> gateway detail remains unclear
    expect(result.requirements.some((r) => r.templateFieldKey === 'payment_gateway' && r.status === 'unclear')).toBe(true);
    // Missing budget & catalogue should appear
    expect(result.requirements.some((r) => r.templateFieldKey === 'budget' && r.status === 'missing')).toBe(true);
    expect(result.requirements.some((r) => r.templateFieldKey === 'product_catalogue' && r.status === 'missing')).toBe(true);
    // Evidence Lens invariant
    expect(result.validation.allInvariantsPass).toBe(true);
    expect(result.readiness.warningMessage).toBeTruthy();
  });

  it('Sample 2: Android expense tracker captures platform, features, ₹ budget, and 30-day deadline', () => {
    const input =
      'Develop an Android expense tracking application with Google login, monthly spending reports and CSV export. The budget is ₹40,000 and the deadline is 30 days.';
    const result = analyzeRequest(input);

    expect(result.projectDetection.type).toBe('mobile-app');
    expect(result.requirements.some((r) => r.templateFieldKey === 'platform_android' && r.status === 'confirmed')).toBe(true);
    expect(result.requirements.some((r) => r.templateFieldKey === 'google_login' && r.status === 'confirmed')).toBe(true);
    expect(result.requirements.some((r) => r.templateFieldKey === 'csv_export' && r.status === 'confirmed')).toBe(true);
    expect(result.requirements.some((r) => r.templateFieldKey === 'reports' && r.status === 'confirmed')).toBe(true);
    expect(result.requirements.some((r) => r.category === 'budget' && r.evidence.some((e) => e.text.includes('₹40,000')))).toBe(true);
    expect(result.requirements.some((r) => r.category === 'timeline' && r.evidence.some((e) => /30 days/i.test(e.text)))).toBe(true);
    expect(result.validation.allInvariantsPass).toBe(true);
    expect(result.request.rawText).toBe(input);
  });

  it('Sample 3: Portfolio website extracts 4 pages, client content responsibility, two-week deadline, and does NOT flag shopping cart/payment', () => {
    const input =
      'Create a portfolio website with Home, About, Projects and Contact pages. I will provide all images and text. Complete it within two weeks.';
    const result = analyzeRequest(input);

    expect(result.projectDetection.type).toBe('portfolio');
    const pagesReq = result.requirements.find((r) => r.templateFieldKey === 'pages_scope');
    expect(pagesReq?.status).toBe('confirmed');
    expect(pagesReq?.title).toContain('4');
    expect(result.requirements.some((r) => r.templateFieldKey === 'content_ownership' && r.status === 'confirmed')).toBe(true);
    expect(result.requirements.some((r) => r.category === 'timeline' && r.status === 'confirmed')).toBe(true);
    // Portfolio must NOT flag payment gateway or shopping cart
    expect(result.requirements.some((r) => r.templateFieldKey === 'payment_gateway')).toBe(false);
    expect(result.requirements.some((r) => r.templateFieldKey === 'checkout_flow')).toBe(false);
    expect(result.validation.allInvariantsPass).toBe(true);
  });

  it('Sample 4: Negated requirements are marked excluded and never added to deliverables', () => {
    const input =
      'Create a website with a contact form. We do not need online payments or customer login.';
    const result = analyzeRequest(input);

    expect(result.requirements.some((r) => r.templateFieldKey === 'contact_form' && r.obligation === 'mandatory')).toBe(true);

    const payments = result.requirements.find((r) => r.templateFieldKey === 'online_payments');
    const login = result.requirements.find((r) => r.templateFieldKey === 'user_auth');

    expect(payments?.obligation).toBe('excluded');
    expect(login?.obligation).toBe('excluded');
    // Must NOT ask about payment gateway when payments are explicitly excluded
    expect(result.requirements.some((r) => r.templateFieldKey === 'payment_gateway')).toBe(false);
    // Must NOT turn excluded features into deliverables
    expect(result.deliverables.some((d) => /payment|login/i.test(d.title))).toBe(false);
    expect(result.validation.allInvariantsPass).toBe(true);
  });

  it('Context-aware ambiguity guards avoid false positives on measurable performance criteria', () => {
    const vague = analyzeRequest('The website should load quickly.');
    expect(vague.requirements.some((r) => r.ambiguity?.expression.toLowerCase() === 'quickly')).toBe(true);

    const specific = analyzeRequest(
      'The homepage should load within two seconds on a standard broadband connection.'
    );
    expect(specific.requirements.some((r) => r.ambiguity?.expression.toLowerCase() === 'quickly')).toBe(false);
  });

  it('Optional features remain optional and unclear instead of mandatory', () => {
    const result = analyzeRequest(
      'Build a web application with a contact form. Google login would be nice if possible.'
    );
    const gLogin = result.requirements.find((r) => r.templateFieldKey === 'google_login');
    expect(gLogin?.obligation).toBe('optional');
    expect(gLogin?.status).toBe('unclear');
    // Optional item should not be auto-added as confirmed deliverable
    expect(result.deliverables.some((d) => /google/i.test(d.title))).toBe(false);
  });

  it('Handles empty input by throwing a clear validation error', () => {
    expect(() => analyzeRequest('   ')).toThrow(/enter a client project request/i);
  });

  it('Warns on extremely short requests and falls back cleanly on unknown project types', () => {
    const shortRes = analyzeRequest('Need something cool');
    expect(shortRes.warnings.length).toBeGreaterThan(0);
    expect(shortRes.projectDetection.type).toBe('unknown');
    expect(shortRes.projectDetection.fallbackUsed).toBe(true);
  });

  it('Detects multiple monetary amounts and marks budget as unclear', () => {
    const res = analyzeRequest(
      'Create a business website. Phase 1 might cost $2,000 and full rollout around $6,500.'
    );
    const budgets = res.requirements.filter((r) => r.category === 'budget');
    expect(budgets.length).toBeGreaterThanOrEqual(2);
    expect(budgets.every((b) => b.status === 'unclear')).toBe(true);
  });

  it('Handles very long requests within the documented character limit safely', () => {
    const longText = 'Build a web application with a contact form. '.repeat(1400);
    expect(longText.length).toBeGreaterThan(MAX_REQUEST_LENGTH);
    const res = analyzeRequest(longText);
    expect(res.request.rawText.length).toBe(MAX_REQUEST_LENGTH);
    expect(res.warnings.some((w) => w.includes('truncated'))).toBe(true);
    expect(res.validation.allInvariantsPass).toBe(true);
  });

  it('Repairs or drops invalid evidence offsets without fabricating evidence', () => {
    const original = 'We need a contact form and a contact form for support.';
    const valid = isValidEvidence(original, { text: 'contact form', startIndex: 10, endIndex: 22 });
    expect(valid).toBe(true);

    const invalid = { text: 'contact form', startIndex: 999, endIndex: 1011 };
    const repaired = repairEvidence(original, invalid);
    expect(repaired).not.toBeNull();
    expect(original.slice(repaired!.startIndex, repaired!.endIndex)).toBe('contact form');

    const fabricated = validateAllEvidence(original, [
      {
        id: 'REQ-999',
        title: 'Fake',
        description: 'Fake',
        category: 'functional',
        status: 'confirmed',
        priority: 'high',
        obligation: 'mandatory',
        evidence: [{ text: 'nonexistent feature xyz', startIndex: 0, endIndex: 23 }],
        reasoning: 'Test',
        meta: { sourceType: 'original-request' },
      },
    ]);
    expect(fabricated.summary.droppedEvidenceCount).toBe(1);
    expect(fabricated.requirements[0].evidence).toHaveLength(0);
    expect(fabricated.requirements[0].status).toBe('unclear');
    expect(fabricated.summary.allInvariantsPass).toBe(true);
  });

  it('Preserves raw XSS/script payloads safely as inert plain text', () => {
    const payload = 'Build a website with a contact form. <script>alert("xss")</script>';
    const res = analyzeRequest(payload);
    expect(res.request.rawText).toContain('<script>alert("xss")</script>');
    expect(res.validation.allInvariantsPass).toBe(true);
  });

  it('Generates professional client-ready message, markdown brief with TBC markers, and checklist text', () => {
    const res = analyzeRequest('I need a modern e-commerce website ASAP with online payments.');
    const msg = formatClientMessage(res.questions, 'StyleHub Store');
    expect(msg).toContain('StyleHub Store');
    expect(msg).toContain('1. ');

    const md = formatBriefAsMarkdown(res.brief);
    expect(md).toContain('To be confirmed');

    const checklist = formatDeliverablesAsText(res.deliverables);
    expect(checklist.length).toBeGreaterThan(0);
  });

  it('Correctly handles repeated source phrases with distinct offsets', () => {
    const text = 'We need a fast website. It should also be fast on mobile devices.';
    const res = analyzeRequest(text);
    for (const req of res.requirements) {
      for (const ev of req.evidence) {
        expect(text.slice(ev.startIndex, ev.endIndex)).toBe(ev.text);
      }
    }
  });
});
