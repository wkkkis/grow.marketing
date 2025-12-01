## ✅ Assessment Overview

GrowMarketing uses this repository to run a cross-discipline technical assessment. Each candidate selects (or is assigned) a role-specific brief below, completes it within **2–4 hours**, and submits a PR plus Loom walkthrough.

---

## 🧱 Global Instructions

1. **Setup**
   ```bash
   git clone https://gitlab.com/test6251748/test.git
   cd test
   git checkout -b feat/yourname
   npm install --prefix server
   npm install --prefix client
   npm run dev --prefix server
   npm run dev --prefix client
   ```
2. **Working Practices**
   - Keep credentials/env values outside source; provide `.env.example`.
   - Document assumptions, architecture choices, and how to test (README or NOTES).
   - Commit incrementally with descriptive messages.
3. **Submission Package**
   - PR against `main` listing completed requirements and outstanding risks.
   - Loom video covering the workflows, tests, and any known gaps.
   - Attach supporting artifacts (design links, test exports, pipeline logs, etc.).

---

## 🚀 Role-Based Requirements

#### 1. Full Stack Engineer

- Display the logged-in user’s current time zone in the top navigation (backend or browser sourced).
- Upgrade the “Create New Employee” form with inline validation, per-field error copy, and disabled submit until valid.
- Implement “Add Client” and “Edit Client” modals that persist data through the Express/Mongo API and keep frontend state (Redux or equivalent) in sync.
- Provide at least one API test (Jest/Supertest) and one UI smoke test (Cypress/Playwright) for the new flows.

#### 2. Backend Engineer

- Extend `server/routes` and controllers to support client create/update operations with schema validation and informative error handling.
- Enhance relevant Mongoose models (indexes, defaults, hooks) and add logging/auditing middleware.
- Supply automated tests for success and failure paths plus a seed script or Postman collection reviewers can run.

#### 3. Frontend Engineer

- Refresh the top bar UI to include the time zone badge and responsive styling.
- Refactor the employee form into reusable input components with inline validation feedback.
- Build Add/Edit Client modals with optimistic UI, loading states, and graceful failure messaging.
- Add component tests or Storybook stories and include an accessibility check summary (axe/Lighthouse).

#### 4. DevOps Engineer

- Write Dockerfiles for `server`, `client`, and Mongo, and orchestrate them via `docker-compose.yml`.
- Create a GitHub Actions workflow that lints, tests, builds, and publishes docker images or build artifacts.
- Document environment variable management, health checks, and include evidence of a successful pipeline run.

#### 5. QA Engineer

- Produce a test plan covering time zone display, employee form validation, and client CRUD flows with expected vs actual results.
- Automate critical UI scenarios (Cypress/Playwright) and API validations (Postman/Newman or supertest).
- Deliver a sample bug/observation report plus coverage metrics or risk notes.

#### 6. Blockchain Engineer

- Design a mock integrity layer that hashes each created client record (simulating an on-chain write) and stores the hash history.
- Expose an endpoint to fetch those hashes and visualize them in the client panel or modal.
- Provide a lightweight Solidity (or pseudo-code) contract spec explaining how a real chain integration would work.

#### 7. UX/UI Designer

- Audit current screens, then deliver updated flows for the top bar, employee form, and client management modals (desktop + mobile).
- Include annotated Figma (or similar) frames detailing interaction states, accessibility considerations, and design tokens.
- Provide export-ready assets and a short rationale aligning the redesign with GrowMarketing’s brand.

---
