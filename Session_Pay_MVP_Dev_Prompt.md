# Developer Build Prompt — Session Pay & Biweekly Bonus Pay MVP (UI-Only)

**Client:** Montefiore Health System — Compensation Department
**Sponsor:** O'Brian, Assistant Director, Compensation
**Build Type:** UI-only prototype. No backend, no database, no real integrations. All data is mocked/hardcoded or held in local component state. The goal is to validate workflow and UX before any Workday integration or agentic automation is built.

---

## 1. Purpose & Scope

Build a clickable, realistic web application that lets a reviewer experience the full Session Pay / Biweekly Bonus Pay submission-to-audit lifecycle as a **UI simulation**. Every screen must look and behave like a production application — real interactions, real validation logic running client-side against mock data, real state transitions — but nothing persists to a server and no data leaves the browser.

This MVP replaces the current email + Excel process with a structured web interface across four user roles: **Initiator, Approver (Manager/Director or VP/SVP), Compensation Reviewer, and Administrator.**

Out of scope for this build: Workday EIB integration, SSO/real authentication, email/notification delivery, database persistence, reporting exports to real files. Simulate all of these in-UI (e.g., a "Send Notification" action shows a toast/log entry instead of sending an email).

---

## 2. Users & Roles

| Role | Primary Actions |
|---|---|
| **Initiator** | Submits session pay / bonus pay requests, enters multiple sessions per submission, tracks status of their submissions |
| **Approver** (Manager/Director or VP/SVP) | Reviews and approves/rejects submissions routed to them based on dollar threshold |
| **Compensation Reviewer** | Runs validation, resolves exceptions, manages the batch/master file, tracks reconciliation |
| **Administrator** | Manages rate tables, session type list, cost center structure, user roles, and can modify/cancel/rescind records |

Build a simple role switcher (e.g., a dropdown in the header — "Viewing as: Initiator / Approver / Compensation Reviewer / Admin") so a single reviewer can experience all four perspectives without needing separate logins. This is an MVP simulation convenience, not a real auth model.

---

## 3. Core Data Model (Mock Data — Client-Side Only)

Define TypeScript interfaces and seed mock data for:

**Employee**
- EZID, Name, Department/Org Unit, Employment Status (Active/Terminated), Job Title

**SessionSubmission**
- Submission ID, Initiator, Department, Submission Date, Status (`Draft`, `Submitted`, `Pending Approval`, `Approved`, `Rejected`, `Validated`, `Exception`, `In EIB Batch`, `Uploaded to Sandbox`, `Sandbox Error`, `Posted to Production`, `Reconciled`)
- One or more **SessionLineItem** entries (see below)
- Total Amount (calculated)
- Required Approval Level (auto-derived: ≤$2,000 = Manager/Director, >$2,000 = VP/SVP)
- Approver assigned, Approval Date, Approval Comments

**SessionLineItem** (a single row within a submission — supports multi-session-per-employee and multi-employee-per-submission)
- Employee EZID (linked to Employee)
- Org Unit
- Session Type (dropdown from admin-managed list)
- Date of Service
- Assigned Units
- Unit Rate (auto-populated from Session Type + Department; editable ONLY if Session Type = "Moonlighting")
- Line Amount (Units × Rate, calculated, read-only)
- Cost Center Allocation(s) — support **split/distributed funding** across multiple cost centers with percentage or dollar split, must total 100%/full amount
- Line Status (Valid, Duplicate Flag, Terminated Employee Flag, Rate Override Flag)

**SessionType** (admin-managed reference table)
- Name, Default Unit Rate, Department scope, Editable flag (true only for Moonlighting)

**CostCenter** (admin-managed reference table)
- Cost Center Code, Description, Costing Company, Active flag

**AuditLogEntry**
- Timestamp, Actor, Role, Action, Submission ID affected, Before/After values where relevant

Seed enough mock data to populate realistic screens: ~8–10 departments, ~30–40 employees (include a few marked Terminated to demonstrate exclusion logic), ~10–15 sample submissions spanning every status in the lifecycle, and a handful of pre-loaded exceptions (duplicate, missing cost center, terminated employee, over-threshold missing VP approval) so the validation screens have something to show on first load.

---

## 4. Screens & Functional Requirements

### 4.1 Login / Role Selector (simulated)
- Simple landing screen: select a role to enter the app as.
- No real credential validation needed.

### 4.2 Initiator Dashboard
- List of the initiator's own submissions with status badges (color-coded by status).
- "New Submission" button.
- Filter/search by date range, status, department.

### 4.3 New Submission Form (Initiator)
- Header fields: Department, Submission Date (auto-filled), Initiator name (auto-filled from role).
- **Repeatable line-item grid** — initiator can add multiple session rows in one submission (supports the "multiple sessions per department" and "multiple sessions for a single employee" requirement).
- Each row: Employee EZID (typeahead/autocomplete against mock employee list — show name once EZID or name is entered), Org Unit, Session Type (dropdown), Date of Service (date picker), Units, Unit Rate (auto-populated, locked unless Moonlighting), Line Amount (auto-calculated).
- Cost center allocation: expandable sub-section per line to split funding across multiple cost centers; running total must reconcile to 100% before the line is considered complete — show inline validation error if not.
- **Live client-side validation as data is entered:**
  - Flag if EZID doesn't exist in mock employee list
  - Flag if employee status = Terminated (show warning: "Employee terminated — route to Payroll off-cycle")
  - Flag duplicate session (same employee, same date, same session type already exists in another submission in mock data)
  - Flag cross-period duplicate (same employee/date exists in a prior "closed" mock pay period)
- Running submission total shown prominently.
- **Auto-derived approval routing banner**: as the total crosses $2,000, dynamically show "This submission requires VP/SVP approval" vs. "Manager/Director approval sufficient."
- Submit button — disabled until all line-item validations pass; on submit, status moves to `Pending Approval` and a mock notification/audit log entry is created.
- Save as Draft option.

### 4.4 Approver Queue (Manager/Director or VP/SVP view)
- List of submissions routed to this approver based on threshold and department.
- Submission detail view: full line-item breakdown, total, cost center allocations.
- Approve / Reject actions with a required comment field on rejection.
- On approve: status → `Approved`, audit log entry created, submission becomes visible to Compensation Reviewer.
- On reject: status → `Rejected`, routes back to Initiator with the comment visible.

### 4.5 Compensation Reviewer — Validation Workbench
This is the most important screen — it's the direct UI replacement for the current manual quality-check process.
- Table of all `Approved` submissions awaiting validation, plus any submission the system has auto-flagged with an exception.
- Columns/indicators per submission: Eligibility check ✓/✗, Duplicate check ✓/✗, Terminated employee check ✓/✗, Cost center validation ✓/✗, Approval threshold check ✓/✗.
- Click into a submission to see line-level detail with each flag explained in plain language.
- "Resolve Exception" action: allow the reviewer to edit a line item directly (e.g., correct a cost center) or "Return to Initiator" with a note.
- Bulk action: "Mark Selected as Validated" once all checks pass — moves status to `Validated`.
- Simple exception aging indicator (e.g., "Pending 3 days") using mock date math, to visualize the SLA-tracking need.

### 4.6 EIB Batch & Workday Simulation
- Screen showing all `Validated` submissions ready to be consolidated into a master batch.
- "Generate EIB Batch" button — visually consolidates selected submissions into a single mock batch/table (simulate the master file, no real EIB format needed, just show it as a structured preview table).
- "Upload to Sandbox" button — simulate a processing state (spinner/progress), then return a mock result: either "100% Clean Load" or a mock error list (e.g., 2 of 40 rows failed — "Cost Center 4521 not found in costing structure"). Randomize or scriptable outcome for demo purposes.
- If errors: allow reviewer to "correct" the flagged rows inline and re-run sandbox validation (loop until clean).
- "Promote to Production" button — only enabled once sandbox shows 100% clean. On click, status → `Posted to Production`, audit log entry created.

### 4.7 Reconciliation Dashboard
- Mock "Activity Pay Detail Report" table — list of posted submissions matched against a mock "actual payment" dataset.
- Auto-matched rows shown as reconciled (green); mismatches shown as flagged (amount mismatch, missing payment, etc.) with a "Resolve" action.
- Simple reconciliation summary cards at top: Total Posted, Total Reconciled, Total Exceptions, % Reconciled.

### 4.8 Audit & Compliance Log
- Searchable/filterable table of every AuditLogEntry across the system — timestamp, actor, role, action, submission affected.
- Filter by date range, actor, action type, submission ID.
- "Export" button (can be a no-op or generate a mock CSV client-side — fine either way for MVP).
- Read-only detail drawer per entry showing before/after values where applicable.

### 4.9 Administrator Console
- **Session Type & Rate Table Management**: CRUD screen for session types and their default rates by department; toggle for "editable rate" (Moonlighting only).
- **Cost Center Management**: CRUD screen for the cost center reference table.
- **User & Role Management**: simple table of mock users and their assigned role(s) and department scope.
- **Record Actions**: ability to search any submission and Modify / Cancel / Rescind it, with a mandatory reason field, generating an audit log entry.

### 4.10 Global Elements
- Persistent header: Montefiore branding placeholder, current role indicator, notifications bell (shows a mock count/list of simulated alerts — e.g., "Submission #1042 flagged: duplicate session").
- Status badge system used consistently everywhere (color-coded chip component): Draft (grey), Pending Approval (amber), Approved (blue), Exception (red), Validated (teal), In EIB Batch (indigo), Sandbox Error (red), Posted to Production (green), Reconciled (dark green).
- Global toast/snackbar system for simulated actions (submit, approve, notify, error).
- Empty states and loading states for every list/table screen.

---

## 5. Business Rules to Enforce in Client-Side Logic

These rules must be functionally real even though the data is mocked — they are the actual value of this prototype for stakeholder validation:

1. **Approval threshold routing**: ≤ $2,000 total → Manager/Director; > $2,000 total → VP/SVP. Recalculate live as line items change.
2. **Session rate lock**: rate is always auto-populated and read-only, except when Session Type = Moonlighting, where it becomes editable.
3. **Duplicate prevention**: block/flag a session with the same Employee + Date of Service + Session Type as an existing submission in the current or a prior mock period.
4. **Terminated employee exclusion**: any line item for a Terminated employee is auto-flagged and excluded from the validated batch; show a clear message that it routes to Payroll off-cycle instead.
5. **Cost center validation**: cost center code must exist in the admin-managed reference table; split allocations across multiple cost centers must sum to 100% of the line amount.
6. **Status state machine**: enforce the exact allowed transitions (e.g., you cannot "Promote to Production" from anything other than a 100% clean Sandbox state; you cannot approve a submission that's still in Draft).

---

## 6. Design & UX Direction

- Clean, modern healthcare-enterprise aesthetic — trustworthy, high-contrast, accessible (WCAG AA minimum given the healthcare/HR context).
- Data-dense but legible tables — this is an operations tool for a Compensation team processing real payroll data, not a consumer app. Prioritize scannability, sortable/filterable columns, and clear status visibility over decorative elements.
- Use a consistent design system (component library of your choice — e.g., shadcn/ui pattern) for tables, forms, badges, modals, and toasts so all seven screens feel like one cohesive product.
- Responsive down to tablet width is sufficient; this is primarily a desktop operations tool.
- Include a persistent left-nav with role-aware menu items (an Initiator shouldn't see the Admin Console link, etc.).

---

## 7. Tech Stack Recommendation

- React (or Next.js) + TypeScript
- Component library: shadcn/ui, Tailwind CSS
- Client-side state: React Context or Zustand (no backend, so keep it simple — avoid over-engineering with Redux unless the team prefers it)
- Mock data layer: a single `mockData.ts`/`seed.ts` file acting as the "in-memory database" for the session, so all screens read/write against the same in-browser state and the demo feels internally consistent as a reviewer clicks through it
- Charting (for Reconciliation summary cards): lightweight — Recharts is sufficient
- No real backend, no API calls, no auth provider — everything runs client-side

---

## 8. Definition of Done for This MVP

- A reviewer can, in a single session, switch roles and walk the entire lifecycle: submit a multi-line session pay request as an Initiator → see it require the correct approval level → approve it as an Approver → see it land in the Validation Workbench with realistic exceptions to resolve as a Compensation Reviewer → push it through a simulated EIB batch and Sandbox/Production flow → see it appear in Reconciliation → see every action logged in the Audit trail.
- All business rules in Section 5 are demonstrably enforced through the UI, not just described.
- No screen requires a live backend, database, or external API to function.
- The application is deployable as a static site (e.g., Vercel/Netlify) for stakeholder review links.

---

## 9. Reference

Business rules, field definitions, and workflow stages in this prompt are sourced directly from Montefiore's current-state **Session Pay Workflow** document (Compensation Department), including Section 7 ("Vendor Automation Layer, System Capabilities & Business Rules Considerations"), which is the primary source for the multi-session entry, split cost center funding, and role-based administrative action requirements above.
