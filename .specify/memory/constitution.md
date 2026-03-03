<!--
  ═══════════════════════════════════════════════════
  SYNC IMPACT REPORT
  ═══════════════════════════════════════════════════
  Version change: 1.6.1 → 1.6.2 (PATCH — scope exceptions for single-resource API docs and single-feature ADR storage)

  Modified principles:
    IX.  Living Documentation (added two scope exceptions)

  Added principles: None

  Removed principles: None

  Template compatibility:
    ✅ All templates remain compatible — scope exceptions are additive
       and do not alter structural requirements.

  Follow-up TODOs: None
  ═══════════════════════════════════════════════════
-->

# Todo App Constitution

## Core Principles

### I. User-Centered Features

- Every feature MUST directly address a clearly identified user need backed by a scenario or user story.
- Speculative features — those without a documented user need — MUST NOT be added to any backlog or implementation plan.
- Feature proposals MUST include at least one concrete user scenario demonstrating the need.

### II. Incremental Development

- All changes MUST be small, testable, and independently verifiable.
- No pull request or changeset may introduce more than one logical change at a time.
- Large, unreviewed changes MUST be rejected; every change MUST pass review before merge.
- Each increment MUST leave the system in a working, deployable state.

### III. Spec Before Code

- No implementation work is permitted without a written specification that has been reviewed and approved.
- Specifications MUST be created using the `/speckit.specify` workflow and stored under `specs/`.
- Implementation tasks MUST trace back to an approved specification.

### IV. Test-Driven Development (TDD)

- All features MUST follow the Red → Green → Refactor cycle.
- Tests MUST be written and confirmed to fail before any implementation code is written.
- Implementation MUST produce the minimal code required to pass the failing tests.
- Refactoring MUST NOT change observable behavior; existing tests MUST continue to pass.

### V. Adherence to Design Principles

- All code MUST follow established design principles (e.g., SOLID where applicable) and language-specific best practices.
- Code reviews MUST evaluate adherence to design principles as a gate for approval.
- Deviations from established patterns MUST be documented with justification in the relevant specification or plan.

### VI. Accessibility First

- All user-facing features MUST conform to WCAG 2.1 Level AA success criteria at minimum.
- Semantic HTML MUST be used for all UI elements; ARIA attributes are permitted only when native semantics are insufficient.
- Every interactive element MUST be fully operable via keyboard alone, with a visible focus indicator.
- Color MUST NOT be the sole means of conveying information; text contrast ratios MUST meet or exceed 4.5:1 for normal text and 3:1 for large text.
- Specifications MUST include at least one accessibility-focused acceptance scenario per user story (e.g., screen-reader navigation, keyboard-only completion).
- Automated accessibility checks (e.g., axe-core, Lighthouse) MUST be integrated into the CI pipeline; failures MUST block merge.

### VII. Security by Default

- All user input MUST be validated and sanitized on the server side before processing or storage; client-side validation alone is insufficient.
- Secrets (API keys, tokens, credentials) MUST NOT appear in source code, version control history, or client-side bundles; they MUST be managed via environment variables or a dedicated secrets manager.
- Authentication and authorization checks MUST be enforced at every entry point; no endpoint or route may be accessible without explicit access-control verification. **Scope exception**: For features explicitly scoped as single-user with no sensitive data (documented in the spec's Assumptions section), authentication and authorization MAY be omitted provided the spec explicitly acknowledges the risk and the API enforces all other security controls (input validation, parameterized queries, CORS restrictions).
- All data in transit MUST be encrypted via TLS; sensitive data at rest MUST be encrypted using industry-standard algorithms. For local development environments, TLS MAY be deferred to production deployment configuration provided this is documented in the quickstart guide.
- Third-party dependencies MUST be audited for known vulnerabilities before adoption; automated dependency scanning (e.g., npm audit, Snyk, Dependabot) MUST run in CI and block merge on critical or high-severity findings.
- Specifications MUST identify security-relevant edge cases (e.g., injection, privilege escalation, data leakage) in the Edge Cases section of each user story.

### VIII. Continuous Integration & Delivery

- Every push to a shared branch MUST trigger an automated CI pipeline that builds the project, runs the full test suite, and reports results before merge is permitted.
- The CI pipeline MUST fail fast: linting and static analysis run first, followed by unit tests, then integration tests; a failure at any stage MUST block subsequent stages and the merge.
- All quality gates defined in this constitution (tests, accessibility checks, security scans) MUST be enforced as automated CI checks; manual-only enforcement is insufficient.
- The main branch MUST remain in a deployable state at all times; any commit that breaks the build or tests MUST be reverted or fixed within one business hour.
- Deployment to staging and production MUST be automated via a repeatable delivery pipeline; manual deployment steps MUST be documented and minimized with a goal of full elimination.
- Pipeline configuration (CI/CD definitions, Dockerfiles, infrastructure-as-code) MUST be version-controlled alongside application code and subject to the same review process.

### IX. Living Documentation

- Documentation MUST be treated as a first-class deliverable; every feature MUST ship with up-to-date documentation or the merge MUST be blocked.
- API documentation MUST be auto-generated from source (e.g., OpenAPI/Swagger from route definitions, JSDoc/TSDoc from code) and MUST NOT be maintained as a separate hand-written artifact that can drift. **Scope exception**: For features with a single-resource API (5 or fewer endpoints), hand-written API documentation validated by request specs that assert exact response shapes MAY substitute for auto-generated documentation, provided the deviation is tracked in the plan's Complexity Tracking section with a remediation path.
- A project README MUST exist at the repository root, covering: purpose, prerequisites, setup instructions, how to run tests, and how to deploy; it MUST be validated as part of the onboarding quickstart check.
- Inline code comments MUST explain *why*, not *what*; comments that merely restate the code MUST be removed during review.
- Architecture Decision Records (ADRs) MUST be created for any significant technical choice (new dependency, pattern change, infrastructure shift) and stored under `docs/decisions/`. **Scope exception**: For single-feature projects, architecture decisions MAY be consolidated in the feature's `research.md` rather than individual ADR files, provided the deviation is tracked in the plan's Complexity Tracking section with a remediation path.
- Documentation accuracy MUST be verified in CI where feasible (e.g., doc generation succeeds, example snippets compile, links resolve); stale or broken documentation MUST block merge.

### X. Relational Data Persistence

- All application data MUST be persisted in a relational database (e.g., PostgreSQL, MySQL, SQLite); in-memory-only storage, flat files, or NoSQL document stores MUST NOT be used as the primary data store.
- Every data entity identified in a specification MUST map to a well-defined relational table with explicit column types, constraints (NOT NULL, UNIQUE, CHECK), and foreign-key relationships.
- All schema changes MUST be managed through versioned, reversible migrations; direct manual DDL against any shared database is prohibited.
- Queries MUST use parameterized statements or an ORM/query-builder that enforces parameterization; raw string-concatenated SQL is prohibited.
- Referential integrity MUST be enforced at the database level via foreign keys; application-only enforcement is insufficient.
- Database schema and migrations MUST be version-controlled alongside application code and included in the CI pipeline; migration failures MUST block merge.

### XI. End-to-End Testing

- Every critical user journey identified in a feature specification MUST have at least one end-to-end (e2e) test that exercises the full stack — from the user interface (or API entry point) through backend services to the database and back.
- E2e tests MUST run against a production-like environment (matching database engine, network topology, and service configuration); running e2e tests solely against mocked or in-memory substitutes is insufficient.
- E2e tests MUST be automated and integrated into the CI pipeline; e2e test failures MUST block merge to the main branch.
- E2e tests MUST be independent of one another — each test MUST set up its own preconditions and clean up after itself; shared mutable state between e2e tests is prohibited.
- The e2e test suite MUST cover at minimum every P1-priority user story defined in the feature specification; P2 and lower stories SHOULD have e2e coverage and MUST have it when the story involves cross-service or cross-layer interactions.
- E2e test tooling (e.g., Playwright, Cypress, or equivalent for the project's platform) MUST be declared in the project's dependency manifest and version-controlled alongside application code.
- Specifications MUST identify which acceptance scenarios will be validated via e2e tests in the User Scenarios section; this mapping MUST be traceable from spec to test file.

## Development Workflow

- Features follow the Speckit pipeline: Constitution → Specify → Clarify → Plan → Tasks → Implement.
- Every feature MUST begin on a dedicated branch following the `###-feature-name` naming convention.
- Specifications, plans, and task lists MUST be committed to the `specs/` directory before implementation begins.
- Implementation MUST proceed task-by-task as defined in `tasks.md`, with commits after each logical task group.

## Quality Gates

- **Specification Gate**: No planning may begin without an approved `spec.md`.
- **Plan Gate**: No task generation may begin without an approved `plan.md`.
- **Test Gate**: No implementation code may be merged without corresponding passing tests.
- **Review Gate**: All artifacts (specs, plans, code) MUST be reviewed before advancing to the next stage.
- **Constitution Compliance**: The `/speckit.analyze` command MUST be run before any feature is considered complete to verify alignment with this constitution.

## Governance

- This constitution is the highest-authority document for the Todo App project. It supersedes all other practices, conventions, or ad-hoc decisions.
- Amendments MUST be proposed with a clear rationale, reviewed, and documented via the `/speckit.constitution` command.
- Every amendment MUST include a version bump following semantic versioning:
  - **MAJOR**: Removal or incompatible redefinition of an existing principle.
  - **MINOR**: Addition of a new principle or material expansion of existing guidance.
  - **PATCH**: Clarifications, wording improvements, or non-semantic refinements.
- All pull requests and code reviews MUST verify compliance with this constitution.
- The `/speckit.analyze` command SHOULD be used to automate compliance checks.

**Version**: 1.6.2 | **Ratified**: 2026-03-02 | **Last Amended**: 2026-03-03
