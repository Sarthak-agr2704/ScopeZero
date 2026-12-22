import { useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Check,
  Crosshair,
  FileText,
  Lock,
  ShieldCheck,
  AlertTriangle,
} from 'lucide-react';
import { motion } from 'motion/react';
import { SiteNavbar } from '../components/layout/SiteNavbar';
import { SiteFooter } from '../components/layout/SiteFooter';
import { HexGridCanvas } from '../components/landing/HexGridCanvas';
import { InteractivePreview } from '../components/landing/InteractivePreview';
import { Button } from '../components/ui/Button';
import { Badge, StatusBadge } from '../components/ui/Badge';
import { SAMPLE_REQUESTS } from '../data/sampleRequests';
import { analyzeRequest } from '../engine/analyzer';
import { useScopeZeroStore } from '../store/useScopeZeroStore';

export default function Landing() {
  const navigate = useNavigate();
  const loadSampleAndAnalyze = useScopeZeroStore((s) => s.loadSampleAndAnalyze);

  // Real deterministic analysis instances for editorial scroll sections (zero fake data)
  const ecommerceAnalysis = useMemo(
    () => analyzeRequest(SAMPLE_REQUESTS[0].text, { projectName: SAMPLE_REQUESTS[0].projectName }),
    []
  );
  const mobileAnalysis = useMemo(
    () => analyzeRequest(SAMPLE_REQUESTS[1].text, { projectName: SAMPLE_REQUESTS[1].projectName }),
    []
  );
  const exclusionAnalysis = useMemo(
    () => analyzeRequest(SAMPLE_REQUESTS[3].text, { projectName: SAMPLE_REQUESTS[3].projectName }),
    []
  );

  const handleExperienceLive = () => {
    const sample = SAMPLE_REQUESTS[0];
    loadSampleAndAnalyze(sample.text, sample.projectName);
    navigate('/workspace');
  };

  return (
    <div className="min-h-screen flex flex-col bg-bg text-fg">
      <SiteNavbar />

      <main className="flex-1">
        {/* ── HERO: Asymmetric Honeycomb Composition (adapts cleanly to Light & Obsidian Dark modes) ── */}
        <section className="relative overflow-hidden border-b border-border bg-bg text-fg">
          <HexGridCanvas className="pointer-events-none absolute inset-0 h-full w-full" />

          {/* Diagonal architectural light shear (Reference 4) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-24 -top-24 h-[520px] w-[2px] rotate-[28deg] bg-gradient-to-b from-transparent via-accent/40 to-transparent"
          />

          <div className="relative z-10 mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8 pt-14 pb-16 sm:pt-20 sm:pb-24">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
              {/* Left editorial column */}
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.32 }}
                className="lg:col-span-5 space-y-6"
              >
                <div className="inline-flex items-center gap-2.5 border border-border-strong bg-bg-2/90 px-3 py-1 rounded-[2px]">
                  <span className="h-1.5 w-1.5 bg-accent rotate-45" aria-hidden="true" />
                  <span className="font-mono text-[10.5px] font-medium uppercase tracking-[0.14em] text-fg-muted">
                    Requirement Intelligence System
                  </span>
                </div>

                <h1 className="font-display text-[42px] sm:text-[54px] lg:text-[58px] font-semibold tracking-[-0.035em] leading-[1.03] text-fg">
                  Clarity before <span className="text-accent">creation.</span>
                </h1>

                <p className="text-[15.5px] sm:text-[16.5px] leading-[1.6] text-fg-muted max-w-lg">
                  Transform unstructured client requests into evidence-backed requirements,
                  actionable clarifications and development-ready project briefs.
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <Link to="/workspace">
                    <Button variant="primary" size="lg" className="sz-cut-sm px-6">
                      Launch Workspace
                      <ArrowRight className="w-4 h-4" />
                    </Button>
                  </Link>
                  <Button
                    variant="secondary"
                    size="lg"
                    onClick={handleExperienceLive}
                    className="bg-surface/90 backdrop-blur-[2px]"
                  >
                    Experience Live Analysis
                  </Button>
                </div>

                {/* Compact engineering specs strip */}
                <div className="grid grid-cols-3 gap-4 border-t border-border pt-5 max-w-md font-mono text-[11px]">
                  <div>
                    <p className="text-fg font-semibold text-[13px]">100%</p>
                    <p className="text-fg-subtle uppercase tracking-[0.06em] mt-0.5">Browser-local</p>
                  </div>
                  <div>
                    <p className="text-fg font-semibold text-[13px]">10</p>
                    <p className="text-fg-subtle uppercase tracking-[0.06em] mt-0.5">Project types</p>
                  </div>
                  <div>
                    <p className="text-fg font-semibold text-[13px]">0 APIs</p>
                    <p className="text-fg-subtle uppercase tracking-[0.06em] mt-0.5">Deterministic</p>
                  </div>
                </div>
              </motion.div>

              {/* Right live product preview inside metallic frame */}
              <motion.div
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.38, delay: 0.08 }}
                className="lg:col-span-7"
              >
                <InteractivePreview />
              </motion.div>
            </div>
          </div>
        </section>

        {/* Diagonal metallic section seam */}
        <div className="h-3 border-b border-border sz-diagonal-seam bg-bg-2" aria-hidden="true" />

        {/* ── SECTION 1: From Chaos to Clarity ── */}
        <section id="chaos-to-clarity" className="border-b border-border bg-bg py-20 sm:py-24">
          <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              <div className="lg:col-span-5 space-y-4">
                <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-accent">
                  01 / Pipeline
                </span>
                <h2 className="font-display text-[30px] sm:text-[38px] font-semibold tracking-[-0.03em] leading-[1.08] text-fg">
                  From raw conversation to structured engineering spec.
                </h2>
                <p className="text-[14.5px] leading-[1.65] text-fg-muted">
                  Emails, WhatsApp messages, and meeting scraps mix explicit demands with vague
                  aspirations and hidden exclusions. ScopeZero segments every clause, preserves
                  negations, and extracts confirmed deliverables deterministically.
                </p>
                <div className="pt-2 space-y-2 font-mono text-[12px] text-fg-muted">
                  <div className="flex items-center gap-2.5">
                    <span className="h-px w-4 bg-accent" aria-hidden="true" />
                    <span>Zero silent conversion of assumptions into scope</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <span className="h-px w-4 bg-accent" aria-hidden="true" />
                    <span>Exclusions suppress dependent missing prompts</span>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-12 gap-3 items-stretch">
                <div className="sm:col-span-5 rounded-[4px] border border-border bg-bg-2 p-4 flex flex-col justify-between">
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.1em] text-fg-subtle mb-3">
                      Input · Unstructured Request
                    </p>
                    <p className="font-mono text-[12px] leading-[1.8] text-fg-muted">
                      “{SAMPLE_REQUESTS[3].text}”
                    </p>
                  </div>
                  <div className="mt-4 pt-3 border-t border-border font-mono text-[10px] text-fg-subtle uppercase">
                    {exclusionAnalysis.segments.length} segments parsed
                  </div>
                </div>

                <div className="sm:col-span-1 flex items-center justify-center">
                  <div className="hidden sm:flex flex-col items-center gap-1 text-accent">
                    <ArrowRight className="w-4 h-4" />
                  </div>
                </div>

                <div className="sm:col-span-6 rounded-[4px] border border-border-strong bg-surface p-4 sz-seam-top space-y-2.5">
                  <p className="font-mono text-[10px] uppercase tracking-[0.1em] text-fg-subtle">
                    Output · Structured Classification
                  </p>
                  {exclusionAnalysis.requirements
                    .filter((r) => r.status === 'confirmed')
                    .slice(0, 4)
                    .map((req) => (
                      <div
                        key={req.id}
                        className="flex items-center justify-between gap-2 border border-border bg-bg-2 px-3 py-2 rounded-[2px]"
                      >
                        <div className="min-w-0">
                          <span className="font-mono text-[10px] text-fg-subtle">{req.id}</span>
                          <p className="text-[12.5px] font-medium text-fg truncate">{req.title}</p>
                        </div>
                        {req.obligation === 'excluded' ? (
                          <Badge variant="neutral" className="line-through shrink-0">Excluded</Badge>
                        ) : (
                          <StatusBadge status="confirmed" className="shrink-0" />
                        )}
                      </div>
                    ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ── SECTION 2: Evidence Lens ── */}
        <section id="evidence-lens" className="border-b border-border bg-bg-2 py-20 sm:py-24">
          <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              <div className="lg:col-span-7 order-2 lg:order-1 rounded-[4px] border border-border-strong bg-doc overflow-hidden sz-seam-top shadow-[var(--sz-shadow-md)]">
                <div className="flex items-center justify-between border-b border-border bg-surface-2 px-4 py-2 font-mono text-[10.5px] uppercase tracking-[0.08em]">
                  <span className="inline-flex items-center gap-2 text-fg">
                    <Crosshair className="w-3.5 h-3.5 text-accent" />
                    Evidence Invariant Check
                  </span>
                  <span className="text-confirmed">
                    {mobileAnalysis.validation.validEvidenceCount}/{mobileAnalysis.validation.totalEvidenceChecked} VERIFIED
                  </span>
                </div>
                <div className="p-5 space-y-4">
                  <div className="rounded-[2px] border border-border bg-bg p-3.5 font-mono text-[12px] text-fg-muted leading-relaxed">
                    <span className="text-accent-bright">originalRequest.slice</span>
                    <span>(startIndex, endIndex) </span>
                    <span className="text-fg">=== sourceText</span>
                  </div>
                  <div className="divide-y divide-border border border-border rounded-[2px] bg-surface">
                    {mobileAnalysis.requirements
                      .filter((r) => r.evidence.length > 0)
                      .slice(0, 4)
                      .map((r) => (
                        <div key={r.id} className="px-3.5 py-2.5 flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="font-mono text-[10.5px] text-accent-bright">{r.id}</span>
                              <span className="text-[12.5px] font-medium text-fg truncate">{r.title}</span>
                            </div>
                            <p className="mt-1 font-mono text-[11px] text-fg-subtle truncate">
                              [{r.evidence[0].startIndex}:{r.evidence[0].endIndex}] “{r.evidence[0].text}”
                            </p>
                          </div>
                          <StatusBadge status={r.status} className="shrink-0" />
                        </div>
                      ))}
                  </div>
                </div>
              </div>

              <div className="lg:col-span-5 order-1 lg:order-2 space-y-4">
                <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-accent">
                  02 / Traceability
                </span>
                <h2 className="font-display text-[30px] sm:text-[38px] font-semibold tracking-[-0.03em] leading-[1.08] text-fg">
                  Evidence Lens. Never trust an unlinked requirement.
                </h2>
                <p className="text-[14.5px] leading-[1.65] text-fg-muted">
                  Every confirmed or unclear requirement carries verified character offsets back to
                  the untouched client document. Click any requirement row in the Command Workspace
                  to highlight its exact supporting statement, scroll to it, and inspect the
                  extraction reasoning.
                </p>
                <p className="text-[13px] text-fg-subtle leading-relaxed border-l-2 border-accent pl-3.5">
                  Missing template decisions never fabricate quotes — they explicitly record:
                  “No corresponding information found in the original request.”
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ── SECTION 3: Reveal the Unknown ── */}
        <section className="border-b border-border bg-bg py-20 sm:py-24">
          <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              <div className="lg:col-span-5 space-y-4">
                <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-accent">
                  03 / Gap Analysis
                </span>
                <h2 className="font-display text-[30px] sm:text-[38px] font-semibold tracking-[-0.03em] leading-[1.08] text-fg">
                  Expose vague promises and missing decisions early.
                </h2>
                <p className="text-[14.5px] leading-[1.65] text-fg-muted">
                  Words like “modern”, “fast”, and “ASAP” sink fixed-price projects. ScopeZero
                  flags subjective terms unless surrounding text supplies measurable criteria —
                  while checking project-type-specific templates for absent decisions.
                </p>
                <div className="pt-2">
                  <Button variant="secondary" size="sm" onClick={handleExperienceLive}>
                    Inspect E-commerce Gap Report
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Button>
                </div>
              </div>

              <div className="lg:col-span-7 rounded-[4px] border border-border-strong bg-surface p-5 sz-seam-top space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
                  <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-fg">
                    {ecommerceAnalysis.projectDetection.label}
                  </span>
                  <span className="font-mono text-[11px] text-missing inline-flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    {ecommerceAnalysis.readiness.criticalMissing.length} critical missing
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {ecommerceAnalysis.requirements
                    .filter((r) => r.status === 'unclear' || (r.status === 'missing' && r.priority === 'high'))
                    .slice(0, 6)
                    .map((req) => (
                      <div
                        key={req.id}
                        className="rounded-[2px] border border-border bg-bg-2 p-3 space-y-1.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-[10px] text-fg-subtle">{req.id}</span>
                          <StatusBadge status={req.status} />
                        </div>
                        <p className="text-[12.5px] font-medium text-fg leading-snug">{req.title}</p>
                        <p className="text-[11.5px] text-fg-subtle line-clamp-2">{req.description}</p>
                      </div>
                    ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ── SECTION 4: Build With Confidence ── */}
        <section className="border-b border-border bg-bg-2 py-20 sm:py-24">
          <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl mb-10 space-y-3">
              <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-accent">
                04 / Execution Outputs
              </span>
              <h2 className="font-display text-[30px] sm:text-[38px] font-semibold tracking-[-0.03em] leading-[1.08] text-fg">
                Ship a brief, a checklist, and the right questions.
              </h2>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              <div className="rounded-[4px] border border-border bg-surface p-5 sz-seam-top flex flex-col justify-between gap-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[10.5px] uppercase tracking-[0.1em] text-fg-subtle">
                      Clarification Studio
                    </span>
                    <Badge variant="missing">{ecommerceAnalysis.questions.length} Open</Badge>
                  </div>
                  <h3 className="font-display text-[17px] font-semibold text-fg">
                    Client-ready questions
                  </h3>
                  <ul className="space-y-2 pt-2 text-[12.5px] text-fg-muted">
                    {ecommerceAnalysis.questions.slice(0, 3).map((q, idx) => (
                      <li key={q.id} className="border-l border-accent/60 pl-3 leading-snug">
                        <span className="font-mono text-[10.5px] text-fg-subtle mr-1.5">0{idx + 1}.</span>
                        {q.text}
                      </li>
                    ))}
                  </ul>
                </div>
                <p className="font-mono text-[10.5px] uppercase text-fg-subtle">
                  Editable · Priority grouped · One-click copy
                </p>
              </div>

              <div className="rounded-[4px] border border-border bg-surface p-5 sz-seam-top flex flex-col justify-between gap-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[10.5px] uppercase tracking-[0.1em] text-fg-subtle">
                      Project Brief Studio
                    </span>
                    <FileText className="w-4 h-4 text-fg-subtle" />
                  </div>
                  <h3 className="font-display text-[17px] font-semibold text-fg">
                    White-paper export
                  </h3>
                  <div className="mt-2 rounded-[2px] border border-border bg-bg p-3 space-y-2 text-[12px]">
                    <div className="flex items-center justify-between">
                      <span className="text-fg font-medium">Confirmed Scope</span>
                      <span className="font-mono text-[10px] text-confirmed">VERIFIED</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-fg font-medium">Budget</span>
                      <span className="font-mono text-[10px] text-missing">TO BE CONFIRMED</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-fg font-medium">Payment Gateway</span>
                      <span className="font-mono text-[10px] text-unclear">TO BE CONFIRMED</span>
                    </div>
                  </div>
                </div>
                <p className="font-mono text-[10.5px] uppercase text-fg-subtle">
                  Markdown copy · Clean PDF print format
                </p>
              </div>

              <div className="rounded-[4px] border border-border bg-surface p-5 sz-seam-top flex flex-col justify-between gap-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[10.5px] uppercase tracking-[0.1em] text-fg-subtle">
                      Deliverables Table
                    </span>
                    <Badge variant="confirmed">{mobileAnalysis.deliverables.length} Extracted</Badge>
                  </div>
                  <h3 className="font-display text-[17px] font-semibold text-fg">
                    Confirmed-only checklist
                  </h3>
                  <ul className="space-y-2 pt-2 text-[12.5px] text-fg-muted">
                    {mobileAnalysis.deliverables.slice(0, 4).map((d) => (
                      <li key={d.id} className="flex items-center gap-2">
                        <span className="inline-flex h-4 w-4 items-center justify-center rounded-[2px] border border-confirmed/50 bg-confirmed-bg text-confirmed shrink-0">
                          <Check className="w-2.5 h-2.5" />
                        </span>
                        <span className="truncate text-fg">{d.title}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <p className="font-mono text-[10.5px] uppercase text-fg-subtle">
                  Inline editing · Separate from readiness
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ── SECTION 5: Private by Architecture (Technical Diagram) ── */}
        <section className="bg-bg py-20 sm:py-24">
          <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
            <div className="rounded-[4px] border border-border-strong bg-bg-2 p-6 sm:p-10 sz-seam-top">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                <div className="lg:col-span-5 space-y-4">
                  <div className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.12em] text-confirmed">
                    <ShieldCheck className="w-4 h-4" />
                    05 / Private by Architecture
                  </div>
                  <h2 className="font-display text-[28px] sm:text-[34px] font-semibold tracking-[-0.03em] leading-[1.1] text-fg">
                    Client text never leaves your machine.
                  </h2>
                  <p className="text-[14px] leading-relaxed text-fg-muted">
                    ScopeZero runs its entire TypeScript requirement analysis pipeline locally in
                    your browser tab. No backend server, no database, no external AI API, and no
                    persistent storage of confidential requests by default.
                  </p>
                  <div className="flex flex-wrap gap-3 pt-1">
                    <Link to="/privacy">
                      <Button variant="secondary" size="sm">
                        <Lock className="w-3.5 h-3.5" />
                        Privacy &amp; Limitations
                      </Button>
                    </Link>
                    <Link to="/workspace">
                      <Button variant="primary" size="sm" className="sz-cut-sm">
                        Launch Workspace
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Button>
                    </Link>
                  </div>
                </div>

                {/* Clean Technical Architecture SVG */}
                <div className="lg:col-span-7">
                  <svg
                    viewBox="0 0 640 200"
                    className="w-full h-auto"
                    role="img"
                    aria-label="Local browser execution architecture diagram"
                  >
                    {/* Browser sandbox outer frame */}
                    <rect
                      x="8"
                      y="10"
                      width="464"
                      height="180"
                      rx="3"
                      fill="var(--sz-bg)"
                      stroke="var(--sz-border-strong)"
                      strokeWidth="1.2"
                      strokeDasharray="4 3"
                    />
                    <text
                      x="22"
                      y="30"
                      fill="var(--sz-fg-muted)"
                      fontFamily="IBM Plex Mono, monospace"
                      fontSize="10"
                      letterSpacing="1"
                    >
                      BROWSER SANDBOX · LOCAL MEMORY
                    </text>

                    {/* Nodes */}
                    <rect x="26" y="64" width="110" height="74" rx="2" fill="var(--sz-surface)" stroke="var(--sz-border)" />
                    <text x="81" y="96" textAnchor="middle" fill="var(--sz-fg)" fontFamily="Space Grotesk, sans-serif" fontSize="12" fontWeight="600">Client Text</text>
                    <text x="81" y="116" textAnchor="middle" fill="var(--sz-fg-subtle)" fontFamily="IBM Plex Mono, monospace" fontSize="9.5">untouched raw</text>

                    <line x1="136" y1="101" x2="176" y2="101" stroke="var(--sz-accent)" strokeWidth="1.5" />
                    <polygon points="176,97 184,101 176,105" fill="var(--sz-accent)" />

                    <rect x="184" y="54" width="132" height="94" rx="2" fill="var(--sz-surface-2)" stroke="var(--sz-accent)" strokeWidth="1.2" />
                    <text x="250" y="88" textAnchor="middle" fill="var(--sz-fg)" fontFamily="Space Grotesk, sans-serif" fontSize="12" fontWeight="600">TS Engine v2.0</text>
                    <text x="250" y="108" textAnchor="middle" fill="var(--sz-fg-muted)" fontFamily="IBM Plex Mono, monospace" fontSize="9">extract · classify</text>
                    <text x="250" y="123" textAnchor="middle" fill="var(--sz-confirmed)" fontFamily="IBM Plex Mono, monospace" fontSize="9">evidence invariant</text>

                    <line x1="316" y1="101" x2="348" y2="101" stroke="var(--sz-accent)" strokeWidth="1.5" />
                    <polygon points="348,97 356,101 348,105" fill="var(--sz-accent)" />

                    <rect x="356" y="64" width="100" height="74" rx="2" fill="var(--sz-surface)" stroke="var(--sz-border)" />
                    <text x="406" y="96" textAnchor="middle" fill="var(--sz-fg)" fontFamily="Space Grotesk, sans-serif" fontSize="12" fontWeight="600">Outputs</text>
                    <text x="406" y="116" textAnchor="middle" fill="var(--sz-fg-subtle)" fontFamily="IBM Plex Mono, monospace" fontSize="9">brief · lens</text>

                    {/* Blocked external boundary */}
                    <line x1="498" y1="24" x2="498" y2="176" stroke="var(--sz-missing)" strokeWidth="1.2" strokeDasharray="3 3" />
                    <line x1="472" y1="101" x2="492" y2="101" stroke="var(--sz-border-strong)" strokeWidth="1.2" />
                    <text x="498" y="105" textAnchor="middle" fill="var(--sz-missing)" fontFamily="IBM Plex Mono, monospace" fontSize="13" fontWeight="700">×</text>

                    <rect x="520" y="58" width="108" height="86" rx="2" fill="var(--sz-bar)" stroke="var(--sz-border)" />
                    <text x="574" y="94" textAnchor="middle" fill="var(--sz-fg-subtle)" fontFamily="Space Grotesk, sans-serif" fontSize="11.5" fontWeight="600">External AI</text>
                    <text x="574" y="111" textAnchor="middle" fill="var(--sz-fg-subtle)" fontFamily="IBM Plex Mono, monospace" fontSize="9">Servers / DBs</text>
                    <text x="574" y="127" textAnchor="middle" fill="var(--sz-missing)" fontFamily="IBM Plex Mono, monospace" fontSize="9">NO DATA SENT</text>
                  </svg>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
