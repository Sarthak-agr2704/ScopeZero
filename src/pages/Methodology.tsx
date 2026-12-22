import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Crosshair, AlertTriangle } from 'lucide-react';
import { SiteNavbar } from '../components/layout/SiteNavbar';
import { SiteFooter } from '../components/layout/SiteFooter';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';

const PIPELINE_STEPS = [
  {
    step: '01',
    title: 'Text Normalisation',
    detail:
      'Preserves the exact original client request untouched while creating a 1:1 index-aligned matching copy so character offsets never drift.',
  },
  {
    step: '02',
    title: 'Sentence & Clause Segmentation',
    detail:
      'Splits paragraphs, bullet lists, and sentences into traceable segments while protecting abbreviations (e.g., Rs., e.g.) and currency decimals ($1,200.50).',
  },
  {
    step: '03',
    title: 'Project Type Detection',
    detail:
      'Scores weighted signals across 10 project types (E-commerce, Portfolio, Business Website, Mobile App, SaaS, Management System, Web App, Graphic Design, General Software, Unknown).',
  },
  {
    step: '04',
    title: 'Contextual Extraction',
    detail:
      'Extracts explicit pages, features, platforms, budgets (₹, $, €, £), deadlines, responsibilities, hosting, and acceptance criteria with mandatory/optional/excluded obligation detection.',
  },
  {
    step: '05',
    title: 'Ambiguity Detection',
    detail:
      'Evaluates vague expressions against specificity guards so quantified criteria like “load within two seconds” are not falsely flagged.',
  },
  {
    step: '06',
    title: 'Project-Aware Gap Templates',
    detail:
      'Applies missing-information templates tailored to the detected project type. Excluded items suppress dependent missing prompts.',
  },
  {
    step: '07',
    title: 'Evidence Validation Invariant',
    detail:
      'Enforces originalRequest.slice(startIndex, endIndex) === sourceText. Invalid offsets are repaired deterministically or dropped — never fabricated.',
  },
  {
    step: '08',
    title: 'Unified Output Generation',
    detail:
      'Clarification questions, confirmed-only Project Brief (“To be confirmed” for gaps), Deliverables Checklist, and Readiness score all derive from one validated result.',
  },
];

export default function Methodology() {
  return (
    <div className="min-h-screen flex flex-col bg-bg text-fg">
      <SiteNavbar />

      <main className="flex-1 mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-14 sm:py-20 space-y-12">
        <div className="space-y-3 border-b border-border pb-8">
          <Badge variant="accent">Methodology &amp; Engineering</Badge>
          <h1 className="font-display text-[34px] sm:text-[42px] font-semibold tracking-[-0.03em] leading-tight text-fg">
            How ScopeZero analyses requirements
          </h1>
          <p className="text-[15px] leading-relaxed text-fg-muted max-w-2xl">
            Deterministic, rule-based TypeScript pipeline — not a black-box LLM or external AI API.
            Every classification, question, and readiness calculation is reproducible and auditable.
          </p>
        </div>

        <section className="space-y-4">
          <h2 className="font-display text-[22px] font-semibold tracking-[-0.02em] text-fg">
            Eight-Stage Processing Pipeline
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {PIPELINE_STEPS.map((item) => (
              <div
                key={item.step}
                className="rounded-[3px] border border-border bg-surface p-4 space-y-1.5"
              >
                <span className="font-mono text-[10.5px] font-semibold text-accent-bright">
                  STAGE {item.step}
                </span>
                <h3 className="font-display text-[15px] font-semibold text-fg">{item.title}</h3>
                <p className="text-[12.5px] leading-relaxed text-fg-muted">{item.detail}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-[3px] border border-border-strong bg-bg-2 p-6 sz-seam-top space-y-3">
          <div className="flex items-center gap-2 text-accent-bright">
            <Crosshair className="w-4 h-4" />
            <h2 className="font-display text-[18px] font-semibold text-fg">
              Evidence Lens Invariant
            </h2>
          </div>
          <pre className="rounded-[2px] border border-border bg-doc p-3.5 font-mono text-[12.5px] text-fg overflow-x-auto">
            originalRequest.slice(startIndex, endIndex) === sourceText
          </pre>
          <p className="text-[13px] text-fg-muted leading-relaxed">
            Missing template decisions display “No corresponding information found in the original
            request.” ScopeZero never invents supporting quotes.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="font-display text-[22px] font-semibold tracking-[-0.02em] text-fg">
            Semantic Classification
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="rounded-[3px] border border-confirmed-border bg-confirmed-bg/50 p-4 space-y-1.5">
              <p className="font-mono text-[11px] font-semibold uppercase text-confirmed">Confirmed</p>
              <p className="text-[12.5px] leading-relaxed text-fg-muted">
                Explicitly stated with valid source offsets, including explicit exclusions such as
                “we do not need online payments”.
              </p>
            </div>
            <div className="rounded-[3px] border border-unclear-border bg-unclear-bg/50 p-4 space-y-1.5">
              <p className="font-mono text-[11px] font-semibold uppercase text-unclear">Unclear</p>
              <p className="text-[12.5px] leading-relaxed text-fg-muted">
                Subjective wording (“modern”, “ASAP”), optional statements, multiple budgets, or
                unspecified implementation choices.
              </p>
            </div>
            <div className="rounded-[3px] border border-missing-border bg-missing-bg/50 p-4 space-y-1.5">
              <p className="font-mono text-[11px] font-semibold uppercase text-missing">Missing</p>
              <p className="text-[12.5px] leading-relaxed text-fg-muted">
                Applicable decision from the project template completely absent from the request.
              </p>
            </div>
          </div>
        </section>

        <section className="rounded-[3px] border border-border bg-surface p-6 space-y-3">
          <h2 className="font-display text-[18px] font-semibold text-fg">
            Basic Readiness Formula (Round 2)
          </h2>
          <pre className="rounded-[2px] border border-border bg-doc p-3 font-mono text-[12px] text-fg overflow-x-auto">
            Readiness Score = (Confirmed Applicable Fields ÷ Total Applicable Fields) × 100
          </pre>
          <ul className="space-y-1.5 font-mono text-[12px] text-fg-muted">
            <li className="flex items-center gap-2"><CheckCircle2 className="w-3.5 h-3.5 text-fg-subtle" /> 0–39%: Insufficient information</li>
            <li className="flex items-center gap-2"><CheckCircle2 className="w-3.5 h-3.5 text-fg-subtle" /> 40–69%: Clarification required</li>
            <li className="flex items-center gap-2"><CheckCircle2 className="w-3.5 h-3.5 text-fg-subtle" /> 70–89%: Mostly defined</li>
            <li className="flex items-center gap-2"><CheckCircle2 className="w-3.5 h-3.5 text-fg-subtle" /> 90–100%: Well defined</li>
          </ul>
        </section>

        <section className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="rounded-[3px] border border-unclear-border bg-surface p-5 space-y-2">
            <div className="flex items-center gap-2 text-unclear">
              <AlertTriangle className="w-4 h-4" />
              <h2 className="font-display text-[15px] font-semibold text-fg">Known Limitations</h2>
            </div>
            <ul className="list-disc pl-5 space-y-1.5 text-[12.5px] text-fg-muted leading-relaxed">
              <li>Rule-based matching can miss heavily paraphrased or domain-specific jargon.</li>
              <li>Primarily tuned for English-language requests.</li>
              <li>Manual brief edits are not re-verified automatically against source offsets.</li>
              <li>Human review is mandatory before quoting, contracting, or building.</li>
            </ul>
          </div>

          <div className="rounded-[3px] border border-dashed border-border-strong bg-bg-2 p-5 space-y-2">
            <h2 className="font-display text-[15px] font-semibold text-fg">Reserved for Round 3</h2>
            <ul className="list-disc pl-5 space-y-1.5 text-[12.5px] text-fg-muted leading-relaxed">
              <li><strong className="text-fg">Interactive Clarification Engine</strong> — answer questions in-app to refine classifications and briefs.</li>
              <li><strong className="text-fg">Conflict &amp; Dependency Detection</strong> — flag contradictory constraints and visualize dependencies.</li>
              <li><strong className="text-fg">Weighted Readiness Engine</strong> — multidimensional scoring across 7 engineering dimensions.</li>
            </ul>
          </div>
        </section>

        <div>
          <Link to="/workspace">
            <Button variant="primary" size="md" className="sz-cut-sm">
              Launch Command Workspace
              <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
