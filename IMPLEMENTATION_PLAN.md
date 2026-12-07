# AgriJoin implementation plan

The PRD is the source of product scope. The existing Figma screens are the visual starting point; this repository initially contained no application code.

1. **Foundation and onboarding** — Establish the mobile web app, shared design tokens and accessible controls. Implement language selection, verified mobile login, role selection and resumable profile setup. The first coded slice is role selection; it currently stores only a local prototype choice.
2. **Platform and security** — Choose hosting, database and OTP providers against pilot cost and browser constraints. Define account/profile, job and lifecycle schemas; enforce authorization and validate all writes on the server. Integrate OTP failure, expiry and retry states.
3. **Marketplace** — Implement job creation and management, location selection, 15 km nearest-first discovery, shared list/map filtering, and applications. Provide empty, offline and permission-denied states.
4. **Hiring and work** — Add job-linked messages, offers with server-enforced cutoff and concurrency-safe acceptance, cancellations, and independent completion/payment reports.
5. **Feedback and operations** — Add reviews, feedback, in-app notifications, restricted company records and on-demand PDF reports. Validate Kannada and English, PWA installation, accessibility, security and representative device performance.
6. **Pilot readiness** — Run the end-to-end acceptance checks in the PRD, agree load targets and provider costs, verify backups, and record launch owners and pilot locations.

## Dependencies and decisions

OTP, hosting, maps and notifications require provider selection and credentials. Account verification must precede real registration and protected marketplace actions. The ten-day delivery target needs a team estimate after integrations are evaluated. The prototype is not connected to a backend and must not be used to collect real personal data.
