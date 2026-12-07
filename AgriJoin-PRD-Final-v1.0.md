---
title: AgriJoin Product Requirements Document
version: "1.0"
date: 2026-12-06
status: Final planning copy
tags:
  - agrijoin
  - prd
  - mvp
---

# AgriJoin — Product Requirements Document

**Version 1.0 · Final planning copy · 6 December 2026**

This PRD consolidates the handbook, meeting notes, existing Figma design, and product-owner responses. Section 11 identifies planning defaults selected where answers remained incomplete. These defaults make the scope actionable and are distinct from explicitly confirmed decisions.

## 1. Product objective

AgriJoin connects farmers with nearby agricultural labourers through an installable, mobile-first website/PWA. The pilot will validate the complete journey from publishing a job to hiring, completing work, and collecting feedback in a selected area of Tumakuru district, Karnataka.

| Item | Requirement |
| --- | --- |
| Brand | AgriJoin; preserve the existing logo |
| Tagline | Connecting Farmers. Empowering Agriculture. |
| Users | Farmers and agricultural labourers; one account can support both roles |
| Platform | Responsive website/PWA for budget Android devices and mobile browsers |
| Languages | Kannada and English |
| Capacity | At least 400 registered users, including repeat users |
| Feedback target | 200–300 unique pilot participants; completed work is not a prerequisite |
| Delivery target | Ten days with three team members and a limited student budget |
| Support | agrijoin.official@gmail.com; Monday–Saturday, 9 AM–6 PM India time |

The exact pilot villages and expected concurrent usage must be supplied before launch. Four hundred registered accounts does not establish a concurrency target.

## 2. MVP scope

### Included

- Mobile-number and OTP registration/login.
- Farmer and labourer profiles, role switching, and labourer availability.
- Device contacts access through a user-initiated contact feature, subject to platform feasibility and the default in Section 11.
- Job posting, management, applications, negotiation, offers, and hiring.
- Nearby job discovery through both a list and a live map.
- Default 15 km search radius, nearest-first ordering, and crop/work-category/wage filters.
- Direct text messaging, calling, and event notifications.
- Cancellation by either participant and contextual feedback.
- Completion and payment reports from both participants.
- Two-way reviews, work history, and general product feedback.
- Company-only transaction records and one-page PDF reports.

### Excluded or deferred

Digital payments, subscriptions/commissions, AI recommendations, equipment rentals, digital attendance, government integrations, and a separate native app are outside this release.

To keep the pilot focused, defer rating-based ranking, benefit-based ranking, a separate counter-offer interface, analytics dashboards, and scheduled report emails. Negotiate in chat, record the agreed offer explicitly, and generate reports on demand.

## 3. Roles and access

**Farmer.** Manage their profile and jobs, discover relevant available workers, review applications, communicate, send offers, cancel work, report completion/payment, and review assigned labourers.

**Labourer.** Manage their profile and availability, browse/filter nearby jobs, apply, communicate, accept or decline offers, cancel work, report completion/payment, and review the farmer.

**Company member.** Access authorised pilot records, generate reports, and review reported issues. Public registration cannot grant company access. Private conversations require separately authorised access for any support investigation.

A user can create both profiles under one verified mobile number. Switching roles changes the workspace while retaining previous activity. Users cannot apply to their own jobs or review themselves.

## 4. Functional requirements

### FR-01 — Authentication and onboarding

Verify mobile numbers using OTP. Provide incorrect-code, expired-code, resend, number-correction, and delivery-failure states. Preserve onboarding progress after an interruption.

Capture name, preferred language, and initial role. Allow users to add the second role later. Only the active role’s required profile must be complete before using its main actions.

### FR-02 — Profiles and permissions

Farmer profiles contain personal/contact details and farm location. Labourer profiles contain personal/contact details, skills, work experience, preferred work locations, and availability. Derive history from recorded jobs and assignments.

Use a dropdown for state selection. Request location permission when selecting a location or opening nearby discovery. Provide manual location selection and identify approximate distances.

Device contacts access must be initiated by the user, explained, and optional for core marketplace use. Validate the contact feature on target browsers before committing to an implementation. Provide a manual alternative where necessary.

### FR-03 — Job creation and management

Require crop where applicable, work category, location and coordinates, worker count, wage amount/unit, work date, start time, and duration or end date/time. Validate positive wages/headcount and consistent dates.

Support land preparation, sowing, transplanting, weeding, spraying, harvesting, and post-harvest work. Allow work unrelated to a specific crop.

Provide review and publication confirmation. Farmers can view active/past jobs, applicants, offers, hired workers, and remaining places. Accepted assignment terms are immutable. Corrections must not silently alter an existing agreement.

### FR-04 — Discovery and matching

Default to results within 15 km of the selected/current location. Sort by increasing distance, using a stable secondary order for ties. Label distances as approximate geographic distance unless a routing service supplies travel distance.

List and map share filters and results. Filters cover crop, work category, and wage preference. Show clear empty results and allow users to change location or filters.

Selecting a marker opens a job summary and details. Farmers can discover available labourers who match relevant skills and location. The live map reflects current marketplace records when refreshed; continuous background location tracking is outside the pilot scope.

### FR-05 — Applications, negotiation, and offers

Allow one active application per labourer per job. Farmers review applicants and negotiate through the job conversation. The farmer then sends an offer containing wage/unit, location, start time, dates, and duration.

The labourer accepts or declines explicitly. Acceptance records the agreed terms and creates an assignment. Prevent duplicate processing, acceptance of stale offers, and hiring beyond the job’s headcount, including concurrent requests.

An unaccepted offer expires one hour before the work starts. For an 8 AM start, the cutoff is 7 AM. Use server time and display India time. Under the pilot default, no new acceptance is permitted after the cutoff.

### FR-06 — Cancellation

Either participant can cancel an active offer or assignment. Show a confirmation, record the actor/time, notify the other participant, and ask “What inconvenience occurred?” Feedback must not prevent cancellation.

Release the worker slot after cancellation. It can be filled again only while the job is open and before the cutoff. Retain the original agreement and cancellation history.

### FR-07 — Communication and notifications

Provide job-linked text conversations, an inbox, unread indicators, and a calling action. Show pending/sent/failed message states and safe retry behaviour.

For the pilot, calling opens the phone dialler. Expose contact details only to participants in an application/offer conversation after an explicit contact-sharing choice.

Notify users of matching jobs, incoming applications, offers, acceptances, cancellations, and messages. Each notification opens the relevant record. Keep an in-app notification history; browser push is supplementary where available and permitted.

### FR-08 — Completion and payment reports

Both participants can submit work completion and payment information independently. Store reporter, timestamp, outcome, reported amount, and payment status of unknown, unpaid, partially paid, or paid.

When both agree work is complete, mark the assignment completed. A single submission remains awaiting confirmation. Conflicting submissions remain flagged for company review. Work completion and payment agreement are separate states.

Payments occur outside AgriJoin. Reports must describe payment information as participant-reported. Keep unresolved and cancelled work in history and reporting.

### FR-09 — Reviews and product feedback

Provide general feedback at any time and prompt for feedback after cancellation and completed work. Any pilot participant may contribute to the feedback target.

Use one 1–5 rating per participant per completed assignment, with optional written feedback. Publish reviews with their assignment context. Cancellation feedback goes to the company and remains separate from public ratings. Unpaid or disputed work can always be reported to support.

These review eligibility and publication choices are pilot defaults recorded in Section 11.

### FR-10 — Company reporting

Maintain an authorised record list and generate concise PDF pages on demand. Use one page per farmer–labourer assignment. Jobs with several hired workers produce multiple pages; unfilled jobs remain visible in operational records.

Keep structured records in the database. PDF generation must support both complete and incomplete records without inventing missing values. Store generated files privately if persistence is implemented.

## 5. Screen inventory

| Group | Required screens/views |
| --- | --- |
| Entry | Welcome, language, mobile number, OTP verification/resend |
| Profiles | Role selection, farmer setup, labourer setup, add/switch role, location selector, edit profile |
| Farmer | Dashboard, post/edit/review job, My Jobs, manage job, applicants, nearby workers, candidate profile |
| Labourer | Dashboard with availability, nearby list/map, filters, job details, My Applications |
| Hiring | Conversation, offer summary, accept/decline, expiry/cancellation states |
| Shared work | Assignment details, active/past history, completion/payment submissions |
| Communication | Inbox, chat, call action, notification centre |
| Feedback | General feedback, cancellation feedback, rating/review, support route |
| Settings | Language, account/profile, role switch, logout, contact permission feature |
| Company | Restricted records list, issue review, PDF preview/download |

Confirmation messages may be states within these views. Every relevant flow requires loading, empty, validation, permission-denied, network-failure, and success handling.

Use the existing 13 Figma screens as a starting point. Add the missing OTP, farmer management, hiring, communication, completion, feedback, and company flows. Preserve the logo. Keep wages, work type, location, and dates easy to scan, with readable Kannada/English text and accessible touch controls.

## 6. Data and lifecycle

| Record | Core fields |
| --- | --- |
| Account/profiles | User ID, verified mobile, name, language, roles, consent; farm details or skills/experience/locations/availability |
| Job | Farmer, crop/category, coordinates/location, headcount, wage/unit, dates/start time/duration, status |
| Application/offer | Job and labourer, status, offer terms, submitted/sent/responded/expiry timestamps |
| Assignment | Participants, accepted terms, acceptance time, cancellation and completion states |
| Participant submission | Assignment, reporter, completion outcome, payment status/amount, timestamp |
| Communication | Participants, job context, message/notification, timestamps, delivery/read state |
| Review/feedback | Author, subject/assignment where relevant, score/text, context, submitted time |
| Lifecycle event | Related IDs, event, actor, server timestamp, necessary change details |

Jobs move through draft, open, filled, completed, or cancelled states. Applications/offers record submitted, offered, accepted, declined, rejected, withdrawn, expired, or cancelled outcomes as appropriate. Assignments record confirmed, awaiting completion confirmation, completed, cancelled, or disputed outcomes.

Keep application, offer, and assignment states consistent. Aggregate job completion from individual assignments. Preserve a history of material changes and prevent retries from duplicating business events.

## 7. PDF report and success measures

Each one-page report contains:

- Report, job, and assignment identifiers and generation date.
- Farmer and labourer names in the internal company version.
- Pilot location, crop/work category, dates, agreed wage/unit, and duration.
- Publication, application, offer, and acceptance timestamps.
- Whether the labourer accepted and how long hiring took.
- Completion/payment submissions from both participants and any disagreement.
- Ratings, feedback, and cancellation details where present.

Define time to hire as job publication to accepted offer. Show “Not submitted” for missing information. Use labelled excerpts for lengthy feedback and retain complete text in the underlying record. Investor-facing exports use anonymised participant identifiers by default.

Track unique feedback participants, onboarding completion, jobs receiving applications, time to first application, time to hire, worker-slot fill rate, completion rate, review participation, and critical-flow failures. Agree success thresholds before the pilot.

## 8. Quality and security

- Optimise payloads and images for weak connections; paginate growing lists.
- Preserve form drafts and make retries safe. Indicate stale/offline information clearly.
- Enforce role/ownership rules on the backend, including company report access.
- Minimise personal data collection, explain permissions, protect contact/location data, and rate-limit OTP abuse.
- Configure automated backups and verify restoration.
- Maintain source control, API documentation, schema documentation, and SRS.
- Validate browser installation and the contacts, location, push, and calling experience on target devices.
- Test with 400 registered accounts and an agreed concurrent workload. Record actual latency and failure rates.

## 9. Release acceptance

Release requires verified evidence that:

1. Both roles can complete onboarding and switch roles using one account.
2. Job publication, discovery, application, negotiation, offer acceptance, and completion work end to end.
3. Map/list results agree and follow the 15 km default, filters, and nearest-first order.
4. Offer expiry, cancellation, fixed accepted terms, retries, and concurrent worker-slot allocation behave correctly.
5. Both participants’ reports remain visible and disagreements are preserved.
6. Feedback, reviews, and PDF records reflect the recorded workflow accurately.
7. Private records are protected and public users cannot access company reports.
8. Core flows recover from weak connectivity, denied permissions, and OTP/message failures.
9. Kannada and English work on representative budget Android screens.
10. Student testing and the agreed load test pass, critical defects are resolved, and the named testing owner signs off.

## 10. Delivery and operational readiness

Use the ten-day target to plan work across product/frontend, backend/data, and testing/integration responsibilities. The three members may share these areas. Validate integrations early, then complete the marketplace journey before polishing reporting and secondary states.

Before launch, record the pilot villages, testing-owner names, launch approver, expected concurrency, spending cap, billing owner, support escalation owner, and authorised company recipients. Select the backend and providers after evaluating OTP, hosting, map, and notification costs. Firebase remains a candidate.

The ten-day target requires an estimate against this scope and actual integration results. Any further feature reduction must be recorded explicitly.

## 11. Planning defaults and assumption register

The following decisions were selected to complete this PRD where the product-owner responses remained ambiguous. They may be revised before implementation of the affected feature.

| Topic | Selected pilot default |
| --- | --- |
| Contacts purpose | Optional selection of a device contact to invite to AgriJoin. Access only the user-selected contact; do not bulk-sync the address book. Validate platform support and provide manual entry/sharing. |
| Calling | Phone dialler calling; contact sharing is explicit within a job-related conversation. |
| Negotiation | Chat followed by a farmer-issued offer and explicit labourer acceptance. |
| Offer cutoff | Strictly one hour before start; no new acceptance or replacement hiring after cutoff. |
| Completion | Both reports required for confirmed completion; missing/conflicting reports stay visible for follow-up. |
| Ratings | 1–5 stars after completed work; optional text; publish on submission. Cancellation feedback is company-facing. |
| Notifications | In-app history plus browser push where supported and permitted; SMS is used for OTP, with other SMS alerts deferred. |
| Reports | On-demand download, one page per assignment; publication-to-acceptance hiring time; anonymised investor copies. |
| Scope reduction | Shared map/list discovery, contextual feedback form, simple report list/export; advanced ranking, analytics dashboards, and scheduled emails deferred. |
| Timezone | India time for work deadlines, displayed dates, and support hours. |

The exact geography, concurrent-user target, provider selection, and operational owners remain launch inputs. This document finalises the product planning copy without claiming those external inputs have been supplied.
