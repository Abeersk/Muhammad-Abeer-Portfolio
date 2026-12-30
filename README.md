# Muhammad Abeer — Agentic AI Engineer Portfolio

A production-ready single-page portfolio for **Muhammad Abeer**, Full-Stack Agentic AI Engineer, built with Next.js (App Router), TypeScript, Tailwind CSS, shadcn/ui, Motion, Lucide React, React Hook Form + Zod, and Resend.

The portfolio started from local design references that remain unchanged in the local workspace only: they are gitignored, excluded from GitHub publication and deployment, and not served by the app. All editable content is centralized in typed files under `data/`.

The site builds and runs without any secrets or external services. Owner-supplied inputs that are not yet available (verified certifications, some project URLs, live Resend credentials) are handled truthfully through hidden actions, labelled fallbacks, or documented manual configuration — never fabricated.

---

## Overview

- **Single-page experience** with fixed glass header (which deepens its background/blur on scroll), scroll progress, typing hero headline, background data streams, and sections: Hero, About, Services, Projects, AI Automation Playground (including Business Solutions Discovery), MCP Simulator, Skills, Experience, Contact, Footer.
- **Interactive orchestration demo:** the hero card renders a 12-node "Interactive Digital Nervous System" flowchart with automatic cycling, Yes/No tool-branch switching, sequential trace passes, SVG pulse packets, node inspection, and transport controls.
- **AI Automation Playground:** three sample-data automation scenarios (Email, Knowledge, Inventory), a five-stage Business Solutions Discovery flow, a three-step Business Solutions Explorer dialog, and one temporary personalized simulation that can be transferred into the existing Contact form.
- **Simulated/illustrative by design:** the orchestration map, AI Automation Playground scenarios/personalized previews, MCP Simulator, project workflows, and RAG sample are clearly labelled demonstrations. No live agents, LLMs, MCP servers, or vector databases run from the browser; the Explorer's recommendations come from a local deterministic rule engine.
- **Production concerns built in:** typed content, Server Components by default, accessible dialogs and controls, reduced-motion support, off-screen/tab-hidden animation suspension, timer cleanup, SEO assets, security headers, and automated unit/component tests.

---

## Features

- **Hero & Interactive Digital Nervous System**
  - 760×400 SVG flowchart with 12 nodes (A–L), 12 edges, branch labels, radial core aura, core rings, and ambient data packets (J→C, L→C, K→I).
  - Branch toggle: **Tool: Yes (MCP)** runs the 9-step path A→B→C→D→E→F→G→I→H; **Tool: No (Direct)** runs the 5-step path A→B→C→D→H.
  - Auto-cycle every 2200 ms when in view; sequential **Trace Data Flow** / **Replay** passes at 680 ms per step (320 ms under reduced motion) with trace packets, overlapping edge pulses, trace-step pills, and inspector updates.
  - Click or keyboard-select (`Tab`, `Enter`/`Space`) any node to stop auto-cycle and inspect it; hover inspects after manual override.
  - **Pause/Resume** freezes state and CSS animations and clears packets/pulses; off-screen and hidden-tab states suspend timers and restore on return.
  - Reduced motion starts paused with no ambient SMIL, packets, or pulses; explicit traces settle paused with all pills marked done.
- **AI Automation Playground** (placed after Projects and before the MCP Simulator)
  - Standard scenarios: **Email Automation** (incoming email → intent classification → information extraction → response generation → draft ready for review), **AI Knowledge Assistant** (question → knowledge retrieval → context selection → grounded response with sample references), and **Smart Inventory** (inventory data → expiry and stock analysis with deterministic rules only, no AI model → risk detection → restock recommendations and alerts).
  - Each scenario shows sample input, an animated processing core with connections/particles, an execution timeline, progress, and a structured sample result. Controls: **Run Automation**, **Replay**, and **Reset**. A single subtle intro runs once when first scrolled into view; playback pauses off-screen and when the tab is hidden, and timers clean up on switch/unmount.
  - **Business Solutions Discovery** sits directly below the tabs: five compact stages (Understand the Problem → Explore Solutions → Design the Workflow → Build & Integrate → Continuously Improve) with icons, connecting lines, sequential auto-advance, hover/focus/click explanations, and the **Explore Solutions for Your Business ↗** CTA.
  - **Business Solutions Explorer** dialog (opened by the CTA or the **+ Your Business** tab): Step 1 chooses one of 11 industries (including Other / Custom Business with a free-text field) plus an optional business name; Step 2 selects contextual challenges from 14 cards plus an optional workflow description; Step 3 shows practical recommendations (problem, how it works, what can be automated, human approval points, potential benefits, relevant technologies, proposed workflow and a sample output) or an honest discovery-first path when AI is not the right fit. Back/Edit/Close navigation keeps state; each open is fresh or prefilled from existing requirements.
  - **Personalized preview:** **Preview My Automation ↗** closes the dialog, scrolls to the Playground, and creates exactly one temporary tab (e.g. `My E-commerce`) that is auto-selected and auto-run with a customized workflow, recommended architecture, example output, potential improvements, approval checkpoints, and **Replay Simulation** / **Edit Requirements** / **Discuss My Business ↗** controls. Closing the tab removes it. State lives only in React memory (no `localStorage`) and resets on refresh.
  - **Contact integration:** **Discuss My Business ↗** scrolls to the existing Contact section, briefly highlights it, renders a **✦ YOUR BUSINESS REQUIREMENTS** summary card above the form (Industry, Challenges, Suggested Solution, Proposed Workflow, Edit Requirements / Remove), and pre-fills a professional message only when the message field is empty or still holds the last auto-generated text. Manually entered text is never overwritten; a Keep My Message / Use Suggested Message choice appears on conflict. Name and email are never touched. The structured business context is sent with the existing `/api/contact` request and appended to the email when present. Direct Contact visits without Playground interaction are unchanged.
- **MCP Simulator** — four illustrative scenarios (`spec`, `mcp`, `rag`, `error`), five workflow stages, staged console logs, request/response JSON panels, runtime counter, success/error states, Recover & Retry, Replay, and Reset.
- **Projects explorer** — combined category + text search, four project cards (`Book-PAI`, `Hackathon 3`, `Autonomous-FTEs`, `MCP Server Engineering`), accessible case-study dialogs, project-specific layered/circuit/conceptual-MCP workflow visualizations, and the Book-PAI RAG Knowledge Universe sample (57 dots, 3 clusters, deterministic simulated retrieval). The concise MCP Server Engineering case study presents an in-development Cloudflare Workers MCP server with only implemented capabilities, an interactive architecture flowchart with Replay Flow, a one-line Panaversity curriculum attribution, and the GitHub link.
- **Skills explorer** — Overview and Connected views with synchronized tier filters (`all`, `core`, `familiar`, `learning`), 6 domains, 35 skills, and an inspector.
- **About, Services, Experience** — story-driven About section with a career-direction card and animated compass, service cards, timeline with a subtle looping blue → indigo → purple energy pulse that illuminates each dot in turn (pauses off-screen and when the tab is hidden, and is disabled for reduced motion), and quote/signature.
- **Conditional Certifications** — section and nav link appear only after verified credential entries are added to `data/certifications.ts`.
- **Résumé dialog** — shared accessible Quick Résumé Summary dialog from the header, mobile menu, and hero. It shows Muhammad Abeer's role, location, availability, exact summary, core expertise, selected projects linked to the existing case studies, education/training, and career focus with the Forward Deployed Engineering career-interest note. Desktop is capped at `85dvh` with a themed thin internal scrollbar, sticky footer actions, restored focus, Escape support, and scroll reset on reopen; mobile uses a full-screen safe-area-aware sheet. **Discuss a Role ↗** closes the dialog and smoothly moves to Contact with an editable, conflict-safe prefill; **Download Resume ↓** downloads the existing `public/Muhammad_Abeer_Resume.pdf` only when the file is present. The hero keeps **Explore Case Studies** and **Preview Resume** without a standalone PDF button.
- **Contact** — client + server Zod validation, React Hook Form, honeypot, best-effort in-memory rate limiting, Resend delivery through a server-only route to a private recipient inbox, and generic error codes. No email address is exposed in the Contact UI.
- **Chrome & micro-interactions** — scroll-spy navigation, mobile menu with Escape/outside click, reading progress, back-to-top, typing headline, toasts, and background hero streams.
- **Accessibility, SEO, performance** — keyboard support and focus management, reduced-motion handling, axe-reviewed states, metadata/canonical, generated OG image, favicon, robots, sitemap, Person JSON-LD, self-hosted fonts, local icons, and security headers.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16.5.3 (App Router, Cache Components) |
| UI runtime | React 19.3.1, TypeScript 5 (strict) |
| Styling | Tailwind CSS 4.3.3, CSS Modules, shadcn/ui + Radix primitives |
| Animation | Motion (Framer Motion), CSS animations, SVG SMIL packets |
| Icons | Lucide React + local brand SVGs |
| Forms & validation | React Hook Form, Zod |
| Email | Resend SDK (server-only) |
| Notifications | Sonner |
| Unit/component tests | Vitest 5, jsdom, React Testing Library, jest-dom |
| Browser/E2E tooling | Playwright + `@axe-core/playwright` (config included; no committed specs) |
| Deployment target | Vercel |

---

## Architecture

### Rendering model
- **Server Components by default.** Section wrappers and static content render on the server; small Client Component islands own interactivity.
- **Client islands** include the Digital Nervous System (`AgentCoreMap` + `useAgentTrace`), MCP Simulator (`SimulatorPanel` + `useSimulator`), projects explorer/dialog/visualizations/RAG universe, skills explorer, contact form, resume dialog provider, mobile menu, scroll progress/back-to-top, typing headline, hero streams, reveal animations, and copy buttons.
- `app/page.tsx` composes the sections in the original order. `HeroSection` embeds the orchestration card.

### Digital Nervous System
- `data/agent-core.ts` owns topology, inspector copy, branch sequences, ambient packets, labels, and timing constants.
- `components/features/agent-core/useAgentTrace.ts` is the single state machine: branch, trace sequence, current step, status, inspector selection, pause/manual/tracing flags, active edge pulse list, packet triggers, inspector-swap delay, auto-cycle interval, trace timers, in-view observer, document visibility, live reduced-motion subscription, and unmount cleanup.
- `AgentCoreMap.tsx` renders the SVG/controls and mirrors the reference's DOM ids and state classes (`is-active`, `is-current`, `is-done`, `is-highlighted`, `is-dimmed`, `pulse-edge`, `is-paused`, etc.).
- `agent-core.module.css` provides scoped styles, paused animation state, inspector transitions, pill states, and reduced-motion overrides.

### Content and data layer
- All copy, links, scenarios, project content, skills, and orchestration data live in typed files under `data/` and are typed from `types/portfolio.ts` (playground types live in `types/automation.ts`).
- Pure helpers live in `lib/` (validation, email text/HTML, site URL, social-link filtering, resume/certification asset checks, structured data, rate limiting, clipboard, and the local business recommendation engine in `lib/business-recommendations.ts`).

### AI Automation Playground and Business Solutions Explorer
- `data/automation-playground.ts` owns section copy, the three standard scenarios, the five discovery stages, and playback timings; `data/business-solutions.ts` owns the 11 industries, 14 challenges, solution templates, and explorer copy.
- `lib/business-recommendations.ts` is a dependency-free, deterministic rule engine: it validates and orders selections contextually, resolves industry/challenge template tokens, picks a practical solution combination (or a discovery-first recommendation for custom-only problems), builds the personalized scenario, and derives the contact summary, message, and structured payload. It never calls an external API.
- `AutomationProvider.tsx` (mounted in `app/layout.tsx`) holds shared in-memory client state: active tab, the single personalized scenario, Explorer open/session/draft, contact attachment, and highlight token. `ContactSection` and `ContactForm` work standalone through an optional context hook.
- `useAutomationPlayback.ts` drives the step cadence (`AUTOMATION_STEP_MS = 900`), auto-intro when the stage first enters the viewport, auto-run for personalized previews, visibility/in-view suspension, live reduced-motion handling (explicit runs complete instantly without timers), and timer cleanup.
- `BusinessSolutionsModal.tsx` uses the shared Radix/shadcn Dialog primitives, traps focus, closes on Escape/backdrop, restores focus to the opener, and remounts its form body per open so each session starts clean or prefilled.

### Contact pipeline
- `ContactForm.tsx` validates with the shared Zod schema and posts JSON to `POST /api/contact`.
- `app/api/contact/route.ts` runs server-side on Node.js, re-validates, enforces best-effort per-IP rate limiting (`lib/contact-rate-limit.ts`), checks configuration (`lib/env.ts`), and sends mail through `lib/email.ts` using Resend.
- When the visitor transfers business requirements from the Playground, the form adds an optional validated `business` object to the same JSON payload; `lib/email.ts` appends a plain-text/HTML business requirements section only when it is present. Existing submissions without it are unchanged.
- The client receives only generic result codes (`invalid_input`, `rate_limited`, `not_configured`, `send_failed`, or `ok`), never secrets or the destination address.

### Styling, fonts, SEO, security
- Design tokens and reference-derived globals live in `app/globals.css`; Inter, Fira Code, and Reenie Beanie are self-hosted via `next/font`.
- `app/layout.tsx` wires metadata; `app/opengraph-image.tsx`, `app/icon.png`, `app/robots.ts`, `app/sitemap.ts`, and `components/seo/JsonLd.tsx` provide static SEO assets using `SITE_URL` (with Vercel/localhost fallbacks).
- `next.config.ts` sets `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`, `Permissions-Policy`, and disables `X-Powered-By`.

---

## Project Structure

```text
.
├─ app/
│  ├─ api/contact/route.ts        # Server-side contact endpoint (Resend)
│  ├─ globals.css                 # Tailwind v4 tokens + reference global styles
│  ├─ layout.tsx / page.tsx       # Root layout/metadata + single-page composition
│  ├─ opengraph-image.tsx         # Generated 1200×630 social card
│  ├─ icon.png                    # Favicon
│  └─ robots.ts / sitemap.ts      # SEO routes
├─ components/
│  ├─ features/
│  │  ├─ agent-core/              # Digital Nervous System flowchart + state machine
│  │  ├─ playground/              # AI Automation Playground, Explorer, discovery, contact bridge
│  │  ├─ simulator/               # MCP Simulator UI + hook
│  │  ├─ experience/              # Education timeline with animated energy-flow pulse
│  │  ├─ projects/                # Explorer, dialogs, flow visuals, RAG universe
│  │  ├─ skills/                  # Overview/Connected views + filters
│  │  ├─ contact/                 # Contact form island
│  │  ├─ resume/                  # Shared résumé dialog provider/trigger
│  │  └─ certifications/          # Conditional grid + certificate preview dialog
│  ├─ layout/                     # Header, mobile menu, footer, progress, sections
│  ├─ sections/                   # Server-rendered portfolio sections
│  ├─ shared/                     # Reveal, typing, hero streams, brand/copy helpers
│  ├─ seo/JsonLd.tsx
│  └─ ui/                         # Styled shadcn/Radix primitives
├─ data/                          # Typed editable portfolio content
├─ hooks/                         # Reduced motion, visibility, in-view, typing, scroll-spy
├─ lib/                           # Pure helpers, validation, email, asset + SEO utilities
├─ public/                        # Local assets (résumé, certificates, images)
├─ tests/
│  ├─ unit/                       # Data/logic/route tests
│  ├─ component/                  # React Testing Library tests
│  ├─ setup.ts / stubs/           # Test bootstrap (server-only stub)
├─ types/portfolio.ts             # Shared TypeScript data model
├─ types/automation.ts            # Playground, Explorer, personalized scenario, contact attachment types
├─ next.config.ts / vitest.config.mts / playwright.config.ts
├─ .env.example / .gitignore
└─ README.md
```

Local-only design references, internal planning files, real `.env*` files, and generated caches are gitignored and are not required to build, test, or run the portfolio.

---

## Installation

### Prerequisites
- Node.js **20.9+** (required by Next.js 16; current LTS recommended)
- npm

### Local setup

```bash
npm ci
cp .env.example .env.local   # optional for local dev; fill in values as needed
npm run dev
```

Open `http://localhost:3000`.

`npm ci` installs the exact dependency versions from `package-lock.json`; use `npm install` only when intentionally updating dependencies.

### Scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Start Next.js dev server |
| `npm run build` | Create optimized production build |
| `npm run start` | Serve the production build |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | Run `tsc --noEmit` |
| `npm run test` | Run Vitest unit + component suite once |
| `npm run test:watch` | Run Vitest in watch mode |
| `npm run test:e2e` | Run Playwright config (requires specs in `tests/e2e/` and browser binaries) |

---

## Environment Variables

Copy `.env.example` to `.env.local` for local development, or add the same variables in Vercel Project Settings. Never commit real secrets. Server-only values must not use the `NEXT_PUBLIC_` prefix.

| Variable | Required for | Purpose / notes |
|---|---|---|
| `SITE_URL` | Production SEO | Absolute production origin, e.g. `https://your-domain.com` (no trailing path). Used for metadata, canonical, Open Graph, JSON-LD, `robots.txt`, and `sitemap.xml`. Falls back to the Vercel production/deployment URL, then `http://localhost:3000`. |
| `RESEND_API_KEY` | Live contact form | Server-only Resend API key used by `lib/email.ts`. Required with the other two Resend variables for live delivery. |
| `CONTACT_TO_EMAIL` | Live contact form | Required destination inbox for contact notifications. Must be a valid email address; never returned by the API or rendered in the UI. |
| `CONTACT_FROM_EMAIL` | Live contact form | Required verified Resend sender, e.g. `Portfolio Contact <contact@your-domain.com>`, on a domain verified in Resend. |

All three Resend variables are required together for live delivery and remain server-only. If any is missing or malformed, `POST /api/contact` returns `503 {"ok":false,"code":"not_configured"}` and the UI preserves input with accessible retry guidance. The contact form is the only integration that reads environment variables. No database or other third-party service is required.

### Resend sender-domain verification

1. In the Resend dashboard, open **Domains → Add Domain** and enter the domain used by `CONTACT_FROM_EMAIL`.
2. Add the DNS records Resend provides (SPF and DKIM required; DMARC recommended).
3. Wait until Resend marks the domain **Verified**; sends from unverified domains are rejected.
4. Set `CONTACT_FROM_EMAIL` to an address on that domain and set `CONTACT_TO_EMAIL` to the destination inbox that should receive contact notifications. Visitor emails are sent as `replyTo`.

For quick local testing before domain verification, Resend's `onboarding@resend.dev` generally only delivers to your own Resend account address. Failure details are logged server-side without exposing the API key or destination address; visitors see a generic error with accessible retry guidance.

---

## Content Customization

All editable content lives in `data/`. Update these typed files rather than components:

| File | Controls |
|---|---|
| `data/site.ts` | Site name, URL fallbacks, global metadata defaults |
| `data/profile.ts` | Name, role, bio, optional public email, social links, résumé summary/availability/core expertise/selected projects/education/career focus/PDF path |
| `data/hero.ts` | Hero eyebrow, typed role phrases, copy, CTAs, status badges, portrait image path and alt text |
| `data/about.ts` | About copy, info cards, learning chips, career-direction card |
| `data/services.ts` | Service cards, icons, descriptions |
| `data/projects.ts` | Project cards, filters, tech, case studies, workflow steps, verified URLs |
| `data/automation-playground.ts` | Playground copy, standard scenarios, discovery stages, playback constants |
| `data/business-solutions.ts` | Industries, challenges, recommendation templates, Explorer copy and labels |
| `data/simulator.ts` | MCP Simulator scenarios, logs, and JSON payloads |
| `data/agent-core.ts` | Orchestration node/edge topology, inspector copy, branch sequences, labels, timings |
| `data/skills.ts` | 6 skill domains, 35 skills, tiers, accents/icons |
| `data/experience.ts` | Experience timeline and quote/signature |
| `data/certifications.ts` | Verified credential entries (empty by default) |
| `data/contact.ts` | Contact section intro, location, labels, fallback copy |
| `data/navigation.ts` | Header/nav links and section visibility |

### Owner-supplied inputs

These items are **never fabricated**. Until supplied, the UI hides incomplete actions or shows clearly labelled fallbacks.

#### 1. Résumé preview and PDF
| What | Where | Behavior when missing |
|---|---|---|
| Summary, expertise, projects, education, and career focus | `data/profile.ts` → `profile.resume` fields | Confirmed résumé preview details are always available in the Quick Résumé Summary dialog. |
| PDF file | Place the real PDF at `public/Muhammad_Abeer_Resume.pdf` (or update `profile.resume.pdfPath` to another `/…` path under `public/`) | The dialog **Download Resume** action is hidden when the file is absent. The summary dialog remains available, shows the expected file path, and points visitors to the Contact section. |

Notes:
- `profile.resume.pdfPath` must start with `/`, point inside `public/`, and end in `.pdf`.
- Availability is checked server-side in `lib/resume.ts`; no client `HEAD` request or dead download link is used.
- The owner-supplied PDF is present at `public/Muhammad_Abeer_Resume.pdf`.

#### 2. Certifications and credential verification
Edit `data/certifications.ts` → `certifications`. The array is intentionally empty by default because no credentials are confirmed yet. Add an entry **only after the owner confirms it is real**:

| Field | Required | Notes |
|---|---|---|
| `id` | Yes | Unique stable identifier. |
| `title` | Yes | Official credential name. |
| `issuer` | Yes | Issuing organization. |
| `status` | Yes | `"issued"` or `"in-progress"`. |
| `completionDate` | Required for `"issued"`; optional for `"in-progress"` | Real display date (e.g. `"March 2026"`) or `null`. Never invent dates. |
| `credentialId` | Optional | Shown only when supplied. |
| `verificationUrl` | Optional | Real public HTTPS verification URL. Only valid `https://` URLs render as verify links. |
| `assetPath` | Optional | Local file under `public/`, e.g. `"/certificates/agentic-ai.webp"` or `"/certificates/agentic-ai.pdf"`. |
| `assetAlt` | Recommended with an asset | Meaningful description of the certificate image. |
| `verified` | Yes | Set `true` only after owner confirmation; unverified entries stay hidden. |

- Put certificate assets in `public/certificates/`.
- Supported image formats (`.png`, `.jpg`, `.jpeg`, `.webp`, `.avif`, `.gif`) show a preview dialog; `.pdf` opens in a new tab.
- Incomplete/unverified entries are filtered out in `lib/certifications.ts`. When none are publishable, the entire Certifications section and nav link are omitted automatically; adding a verified entry enables both. Optional helper copy is `certificationsContent.description` (hidden while `null`).

#### 3. Social links and email
Edit `data/profile.ts` → `profile.socials` and `profile.email`.
- External URLs must be valid `https://` URLs; a showcase email (optional) must be a valid `mailto:` address. Missing, malformed, or insecure `http://` entries are hidden by `lib/social-links.ts`.
- External links (including GitHub, LinkedIn, and Upwork) open in a new tab with `rel="noopener noreferrer"`; optional email links stay in the same tab.
- Confirmed targets currently configured: GitHub `https://github.com/Abeersk`, LinkedIn `https://www.linkedin.com/in/abeer-shaikh-431087381/`, Upwork `https://www.upwork.com/freelancers/~01716ff38f28964733?mp_source=share`. No X/Twitter link is present.
- `profile.email` is intentionally `null` for now, so no email address or copy button is displayed. When a showcase email is ready, set `profile.email` to expose the Contact email row and direct-email controls again.
- Contact form delivery does not use `profile.email`; it sends server-side through Resend to the required `CONTACT_TO_EMAIL` inbox.

#### 4. Other owner-supplied assets
- **Portrait:** the hero currently shows the branded monogram placeholder in full color. The owner-supplied developer portrait is stored at `public/images/hero-portrait.png` and configured in `data/hero.ts` → `heroContent.portrait.image`; set `portrait.display` to `"image"` to switch to it (the image branch shows grayscale by default and reveals color on hover).
- **Project screenshots:** replace labelled conceptual previews with local images under `public/images/`.
- **Project repository/demo URLs:** verified repository URLs are configured in `data/projects.ts` for `MCP Server Engineering` (`https://github.com/Abeersk/learn-mcp`) alongside the existing verified links for Book-PAI and Hackathon 3. Add verified URLs for Autonomous-FTEs when supplied; pending non-link labels remain until then. `MCP Server Engineering` has no demo URL configured because no deployed demo is claimed.

### Local asset layout

```text
public/
├─ Muhammad_Abeer_Resume.pdf   # owner-supplied résumé (present; download enabled)
├─ certificates/               # owner-supplied certificate images/PDFs
└─ images/
   └─ hero-portrait.png        # owner-supplied developer portrait
```

---

## Simulated and Illustrative Demonstrations (Limitations)

- **Interactive Digital Nervous System (hero):** purely illustrative. Nodes, packets, traces, "MCP" branch, and inspector copy are static data; no agents, tools, network calls, or live execution occur. The hero card carries an "Illustrative workflow" badge and explanatory hint. SVG packets use SMIL and are omitted when paused, off-screen, tab-hidden, or reduced motion is active.
- **MCP Simulator:** all four scenarios (`spec`, `mcp`, `rag`, `error`) replay pre-written logs and JSON payloads on fixed timers. Runtime is measured locally, not a real service latency. Error states and "Recover & Retry" are simulated. Off-screen/tab-hidden time is excluded from the simulated active run.
- **AI Automation Playground & personalized previews:** all inputs, workflow stages, outputs, metrics, and approval checkpoints are labelled sample-data demonstrations generated locally. No email is sent, no knowledge base is queried, no inventory system is connected, and no AI model is called. The personalized tab exists only in React state and disappears on refresh; the local rule engine suggests plausible options but is not a substitute for a real discovery process.
- **Business Solutions Explorer:** recommendations are deterministic rule-based suggestions built from local templates. Custom or unusual challenges deliberately return a discovery-first workflow rather than forcing an AI recommendation. Nothing is saved or sent until the visitor submits the existing Contact form.
- **Project workflows & RAG Knowledge Universe:** conceptual visualizations based on each project description, labelled as such. The MCP Server Engineering diagram is a conceptual walkthrough of the implemented request flow with sequential highlights and Replay Flow; it is not the interactive MCP Workflow Lab and makes no live server call. The Book-PAI retrieval sample is deterministic illustrative content, not embedding search or a live model response.
- **Contact delivery:** works for real only when Resend env vars and a verified sender domain are configured. Rate limiting is best-effort and in-memory, so on serverless hosts each warm instance has its own window — add platform/WAF rate limiting for stronger protection. Without configuration the UI preserves input and shows accessible retry guidance.
- **Live integrations absent by design:** no database, authentication, CMS, live LLM calls, live MCP servers, or live vector database are included.
- **Reference files:** `reference.html` and `orchestrator-reference.html.html` are local-only development references; they are gitignored, excluded from GitHub publication and deployment, and not served by the app.

---

## Testing and Quality Checks

```bash
npm run lint
npm run typecheck
npm run test
npm run build
npm run start -- -p 3200   # then run browser checks against http://127.0.0.1:3200
```

Current automated suite: **24 Vitest files / 165 tests** covering:
- **Unit:** data invariants (orchestration topology/copy/timings, playground scenarios, business industries/challenges, project data, skills counts, simulator data), the local business recommendation engine (validation, contextual ordering, recommendations, discovery mode, template rendering, personalized scenario, contact message/summary/context), contact schema/email/route (mocked Resend, including business context), rate limiter, SEO metadata/site URL, portfolio assets and local links.
- **Component:** Agent Core state machine (auto-cycle, branch traces, overlapping pulses, manual/hover/keyboard inspection, Pause/Resume, Replay, Trace Data Flow, reduced motion incl. live changes, off-screen/hidden suspension, unmount timer cleanup), AI Automation Playground (standard scenarios, roving tabs, auto-intro, Play/Replay/Reset, off-screen/hidden pause, tab-switch cleanup, reduced motion incl. live changes, Business Discovery stages/auto-advance/CTA), Business Solutions Explorer and personalized preview (11 industries, 14 challenges, validation, custom/discovery path, temporary single tab, auto-run cadence, tab preservation, Edit in place, close/remove, Escape + focus restore, no web storage), Contact bridge (prefill, manual-entry protection and Keep/Use Suggested choice, Remove, Edit Requirements, structured submission payload, success cleanup, direct-contact unchanged), MCP Simulator, skills synchronization, projects filter/search/dialog, contact form states, résumé dialog behavior, certifications, social links.

### Browser checks
- Final QA used standalone Playwright + `@axe-core/playwright` scripts (kept outside the repository) against the local production build with system Chrome. Runs covered desktop (1440×900), tablet (768px) and mobile (390×844) layouts; all sections, dialogs, simulator, skills, orchestration states; reduced motion and live preference switching; off-screen/tab-hidden suspension; console-error checks; and axe scans of 31 states (0 violations).
- **AI Automation Playground + Explorer + Contact bridge browser audit:** desktop (1440×900), tablet (768×1024), touch mobile (390×844) and reduced-motion contexts exercised the full flow — standard tabs with auto-intro/Run/Replay/Reset, Business Discovery stages, Explorer validation/steps/Preview, single personalized tab with auto-run, tab switching, Replay, Edit prefill + Escape focus restore, Discuss My Business scroll/highlight/summary/prefill/Remove — with no page horizontal overflow at any width, no console errors or warnings, and 0 axe violations across 9 scanned states (desktop playground complete, Explorer steps 1–3, personalized complete, Contact summary; mobile Explorer steps 1 and 3; reduced-motion personalized complete). Audit findings fixed: low-contrast micro-labels raised from `text-gray-500` to `text-gray-400`, the personalized tab close button moved outside the `tablist` (with `display: contents` on the tablist to keep the wrapping pill layout), and the stage visibility threshold lowered to 0 so tall stacked mobile/preview panels resume auto-run correctly after scrolling into view.
- `playwright.config.ts` is configured for Chromium against `tests/e2e`, and `npm run test:e2e` is available, but **no `tests/e2e` specs or Playwright browser binaries are committed/installed** in this workspace. To add E2E coverage: create specs under `tests/e2e/`, run `npx playwright install chromium`, then `npm run test:e2e`.
- Manual pre-launch checks still recommended: 320/360/390/768/1024/1280/1440px widths, keyboard-only pass, screen-reader smoke test, and Lighthouse against the deployed URL.

### Accessibility & performance practices
- Semantic landmarks/headings, skip link, visible focus rings, labelled forms with inline errors, focus-trapped dialogs with focus restore, mobile menu Escape/outside click, `aria-pressed` toggles, live regions reserved for meaningful state changes.
- `prefers-reduced-motion` honored in CSS and JS (live subscription where timers/animations run); animations/timers pause off-screen or when the tab is hidden; observers/listeners/timers are cleaned up on unmount.
- Self-hosted fonts, local icons/SVGs, no CDN dependencies or hotlinked images; generated OG image; JSON-LD built only from confirmed profile fields.

---

## Deployment (Vercel)

The local Git repository is initialized on `main` with `origin` pointing to the GitHub remote, but no commit, push, or deployment has been made yet. To publish (after approval):

1. **Pre-push hygiene**
   - Confirm `.env.local` and other real `.env*` files are untracked (`.gitignore` ignores `.env*` except the safe `.env.example` template, plus `.next/`, `node_modules/`, logs, generated caches, coverage, `*.tsbuildinfo`, `next-env.d.ts`, Playwright reports, internal planning docs, and `.vercel`).
   - Confirm the local-only design reference files (`reference.html`, `orchestrator-reference.html`, `orchestrator-reference.html.html`) and internal planning docs remain ignored and unmodified.
   - Verify no real secrets are staged; only `.env.example` placeholders belong in Git.
   - Remove generated `tsconfig.tsbuildinfo` if present.
2. **Commit and push** (after approval)
   ```bash
   git add .
   git commit -m "Initial portfolio commit"
   git push -u origin main
   ```
3. **Import in Vercel** — Framework Preset: Next.js; default `npm run build`; Node.js 20.9+ (current LTS).
4. **Add environment variables** in Vercel → Project Settings → Environment Variables (Production, and Preview if desired):
   - `SITE_URL` — final HTTPS origin (e.g. `https://your-domain.com`, no path).
   - `RESEND_API_KEY`, `CONTACT_TO_EMAIL`, `CONTACT_FROM_EMAIL` — required for live contact delivery (server-only).
5. **Post-deploy verification**
   - `GET /`, `/robots.txt`, `/sitemap.xml`, `/opengraph-image`, and `/icon.png` return 200 with production-domain URLs.
   - Canonical, Open Graph/Twitter image, and Person JSON-LD show correct production URLs in page source or a social preview debugger.
   - Submit the contact form once and confirm delivery to the private recipient inbox; verify invalid input, missing-config, and mocked failure states show accessible feedback without exposing any email address.
   - Run keyboard-only, screen-reader smoke, axe, and Lighthouse checks against the deployed URL; verify 320–1440px widths have no horizontal overflow.
6. **Operational note:** contact rate limiting is in-memory per warm serverless instance; add Vercel WAF or platform rate limiting for stronger protection. Owner assets still pending (verified certifications, remaining project URLs) should be added before or after launch as they become available.
