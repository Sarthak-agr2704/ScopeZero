# ScopeZero — Round 2 Development Report

## 1. Finished and Working Features

- Landing page with navigation bar, hero section, features overview, horizontal 4-step workflow, privacy section, and footer
- Live Interactive Product Preview on the landing page powered by the real `analyzeRequest()` engine with clickable Evidence Lens highlighting
- Original SVG ScopeZero brand identity with light logo (`public/logo.svg`), dark logo (`public/logo-dark.svg`), favicon (`public/favicon.svg`), and reusable `ScopeZeroLogo` component
- SPA-compatible `HashRouter` routing across Landing (`/`), Workspace (`/workspace`), Methodology (`/methodology`), and Privacy (`/privacy`)
- Text normalization module preserving exact original request untouched with 1:1 index-aligned matching (`src/engine/normalizer.ts`)
- Sentence, bullet, heading, and clause segmentation preserving exact character offsets (`src/engine/tokenizer.ts`)
- Weighted project-type detection across 10 project types with negation discounting and fallback handling (`src/engine/projectDetector.ts`)
- Contextual requirement extraction covering pages, features, platforms, budgets (`₹`, `$`, `€`, `£`), relative and calendar deadlines, content responsibilities, hosting, and acceptance criteria (`src/engine/extractor.ts`)
- Compound negation handling marking negated requirements as `excluded` and preventing them from appearing as build scope or deliverables
- Optional/conditional requirement handling preserving `optional` obligation and `unclear` status
- Contextual ambiguity detector with specificity/measurability guard regexes avoiding false positives on quantified criteria (`src/engine/ambiguityDetector.ts`)
- Project-aware missing information detection using per-project-type templates that skip excluded dependencies (`src/engine/missingDetector.ts`)
- Requirement classification separating explicitly mentioned features from unspecified implementation details such as payment gateway selection (`src/engine/classifier.ts`)
- Evidence Lens validator enforcing `originalRequest.slice(startIndex, endIndex) === sourceText`, with deterministic repair and anti-fabrication fallback (`src/engine/evidenceMapper.ts`)
- Prioritised, deduplicated clarification question generator and client-ready message formatter (`src/engine/questionGenerator.ts`)
- Confirmed-only Project Brief generator marking unresolved fields as `To be confirmed` and exporting clean Markdown (`src/engine/briefGenerator.ts`)
- Confirmed-only Deliverables Checklist generator and plain-text formatter (`src/engine/checklistGenerator.ts`)
- Explainable basic Project Readiness calculator with critical-decision warnings and disclaimer (`src/engine/readinessCalculator.ts`)
- Full Analysis Workspace layout with collapsible left sidebar, live counts, and resizable desktop split pane (~38% Evidence Lens / ~62% Results)
- Responsive tablet and mobile workspace tab navigation
- Client Request Input panel with project name field, word/character counts, paste from clipboard, clear, sample selector, `Ctrl/Cmd + Enter` shortcut, and empty/short/length-limit warnings
- Evidence Lens read-only highlighter with confirmed/unclear styling, auto-scroll to active passage, and offset inspector card
- Overview Dashboard with summary header, clickable Confirmed/Unclear/Missing cards, readiness ring, tooltip formula explanation, priority decisions, and recommended next action
- Requirements List (table) and Grouped (3-column) views with status, category, priority, obligation, and search filters plus right-side Details Drawer with `View Original Evidence`
- Clarification Questions workspace with High/Medium/Low collapsible groups, priority filter, editable wording, selection checkboxes, copy individual/all, and Client-Ready Message modal
- Document-style Project Brief Editor with per-section editing, `User-edited (unverified)` badges, unsaved changes notice, discard-confirmation dialog, copy Markdown, and print/Save-as-PDF styles
- Deliverables Checklist with completion checkboxes, separate completion progress bar, origin badges (`Extracted`/`Manual`), add/edit/delete actions, and copy checklist
- Readiness Assessment view with transparent formula box, readiness band indicators, Recharts horizontal bar chart, template field breakdown table, and critical warning banner
- Command Palette (`Ctrl/Cmd + K`), Light/Dark/System theme toggle, Settings modal, Sample Requests modal, Reset confirmation dialog, Toast notifications, and React ErrorBoundary
- Methodology and Privacy pages disclosing rules, invariants, limitations, and local-only processing
- Vitest unit tests (`tests/unit/engine.test.ts`), React Testing Library integration tests (`tests/integration/workspace.test.tsx`), and Playwright E2E spec (`tests/e2e/scopezero.spec.ts`)
- GitHub Actions workflow for typecheck, lint, test, build, and GitHub Pages deployment (`.github/workflows/deploy.yml`)

## 2. Technology and Implementation Details

- **Frontend:** React 19, TypeScript 5 (strict mode), Vite 6, Tailwind CSS v4 (`@tailwindcss/vite`), React Router (`HashRouter`), Lucide React, Motion, Recharts
- **State Management:** Zustand (`src/store/useScopeZeroStore.ts`) keeping confidential client requests purely in ephemeral browser memory; only the non-sensitive theme mode persists in `localStorage`
- **Engine Layer:** 13 pure TypeScript modules under `src/engine/` with zero React dependencies, backed by 4 data modules under `src/data/` (`projectTemplates.ts`, `extractionRules.ts`, `ambiguityRules.ts`, `sampleRequests.ts`)
- **Security:** Zero `dangerouslySetInnerHTML`, zero external AI or backend API calls, safe plain-text rendering of arbitrary user input (verified against `<script>` payload test), and strict 50,000-character cap

## 3. Technically Challenging Components

1. **1:1 Offset-Preserving Normalization & Evidence Invariant (`normalizer.ts`, `tokenizer.ts`, `evidenceMapper.ts`):** Ensuring every extracted requirement, ambiguity term, and repeated phrase points to the exact character slice `[startIndex, endIndex)` inside the untouched original request — while keeping smart-quote normalization strictly single-character so indices never drift.
2. **Compound Negation & Dependency Suppression (`extractor.ts`, `missingDetector.ts`):** Correctly handling *"We do not need online payments or customer login"* so both items are marked `excluded`, neither triggers a missing `payment_gateway` prompt, neither inflates readiness gaps, and neither enters the deliverables checklist.
3. **Specificity-Guarded Ambiguity Detection (`ambiguityDetector.ts`):** Avoiding noisy false positives by verifying whether measurable criteria (e.g., *"within two seconds on a standard broadband connection"*) appear in the surrounding sentence before flagging terms like *"quickly"* or *"fast"*.
4. **Feature vs. Specification Separation (`classifier.ts`):** Confirming that the client requested *online payments* while simultaneously raising *Payment gateway selection* as an unresolved `unclear` requirement rather than assuming a provider.

## 4. Changes Made from the Original Round 1 Proposal and Reasons

- **Kept pure client-side `HashRouter` instead of `BrowserRouter`:** Guarantees direct links and browser refreshes work cleanly on GitHub Pages subpaths without custom 404 redirect hacks.
- **Document-style section `<textarea>` editor instead of a heavy rich-text editor:** Matches the requirement to avoid unnecessarily complex rich-text dependencies while guaranteeing clean Markdown copying and crisp `@media print` Save-as-PDF output with the latest edits.
- **Removed bare `#section` anchor links from Footer/Navbar under `HashRouter`:** Replaced with programmatic smooth scrolling so section navigation never overwrites the SPA route hash.

## 5. Known Bugs and Unfinished Functionality

- **Playwright E2E not yet executed:** `tests/e2e/scopezero.spec.ts` is written and configured, but browser binaries were not downloaded (`npx playwright install chromium`) and the `chrome_devtools` MCP server was unavailable during verification.
- **No live GitHub Pages deployment yet:** `.github/workflows/deploy.yml` is written and ready, but live deployment has not been executed from this local machine.
- **Bundle chunk size warning:** `dist/assets/index-DYD2DRHm.js` is `559.53 kB` minified (`175.96 kB` gzip), triggering Vite's default 500 kB chunk advisory (non-blocking).
- **Rule-based NLP ceiling:** Heavily paraphrased or non-English requirements may not match current rules; human review remains required.
- **No automated re-verification of manual brief edits:** Edited sections are explicitly flagged as `User-edited (unverified)`.

## 6. Actual Test Results

### Full Toolchain Verification

- `npm run typecheck` (`tsc --noEmit`): **Passed** (exit code `0`, 0 errors)
- `npm run lint` (`eslint .`): **Passed** (exit code `0`, 0 errors, 0 warnings)
- `node node_modules/vitest/vitest.mjs run`: **Passed** — **2/2 test files, 16/16 tests passed** (`16.29s`)
  - `tests/unit/engine.test.ts`: 14 passed (`549ms`)
  - `tests/integration/workspace.test.tsx`: 2 passed (`6551ms`)
- `node node_modules/vite/bin/vite.js build`: **Passed** (`vite v6.4.6`, 2,513 modules transformed, `2m 49s`, exit code `0`)
  - `dist/index.html` `1.07 kB` | gzip `0.57 kB`
  - `dist/assets/index-ExOLrUNp.css` `44.58 kB` | gzip `8.33 kB`
  - `dist/assets/Privacy-BbJA60tf.js` `4.89 kB` | gzip `1.78 kB`
  - `dist/assets/Methodology-CJep2IKK.js` `9.76 kB` | gzip `3.15 kB`
  - `dist/assets/Workspace-DbduME4H.js` `473.72 kB` | gzip `126.75 kB`
  - `dist/assets/index-DYD2DRHm.js` `559.53 kB` | gzip `175.96 kB`
- Live preview server (`http://127.0.0.1:4173/`): Verified `HTTP 200` for `/`, `/favicon.svg`, `/logo.svg`, and `/logo-dark.svg`.
- Also earlier executed on Node.js v24.16.0 native TS runner: **15/15 passed** across all 6 sample requests and edge cases.

### Not yet executed

- `npm run test:e2e` (Playwright browser suite) — requires `npx playwright install chromium`
- Live GitHub Pages deployment — pending push to GitHub repository

## 7. Three Committed Round 3 Improvements

1. **Interactive Requirement Clarification Engine:** Allow users to enter client answers directly inside ScopeZero and automatically update requirement classifications, project briefs, and deliverables while maintaining end-to-end provenance across both the original request and follow-up answers.
2. **Requirement Conflict and Dependency Detection:** Identify contradictory requirements, incompatible constraints, missing prerequisites, and feature dependencies, accompanied by a visual requirement dependency graph.
3. **Advanced Project Readiness and Validation Engine:** Upgrade the Round 2 completeness ratio into a multidimensional weighted validation system evaluating scope completeness, functional clarity, budget clarity, timeline clarity, technical constraints, responsibilities, and acceptance criteria independently with explainable deductions and blockers.
