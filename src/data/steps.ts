export interface BuildStep {
  number: number;
  slug: string;
  route: string;
  shortLabel: string;
  title: string;
  subtitle: string;
  artifactKey: string;
  objective: string;
  deliverables: string[];
  lovablePrompt: string;
  artifactHint: string;
}

export const PROJECT_NAME = 'AI Resume Builder — Build Track';
export const TOPBAR_BRAND = 'AI Resume Builder';
export const PROJECT_NUMBER_LABEL = 'Project 3';
export const PROOF_ROUTE = '/rb/proof';
export const PROOF_LINKS_KEY = 'rb_proof_links';

export const BUILD_STEPS: BuildStep[] = [
  {
    number: 1,
    slug: '01-problem',
    route: '/rb/01-problem',
    shortLabel: 'Problem',
    title: 'Problem Definition',
    subtitle:
      'Frame the core job-seeker pain points, target persona, and measurable success criteria before designing any solution.',
    artifactKey: 'rb_step_1_artifact',
    objective:
      'Establish a focused problem brief documenting why candidates struggle with resume tailoring and ATS alignment, without jumping ahead to UI features.',
    deliverables: [
      'Target persona profile (role level, application frequency, primary tools used today)',
      'Three concrete failure modes in manual resume editing and tailoring',
      'Measurable outcome metric defining success for v1 of the product',
    ],
    lovablePrompt: `Project 3: AI Resume Builder — Step 1 of 8 (Problem)

Create a single clean Problem Definition brief screen for the AI Resume Builder build track.

Include:
1. Primary persona and job-search context
2. Top 3 validated pain points in resume writing & tailoring
3. "Before vs. After" outcome statement
4. Explicit non-goals for v1

Keep the layout calm, editorial, and text-focused (#F7F6F3 background, #111111 text, #8B0000 accent). No resume editor features yet.`,
    artifactHint: 'Upload a screenshot or brief URL proving the Step 1 Problem page is complete.',
  },
  {
    number: 2,
    slug: '02-market',
    route: '/rb/02-market',
    shortLabel: 'Market',
    title: 'Market Research',
    subtitle:
      'Audit existing resume tools, identify structural gaps, and articulate a defensible positioning thesis for this build.',
    artifactKey: 'rb_step_2_artifact',
    objective:
      'Map 4–5 comparable products across pricing, workflow friction, and ATS transparency so architectural decisions are anchored in real market gaps.',
    deliverables: [
      'Comparison matrix covering 4+ existing AI resume builders',
      'Summary of recurring user complaints (formatting drift, generic copy, lock-in)',
      'Single-paragraph differentiation statement for AI Resume Builder',
    ],
    lovablePrompt: `Project 3: AI Resume Builder — Step 2 of 8 (Market)

Add a clean Market Research view documenting the competitive landscape for AI resume builders.

Include:
1. Structured comparison table (competitor, strength, primary weakness, pricing model)
2. Top gaps uncovered across existing tools
3. Concise positioning thesis explaining what makes this build distinct

Maintain the KodNest editorial design tokens (#F7F6F3 background, #111111 text, #8B0000 accent).`,
    artifactHint: 'Upload a screenshot or link showing the Step 2 Market comparison.',
  },
  {
    number: 3,
    slug: '03-architecture',
    route: '/rb/03-architecture',
    shortLabel: 'Architecture',
    title: 'System Architecture',
    subtitle:
      'Define the high-level boundaries between the client editor, document state store, AI tailoring pipeline, and export engine.',
    artifactKey: 'rb_step_3_artifact',
    objective:
      'Establish clean system modules, data boundaries, and technology choices before decomposing into HLD and LLD specs.',
    deliverables: [
      'Layered architecture overview (UI Shell, State Store, AI Service, Export Pipeline)',
      'Primary data flow from user profile input to tailored PDF artifact',
      'Explicit boundary decisions (client-only vs. server-assisted operations)',
    ],
    lovablePrompt: `Project 3: AI Resume Builder — Step 3 of 8 (Architecture)

Create a System Architecture overview page for AI Resume Builder.

Show:
1. Core system layers and responsibilities (Frontend Shell, Schema Store, AI Prompt Layer, Print/PDF Export)
2. End-to-end data flow diagram (clean boxes and arrows, flat editorial styling)
3. Key technical trade-offs and constraints

Use strictly #F7F6F3, #111111, and #8B0000. No gradients, glass, or neon.`,
    artifactHint: 'Upload a screenshot of your architecture diagram or specification.',
  },
  {
    number: 4,
    slug: '04-hld',
    route: '/rb/04-hld',
    shortLabel: 'HLD',
    title: 'High-Level Design',
    subtitle:
      'Map major user journeys, route topology, core domain entities, and persistence boundaries across the application.',
    artifactKey: 'rb_step_4_artifact',
    objective:
      'Translate the architecture into concrete application surfaces, route contracts, and state ownership so implementation stays predictable.',
    deliverables: [
      'Route map covering builder, preview, tailoring, and export surfaces',
      'Domain entity diagram (Profile, Experience, Project, SkillGroup, ResumeDraft)',
      'Error-handling and offline/local-first persistence strategy',
    ],
    lovablePrompt: `Project 3: AI Resume Builder — Step 4 of 8 (HLD)

Document the High-Level Design (HLD) for AI Resume Builder.

Include:
1. Application route map and navigation model
2. Core domain entities and relationships
3. Persistence & autosave flow (local-first strategy + export contract)
4. Non-functional requirements (latency, accessibility, print fidelity)

Follow the flat KodNest editorial aesthetic with 8/16/24/40/64px spacing.`,
    artifactHint: 'Upload a screenshot or reference URL for the completed HLD view.',
  },
  {
    number: 5,
    slug: '05-lld',
    route: '/rb/05-lld',
    shortLabel: 'LLD',
    title: 'Low-Level Design',
    subtitle:
      'Specify TypeScript schemas, validation rules, component contracts, and deterministic ATS scoring heuristics.',
    artifactKey: 'rb_step_5_artifact',
    objective:
      'Remove ambiguity before coding by locking down field shapes, state transitions, and pure utility signatures.',
    deliverables: [
      'Canonical JSON / TypeScript schema for a resume document',
      'Component prop contracts for editor sections and live preview pane',
      'Deterministic scoring and validation rule table',
    ],
    lovablePrompt: `Project 3: AI Resume Builder — Step 5 of 8 (LLD)

Create the Low-Level Design (LLD) specification page for AI Resume Builder.

Include:
1. TypeScript interfaces for ResumeData, ExperienceItem, EducationItem, ProjectItem
2. Component hierarchy and state mutation boundaries
3. Input validation rules and ATS heuristic checklist
4. Edge cases (empty sections, long bullet text, multi-page overflow)

Keep typography serif headings + clean sans-serif body (max 720px).`,
    artifactHint: 'Upload a screenshot showing the LLD schemas and contracts.',
  },
  {
    number: 6,
    slug: '06-build',
    route: '/rb/06-build',
    shortLabel: 'Build',
    title: 'Build Implementation',
    subtitle:
      'Execute the core implementation against the approved LLD, wiring state persistence, live preview, and template structure.',
    artifactKey: 'rb_step_6_artifact',
    objective:
      'Produce the working application build inside Lovable or your repository, verifying each core slice stays aligned with Steps 1–5.',
    deliverables: [
      'Working implementation covering all scoped routes and form controls',
      'Client-side persistence verified across page reloads',
      'Clean responsive layout across desktop and narrow viewports',
    ],
    lovablePrompt: `Project 3: AI Resume Builder — Step 6 of 8 (Build)

Build the approved AI Resume Builder MVP strictly following the Steps 3–5 specs.

Requirements:
1. Clean structured editor panels backed by the defined TypeScript schema
2. Live single-column editorial preview synced to state
3. LocalStorage persistence across reloads
4. Print/PDF-ready layout rules with no visual clutter

Do not introduce gradients, glassmorphism, or decorative chrome.`,
    artifactHint: 'Upload a screenshot of the working build or paste the live build link.',
  },
  {
    number: 7,
    slug: '07-test',
    route: '/rb/07-test',
    shortLabel: 'Test',
    title: 'Verification & Testing',
    subtitle:
      'Audit edge cases, persistence integrity, keyboard navigation, and print pagination before clearing the release gate.',
    artifactKey: 'rb_step_7_artifact',
    objective:
      'Prove the built system holds up under empty states, long text, reload recovery, and responsive breakpoints.',
    deliverables: [
      'Checklist run covering empty state, reload persistence, and overflow cases',
      'Console-error and TypeScript cleanliness confirmation',
      'Screenshot evidence of verified desktop and print-preview states',
    ],
    lovablePrompt: `Project 3: AI Resume Builder — Step 7 of 8 (Test)

Create a structured Verification & Test Report for AI Resume Builder.

Verify and record pass/fail status for:
1. Fresh empty-state rendering with zero console errors
2. Data persistence after full page refresh
3. Long bullet / multi-role overflow handling in preview
4. Responsive layout checks at desktop and mobile widths
5. Print / PDF export alignment check

Keep presentation minimal and factual.`,
    artifactHint: 'Upload a screenshot of the passing test report or verification output.',
  },
  {
    number: 8,
    slug: '08-ship',
    route: '/rb/08-ship',
    shortLabel: 'Ship',
    title: 'Ship & Release',
    subtitle:
      'Deploy the verified build, confirm production links resolve cleanly, and proceed to final proof submission.',
    artifactKey: 'rb_step_8_artifact',
    objective:
      'Publish the final production deployment, check live metadata and routing, and lock the final artifact before completing /rb/proof.',
    deliverables: [
      'Production deployment live and reachable via HTTPS URL',
      'Source repository pushed with clean commit history and README',
      'Final release verification screenshot attached to Step 8',
    ],
    lovablePrompt: `Project 3: AI Resume Builder — Step 8 of 8 (Ship)

Prepare the final release checklist and deployment summary for AI Resume Builder.

Include:
1. Production deployment URL and route-fallback verification
2. Repository link and build command confirmation
3. Known limitations and next-iteration backlog
4. Final sign-off status ready for /rb/proof submission

Preserve the exact KodNest Premium design tokens.`,
    artifactHint: 'Upload a screenshot of the live deployed app or release summary.',
  },
];

export const getStepByNumber = (num: number): BuildStep | undefined =>
  BUILD_STEPS.find((s) => s.number === num);

export const getStepBySlug = (slug: string): BuildStep | undefined =>
  BUILD_STEPS.find((s) => s.slug === slug);
