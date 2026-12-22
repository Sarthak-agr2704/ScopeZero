# ScopeZero

**Intelligent Requirement Analysis and Project Scope Validation Platform**

*Zero ambiguity. Clear requirements. Confident execution.*

ScopeZero is a privacy-first, browser-based requirement validation workspace that sits between an informal client request (emails, WhatsApp messages, meeting notes) and the start of software or design development. It transforms unstructured text into classified requirements, flags vague wording, identifies project-specific missing decisions, links every extracted item back to exact source offsets via **Evidence Lens**, generates prioritised clarification questions, and produces an editable project brief and deliverables checklist — without external AI APIs or API keys.

> **Important:** ScopeZero uses a deterministic, rule-based TypeScript requirement analysis engine — **not** a trained AI model or large language model. Always perform human review before committing to estimates, timelines, or contracts.

---

## Problem Statement

Freelancers, developers, designers, and agencies regularly receive vague, incomplete requests such as:

> *"I need a modern e-commerce website for my clothing business. It should be fast, affordable and ready as soon as possible. I also want online payments."*

Beginning work on assumptions leads to scope creep, missed deadlines, unexpected expenses, and revision disputes.

## Proposed Solution

ScopeZero analyses unstructured requests locally in the browser and separates:
- **Confirmed requirements** (explicitly stated and traceable to exact text, including explicit exclusions)
- **Unclear requirements** (subjective/vague phrasing, optional features, conflicting monetary values, or unspecified implementation details like payment gateway choice)
- **Missing information** (project-type-appropriate decisions absent from the request)

It never silently converts assumptions into confirmed scope.

---

## Completed Features (Round 2)

- **Landing Page** with compact navigation, hero, real working **Interactive Product Preview** powered by the actual analysis engine, 4-step workflow breakdown, feature highlights, privacy summary, and footer.
- **Original SVG Brand Identity** (`public/favicon.svg`, `public/logo.svg`, `public/logo-dark.svg`, and `ScopeZeroLogo` React component) combining structured brackets, crosshair focus ticks, and a geometric zero.
- **Evidence Lens (Signature Feature)**: Exact source span highlighting (`originalRequest.slice(startIndex, endIndex) === sourceText`), click/hover syncing, auto-scroll to supporting passages, requirement ID inspector, and anti-fabrication invariant validation.
- **Deterministic Requirement Analysis Engine (`src/engine/`)**:
  - 1:1 index-preserving normalisation (`normalizer.ts`)
  - Sentence, bullet, heading, and clause segmentation (`tokenizer.ts`)
  - Weighted project-type detection across 10 categories with negation discounting (`projectDetector.ts`)
  - Contextual extraction of pages, features, platforms, currencies (`₹`, `$`, `€`, `£`), relative/calendar deadlines, responsibilities, hosting, and acceptance criteria (`extractor.ts`)
  - Negation/exclusion handling (e.g., *"We do not need online payments or customer login"*) and optionality detection (e.g., *"Google login would be nice if possible"*)
  - Contextual ambiguity detection with measurability guards so *"within two seconds"* is not falsely flagged as vague (`ambiguityDetector.ts`)
  - Project-aware missing-information templates suppressing excluded dependencies (`missingDetector.ts`)
  - Classification, evidence offset repair/validation, deduplicated question generation, brief generation, checklist generation, and transparent readiness scoring
- **Full Analysis Workspace**:
  - Collapsible left sidebar with live item counts
  - Resizable desktop split layout (~38% Evidence Lens / ~62% Results) and responsive mobile/tablet tab navigation
  - Overview Dashboard with clickable metric cards, readiness ring + formula tooltip, priority decisions, and recommended next action
  - Requirements List (table) and Grouped (3-column) views with status/category/priority/obligation/search filters and slide-over Details Drawer
  - Clarification Questions grouped by High/Medium/Low with editing, selection, copy individual/all, and **Client-Ready Message** generator
  - Document-style **Project Brief Editor** (confirmed details only, `"To be confirmed"` for unresolved items, `"User-edited (unverified)"` badge, reset confirmation, copy Markdown, print / Save as PDF)
  - **Deliverables Checklist** (extracted strictly from confirmed non-excluded items, separate completion progress bar, add/edit/delete/copy)
  - **Project Readiness Assessment** with transparent formula, Recharts field distribution bar chart, critical missing warnings, and explicit disclaimer
- **UX & Accessibility**: Light / Dark / System theme support, `Ctrl/Cmd + K` command palette, `Ctrl/Cmd + Enter` analyze shortcut, `Escape` modal/drawer dismissal, toast notifications, empty states, error boundary, XSS-safe plain-text rendering.
- **Methodology & Privacy Pages** detailing pipeline stages, invariants, formula, limitations, and ephemeral browser-memory privacy guarantees.

---

## Architecture

```mermaid
flowchart LR
  Input["Original Request Text"] --> Norm["normalizer.ts (1:1 index-safe)"]
  Norm --> Seg["tokenizer.ts (sentences & clauses)"]
  Seg --> Detect["projectDetector.ts (10 project types)"]
  Seg --> Extract["extractor.ts (features, negations, optionals, budgets, deadlines)"]
  Seg --> Amb["ambiguityDetector.ts (specificity-guarded)"]
  Detect --> Miss["missingDetector.ts (project-aware templates)"]
  Extract --> Miss
  Amb --> Miss
  Extract --> Class["classifier.ts"]
  Amb --> Class
  Miss --> Class
  Class --> Val["evidenceMapper.ts (slice invariant check)"]
  Val --> Q["questionGenerator.ts"]
  Val --> B["briefGenerator.ts"]
  Val --> C["checklistGenerator.ts"]
  Val --> R["readinessCalculator.ts"]
```

## Technology Stack

- **Frontend:** React 19, TypeScript 5, Vite 6, Tailwind CSS v4, React Router (`HashRouter`)
- **UI & Visualization:** Lucide React, Motion, Recharts
- **State Management:** Zustand (ephemeral in-memory workspace state; only theme preference persists in `localStorage`)
- **Core Engine:** Pure TypeScript modules (regex, contextual pattern matching, sentence/clause segmentation, templates, evidence invariant validation)
- **Testing:** Vitest, React Testing Library, `@testing-library/jest-dom`, Playwright
- **Deployment:** GitHub Actions + GitHub Pages (`.github/workflows/deploy.yml`)

---

## Installation & Development

```bash
npm install
npm run dev
```

### Available Commands

| Command | Description |
| --- | --- |
| `npm run dev` | Start Vite development server |
| `npm run build` | Type-check and build production bundle to `dist/` |
| `npm run preview` | Preview built bundle locally |
| `npm run typecheck` | Run TypeScript strict type checking (`tsc --noEmit`) |
| `npm run lint` | Run ESLint across the repository |
| `npm run test:run` | Run Vitest unit and integration test suites |
| `npm run test:e2e` | Run Playwright end-to-end tests |

---

## Testing Status & Verification

- **TypeScript (`npm run typecheck`):** Passed (exit code `0`, 0 errors)
- **ESLint (`npm run lint`):** Passed (exit code `0`, 0 errors, 0 warnings)
- **Vitest Unit & Integration Tests (`node node_modules/vitest/vitest.mjs run`):** **2/2 test files passed, 16/16 tests passed** in `16.29s`
  - `tests/unit/engine.test.ts` — 14 passed
  - `tests/integration/workspace.test.tsx` — 2 passed
- **Vite Production Build (`node node_modules/vite/bin/vite.js build`):** Succeeded (`vite v6.4.6`, 2,513 modules transformed, `dist/` generated, exit code `0`)
  - `dist/index.html` — `1.07 kB` (gzip `0.57 kB`)
  - `dist/assets/index-ExOLrUNp.css` — `44.58 kB` (gzip `8.33 kB`)
  - `dist/assets/Privacy-BbJA60tf.js` — `4.89 kB` (gzip `1.78 kB`)
  - `dist/assets/Methodology-CJep2IKK.js` — `9.76 kB` (gzip `3.15 kB`)
  - `dist/assets/Workspace-DbduME4H.js` — `473.72 kB` (gzip `126.75 kB`)
  - `dist/assets/index-DYD2DRHm.js` — `559.53 kB` (gzip `175.96 kB`)
- **Live Preview Server:** Served locally at `http://127.0.0.1:4173/` (`HTTP 200` confirmed for root, `favicon.svg`, `logo.svg`, and `logo-dark.svg`)
- **Not yet executed:** Playwright E2E browser suite (`npm run test:e2e`, requires `npx playwright install chromium`) and live GitHub Pages deployment.

> **Environment note:** On Windows, `npm` initially skipped `@rollup/rollup-win32-x64-msvc` (optional dependency bug #4828) and `@testing-library/dom` (under `--legacy-peer-deps`). `@testing-library/dom@^10.4.2` has been added to `package.json` `devDependencies` for reproducible CI installs.

---

## Deployment (Vercel & GitHub Pages)

### Vercel (Recommended)

The repository includes [vercel.json](./vercel.json), [.npmrc](./.npmrc) (`legacy-peer-deps=true` for React 19 + Recharts v2), [.nvmrc](./.nvmrc) (Node 22), and [.vercelignore](./.vercelignore):

1. Push this repository to GitHub.
2. Go to [vercel.com/new](https://vercel.com/new) and import your GitHub repository.
3. Vercel auto-detects **Vite** and applies `vercel.json` (`npm install --legacy-peer-deps`, `npm run build`, output `dist/`).
4. Click **Deploy** — no environment variables or API keys required.

### GitHub Pages

The repository also includes `.github/workflows/deploy.yml` configured to run `typecheck`, `lint`, Vitest, build with `VITE_BASE_PATH=./`, and deploy `dist/` via GitHub Pages on pushes to `main`. Routing uses `HashRouter` so direct links and browser refreshes work reliably on both Vercel and GitHub Pages.

*Note: Remember to replace the placeholder GitHub link (`https://github.com`) in `src/components/layout/SiteNavbar.tsx` with your actual repository URL after pushing.*

---

## Known Limitations

- Deterministic rule-based matching can miss heavily paraphrased requirements or niche domain jargon.
- Tuned primarily for English-language requests.
- Complex nested negations or colloquial phrasing may require manual review.
- Manual edits in the Project Brief are explicitly marked as unverified against the original request.
- Large inputs exceeding 50,000 characters are truncated with a warning for browser stability.
- The readiness score measures template field completeness — not technical feasibility or guaranteed project success.

---

## Planned Round 3 Improvements (Reserved — Not Yet Implemented)

1. **Interactive Requirement Clarification Engine:** Answer generated client questions directly inside ScopeZero to automatically update classifications, project briefs, and deliverables while preserving answer provenance.
2. **Requirement Conflict and Dependency Detection:** Detect contradictory constraints, incompatible requirements, missing prerequisites, and feature dependencies with a visual dependency graph.
3. **Advanced Weighted Project Readiness Engine:** Multidimensional scoring across scope completeness, functional clarity, budget clarity, timeline clarity, technical constraints, responsibilities, and acceptance criteria.

---

## External Libraries & Licences

- `react`, `react-dom` — MIT
- `react-router-dom` — MIT
- `zustand` — MIT
- `lucide-react` — ISC
- `motion` — MIT
- `recharts` — MIT
- `clsx`, `tailwind-merge` — MIT
- `tailwindcss`, `vite`, `typescript`, `vitest`, `@playwright/test`, `eslint` — MIT / Apache-2.0

## AI Assistance Disclosure

AI coding assistance was used to accelerate scaffolding, TypeScript engine implementation, UI component architecture, test authoring, and documentation drafting. All engine rules, source-evidence invariants, and verification scripts should be reviewed by the project maintainers prior to submission.
