# Montefiore SPAA — Python FastAPI Backend Architecture & Implementation Plan

## 1. Overview & Goals
This document defines the complete **Python + FastAPI** backend plan to replace the current React `AppContext` + `seedData.ts` client-side state with a production-ready, auditable, role-secured REST API for **Montefiore Session Pay & Biweekly Bonus Automation (SPAA)**.

### Core Technology Stack
| Layer | Technology | Purpose |
| :--- | :--- | :--- |
| **API Framework** | **FastAPI** (Python 3.12+) | Async REST endpoints, OpenAPI/Swagger docs, dependency injection |
| **Validation / DTOs** | **Pydantic v2** | Strict request/response schemas & business-rule validation |
| **ORM & Migrations** | **SQLAlchemy 2.0 (Async)** + **Alembic** | Relational persistence & versioned schema migrations |
| **Database** | **PostgreSQL 16** | ACID transactions for submissions, approvals, and immutable audit logs |
| **Excel / Workday EIB** | **openpyxl** | 33-column (`A`–`AG`) Workday EIB v45.0 `.xlsx` generation (with olive/navy styling) & import parsing |
| **Auth & RBAC** | **OAuth2 / JWT (PyJWT / python-jose)** | SSO/OIDC integration & 5-role RBAC enforcement |
| **Background Tasks** | **FastAPI BackgroundTasks** / **Celery + Redis** | Autonomous SPAA Agent scans, Workday Sandbox/Production sync, SLA alerts |
| **Testing** | **pytest** + **httpx (`AsyncClient`)** | Unit, integration, RBAC, and EIB round-trip tests |

---

## 2. Recommended Repository Layout
```text
backend/
├── alembic/                      # Database migrations
├── app/
│   ├── main.py                   # FastAPI app, CORS, lifespan, router mounting
│   ├── core/
│   │   ├── config.py             # Settings (DATABASE_URL, JWT_SECRET, WORKDAY_URL)
│   │   ├── security.py           # JWT verification & Role-Based Access Control (RBAC)
│   │   └── database.py           # Async SQLAlchemy engine & session dependency
│   ├── models/                   # SQLAlchemy ORM models
│   │   ├── reference.py          # Employee, SessionType, CostCenter, PayrollCycle
│   │   ├── submission.py         # SessionSubmission, SessionLineItem, CostAllocation
│   │   └── governance.py         # AuditLogEntry, ReconciliationRecord, AgentActivity
│   ├── schemas/                  # Pydantic v2 request/response schemas
│   ├── services/
│   │   ├── validation_engine.py  # Eligibility, duplicate, terminated, CC split, $2k threshold
│   │   ├── workday_eib.py        # Workday EIB v45.0 .xlsx export & import parser (openpyxl)
│   │   ├── workday_client.py     # Sandbox pre-load & Production EIB submission client
│   │   └── audit_service.py      # Append-only audit & agent activity logger
│   ├── api/
│   │   └── v1/
│   │       ├── router.py
│   │       ├── auth.py           # Current user & role context
│   │       ├── reference.py      # Employees, SessionTypes, CostCenters, PayrollCycles
│   │       ├── submissions.py    # CRUD, submit, approve/reject (submission & line-item)
│   │       ├── workbench.py      # Validation, line-fix, access-controlled delete/bulk-delete
│   │       ├── eib.py            # Pay Period + Dept EIB batching, .xlsx download/import, Sandbox/Prod
│   │       ├── reconciliation.py # Pay Period filtered matching & variance resolution
│   │       ├── reports.py        # FPG Finance File (.xlsx), Department EIB export, Employee Lookup
│   │       ├── audit.py          # Immutable audit log query & CSV export
│   │       ├── admin.py          # Rate table, Cost Center CRUD, Admin overrides
│   │       └── agents.py         # 6 Autonomous SPAA Agents trigger & activity feed
│   └── seed.py                   # Initial seed script matching src/mock/seedData.ts
├── tests/
└── pyproject.toml
```

---

## 3. Database Schema (SQLAlchemy Models)

Maps 1-to-1 with `src/types/index.ts`:

1. **`payroll_cycles`**: `code` (PK, e.g. `2026-BW17`), `start_date`, `end_date`, `effective_date`, `is_active`.
2. **`employees`**: `ezid` (PK, e.g. `EZ10092`, `1234`), `name`, `department`, `status` (`Active` | `Terminated`), `job_title`, `updated_at`.
3. **`session_types`**: `id` (PK, e.g. `ST-01`), `name`, `default_rate` (`Numeric(10,2)`), `department`, `editable` (`Boolean` — `True` only for Moonlighting / variable-rate types).
4. **`cost_centers`**: `code` (PK, e.g. `CC-PFG-CARD-110`, `8000 - 00000000 Cardiology Teaching`), `description`, `company`, `is_fpg` (`Boolean`), `active` (`Boolean`).
5. **`session_submissions`**:
   - `id` (PK, e.g. `SUB-2026-BW17-0801`), `payroll_cycle`, `initiator_name`, `department`, `submission_date`
   - `status` (`Draft`, `Submitted`, `Pending Approval`, `Approved`, `Rejected`, `Validated`, `Attention Required`, `In EIB Batch`, `Uploaded to Sandbox`, `Sandbox Error`, `Posted to Production`, `Reconciled`)
   - `total_amount` (`Numeric(12,2)`), `required_approval_level` (`Manager/Director` | `VP/SVP`), `approver_assigned`
   - `approval_date`, `approval_comments`, `rejection_reason`, `validated_by`, `validated_date`
   - `sandbox_load_success`, `sandbox_errors` (`JSONB`), `posted_date`, `aging_days`
   - `validation_flags` (`JSONB`: `{eligibility, duplicates, terminated, costCenter, approvalThreshold}`)
   - Soft-delete metadata: `is_deleted` (`Boolean`, default `False`), `deleted_at`, `deleted_by`, `deletion_reason`
6. **`session_line_items`**:
   - `id` (PK, e.g. `L-101`), `submission_id` (FK -> `session_submissions.id`), `employee_ezid` (FK -> `employees.ezid`), `employee_name`, `org_unit`, `session_type_id` (FK), `session_type_name`, `date_of_service`
   - `units` (`Numeric(8,2)`), `unit_rate` (`Numeric(10,2)`), `line_amount` (`Numeric(12,2)`)
   - `line_status` (`valid`, `duplicate_flag`, `terminated_flag`, `rate_override_flag`, `invalid_cost_center`), `exception_message`
   - `approval_status` (`Pending` | `Approved` | `Rejected`), `rejection_reason`
   - `is_deleted` (`Boolean`, default `False`)
7. **`cost_allocations`**:
   - `id` (PK), `line_item_id` (FK -> `session_line_items.id`), `cost_center_code` (FK -> `cost_centers.code`), `percentage` (`Numeric(5,2)`), `amount` (`Numeric(12,2)`).
8. **`audit_logs`** *(append-only; no `UPDATE`/`DELETE` endpoints)*:
   - `id` (PK), `timestamp`, `actor`, `role`, `action`, `submission_id`, `details`, `before_state`, `after_state`.
9. **`reconciliation_records`**:
   - `id` (PK), `submission_id` (FK), `employee_ezid`, `employee_name`, `session_type_name`, `posted_amount`, `actual_paid_amount`, `pay_period`, `status` (`Matched` | `Amount Discrepancy` | `Missing Payment` | `Unapproved Paid`), `resolution_notes`.
10. **`agent_activities`**:
    - `id` (PK), `timestamp`, `agent_name`, `action`, `status` (`info` | `success` | `warning` | `error`), `submission_id`.

---

## 4. Role-Based Access Control (RBAC) Matrix

| Role (`Role` enum) | Allowed Capabilities | Restricted / Threshold Rules |
| :--- | :--- | :--- |
| `initiator` | View Submissions Overview, Create/Draft Submissions, Employee Lookup, FPG Finance File view | Cannot approve, validate, delete workbench records, or access Admin Console |
| `approver_manager` | View/Approve/Reject/Edit requests in Approval Queue, Import/Export Dept EIB `.xlsx` | Can **only** approve/reject submissions with `total_amount <= $2,000.00` |
| `approver_vp` | View/Approve/Reject/Edit high-value requests in Approval Queue | Handles submissions with `total_amount > $2,000.00` |
| `reviewer` | Validation Workbench (inspect, fix, bulk validate, **delete/bulk-delete with reason**), EIB Batch & Workday, Reconciliation, Audit Log, FPG Finance File | Cannot access Admin Console (`rates`, `cost_centers`, `admin overrides`) |
| `admin` | Full access across all tabs + Admin Console (Rate Tables, Cost Centers, Modify/Cancel/Rescind overrides) + Workbench deletion | All overrides & deletions require mandatory reason and immutable audit entry |

---

## 5. Page-by-Page API Endpoints

### A. Submissions Overview & New Session Entry (`InitiatorDashboard.tsx`, `NewSessionEntryPage.tsx`, `NewSubmissionModal.tsx`)
- `GET /api/v1/submissions` — Query params: `payroll_cycle`, `department`, `status`, `search`, `skip`, `limit`.
- `GET /api/v1/submissions/analytics` — Returns KPI totals (`total`, `pending`, `approved`, `attention_required`), department spend bar chart data, and status pie chart counts.
- `POST /api/v1/submissions` — Creates `Draft` or `Pending Approval` submission; runs `validation_engine` automatically (auto-flags `Attention Required` if terminated/duplicate/CC errors exist) and assigns `Manager/Director` (`<= $2,000`) or `VP/SVP` (`> $2,000`).

### B. Approval Queue (`ApproverQueue.tsx`)
- `GET /api/v1/approvals/pending` — Automatically filters by caller's role threshold (`<= 2000` for `approver_manager`, `> 2000` for `approver_vp`) + `payroll_cycle` & `department`.
- `POST /api/v1/approvals/{submission_id}/approve` — Submission-level approval with optional comments.
- `POST /api/v1/approvals/mass-approve` — Batch approval (`submission_ids[]`, `comments`).
- `POST /api/v1/approvals/{submission_id}/reject` — Requires mandatory `reason`.
- `PATCH /api/v1/approvals/{submission_id}/lines/{line_item_id}` — Edit individual request (`employee_ezid`, `session_type_id`, `date_of_service`, `units`, `unit_rate`, `cost_center_allocations[]` summing to 100%) prior to approval; recalculates `total_amount` and `required_approval_level`.
- `POST /api/v1/approvals/{submission_id}/lines/{line_item_id}/approve` — Individual request approval; auto-finalizes submission when all lines are decided.
- `POST /api/v1/approvals/{submission_id}/lines/{line_item_id}/reject` — Individual request rejection with mandatory `reason`; excludes rejected line amount from `total_amount`.
- `POST /api/v1/eib/import` — Accepts `multipart/form-data` (`.xlsx` matching Workday EIB v45.0), parses rows, registers unknown FPG worktags, and inserts grouped `Pending Approval` submissions.

### C. Validation Workbench (`ValidationWorkbench.tsx`)
- `GET /api/v1/workbench/queue` — Returns `Approved`, `Exception`, and `Attention Required` submissions filtered by `payroll_cycle` and `department`.
- `PATCH /api/v1/workbench/{submission_id}/lines/{line_item_id}` — Resolve exception (`units`, `unit_rate`, `cost_center_allocations`) and re-run validation flags.
- `POST /api/v1/workbench/bulk-validate` — Marks `submission_ids[]` as `Validated` (requires all lines valid).
- `DELETE /api/v1/workbench/{submission_id}` *(RBAC: `reviewer` | `admin` only)* — Body: `{ "reason": "..." }` (mandatory). Soft-deletes submission and writes `WORKBENCH_RECORD_DELETED` audit log with `before_state` & `after_state`.
- `DELETE /api/v1/workbench/{submission_id}/lines/{line_item_id}` *(RBAC: `reviewer` | `admin` only)* — Body: `{ "reason": "..." }`. Removes line item, recalculates submission total/flags, and logs `WORKBENCH_LINE_DELETED`.
- `POST /api/v1/workbench/bulk-delete` *(RBAC: `reviewer` | `admin` only)* — Body: `{ "submission_ids": [...], "reason": "..." }`. Soft-deletes multiple submissions atomically and writes `WORKBENCH_BULK_DELETED` audit entries.

### D. EIB Batch & Workday Sandbox (`EIBWorkdaySimulator.tsx`)
- `POST /api/v1/eib/batch` — Query/body: `payroll_cycle`, `department`. Moves matching `Validated` submissions to `In EIB Batch`.
- `GET /api/v1/eib/export` — Query: `payroll_cycle`, `department`. Streams styled 33-column Workday EIB v45.0 `.xlsx` (`application/vnd.openxmlformats-officedocument.spreadsheetml.sheet`).
- `POST /api/v1/eib/sandbox/simulate` — Query: `should_fail`, `payroll_cycle`, `department`. Runs pre-load validation against Workday Sandbox.
- `POST /api/v1/eib/sandbox/auto-fix` — Resolves inactive cost centers (e.g. `CC-4521-UNK` -> `CC-9010-EXEC`) and re-validates.
- `POST /api/v1/eib/production/promote` — Promotes clean `Uploaded to Sandbox` submissions to `Posted to Production` and creates initial `ReconciliationRecord` entries.

### E. Reconciliation (`ReconciliationDashboard.tsx`)
- `GET /api/v1/reconciliation` — Query: `pay_period` (`ALL` or cycle code). Returns filtered records + aggregated KPIs (`total_posted`, `total_paid`, `match_percentage`, `discrepancy_count`).
- `POST /api/v1/reconciliation/{rec_id}/resolve` — Body: `{ "resolution_notes": "..." }`. Marks record `Matched`, logs `RECONCILIATION_RESOLVED`.

### F. FPG Finance File, Department Export & Employee Lookup (`CostCenterReportModal.tsx`, `EmployeeSessionLookupModal.tsx`)
- `GET /api/v1/reports/fpg-finance/preview` — Query: `payroll_cycle`, `department`, `fpg_only` (default `true`). Returns aggregated KPIs + EIB-aligned preview rows.
- `GET /api/v1/reports/fpg-finance/export` — Query: `payroll_cycle`, `department`, `fpg_only`. Streams `Montefiore_FPG_Finance_File_<Cycle>_<Dept>_<Date>.xlsx` in the **exact Workday EIB v45.0 format**.
- `GET /api/v1/reports/department/export` — Query: `department` (**required**; returns HTTP `400` if `All` or omitted). Streams department `.xlsx` in Workday EIB v45.0 format.
- `GET /api/v1/employees/{ezid}/sessions` — Query: `as_of_date`. Returns employee metadata, aggregate stats, and line-item history; `/export` streams CSV.

### G. Audit Log, Admin Console & Agents (`AuditLogView.tsx`, `AdminConsole.tsx`, `AgentHubDrawer.tsx`)
- `GET /api/v1/audit-logs` & `GET /api/v1/audit-logs/export` — Filter by `action`, `search`; export CSV.
- `GET/POST/PUT /api/v1/admin/session-types` & `/api/v1/admin/cost-centers` *(RBAC: `admin` only for writes)*.
- `POST /api/v1/admin/submissions/{submission_id}/override` *(RBAC: `admin` only)* — `action_type`: `Modify | Cancel | Rescind`, mandatory `reason`.
- `GET /api/v1/agents/activities` & `POST /api/v1/agents/scan` — Runs the 6-agent validation & EIB readiness scan and streams activity records.

---

## 6. Business Rules & Validation Engine (`services/validation_engine.py`)
Every `POST /submissions` and `PATCH .../lines/{id}` runs these deterministic checks:
1. **Terminated Employee Exclusion**: If `employee.status == "Terminated"`, set `line_status = "terminated_flag"` and `validation_flags.terminated = False`.
2. **Duplicate Prevention**: Check DB for existing active non-rejected line items with the same `(employee_ezid, date_of_service, session_type_id)`; if found, set `line_status = "duplicate_flag"`.
3. **Cost Center Split & Active Check**: Sum of `cost_center_allocations[].percentage` must equal `100.00`, and every `cost_center_code` must exist with `active == True`.
4. **Rate Lock Enforcement**: If `session_type.editable == False`, `unit_rate` must equal `session_type.default_rate` (otherwise flag `rate_override_flag`).
5. **Approval Threshold Routing**: `total_amount > 2000.00` routes to `VP/SVP`; `<= 2000.00` routes to `Manager/Director`.

---

## 7. Workday EIB v45.0 Excel Engine (`services/workday_eib.py`)
Using `openpyxl`, the backend generates and parses the exact 33-column (`A`–`AG`) **Manage Period Activity Pay Assignments - v45.0** template:
- **Rows 1–5**:
  - Row 1: Title (`Arial` 14pt bold `#000066`)
  - Row 2: `Area` (`#75923C` olive in Col A; `#333399` / `#000066` navy section headers)
  - Row 3–4: `Restrictions` & `Format` (`#FFFFCC` light horizontal fill, `#808080` gray text, thin `#D9D9D9` borders)
  - Row 5: `Fields` (`#333399` navy header with white bold text + `auto_filter` on `B5:AG5`)
- **Data Rows (Row 6+)**:
  - Emits `Initiator*` when initiator changes, `Effective Date*`, `Employee*`, `Position`, `Academic Period*`, `Period Activity`, `Reason*` (`Session_Pay`), `Assigned Quantity`, `Assigned Unit Rate`, `Assigned Amount`, `Comment-DOS`, `Costing Company` (`8000`), `Costing Worktag+`, `Distribution Percent`, `Distribution Amount`.
  - Emits secondary split allocation rows, `DEPARTMENT_OF_<DEPT>_WORKTAG` row, and blank separator row (`Col A = 1`).
- **Shared Formatter**: Used identically by **EIB Master File**, **FPG Finance File**, and **Department Excel Export**.

---

## 8. Implementation Roadmap
1. **Phase 1 — Foundation & DB**: Initialize FastAPI project, PostgreSQL + SQLAlchemy 2.0 models, Alembic initial migration, and `seed.py` (migrating all data from `src/mock/seedData.ts`).
2. **Phase 2 — Auth, RBAC & Reference APIs**: Implement JWT/SSO auth dependency, 5-role RBAC guards, and `/employees`, `/session-types`, `/cost-centers`, `/payroll-cycles`.
3. **Phase 3 — Core Workflow & Validation Engine**: Implement `validation_engine.py`, `/submissions`, `/approvals` (including line-level edit/approve/reject), and `/workbench` (including access-controlled delete/bulk-delete + `audit_logs`).
4. **Phase 4 — Workday EIB (`openpyxl`) & Reports**: Implement `workday_eib.py` (export + import), `/eib/*` (Pay Period + Dept filtering, Sandbox/Prod), `/reports/fpg-finance/*`, and `/reconciliation/*`.
5. **Phase 5 — Frontend Integration & Testing**: Replace `AppContext.tsx` local state calls with `fetch`/React Query against `/api/v1/*`, and run `pytest` suite covering RBAC, `$2k` routing, validation rules, and EIB `.xlsx` round-trip parity.
