# Phase 3 — Existing Codebase Audit, Role Reconciliation & Screen-to-API Mapping

## 1. Environment & Stack Readiness Check

| Component | Required Stack | Local Host Status | Action / Limitation |
|---|---|---|---|
| Runtime & Web | Node.js v20.19.5, Express.js, TypeScript | Available | Ready for backend setup |
| Database | PostgreSQL 17 (`postgresql-x64-17`) | **Running on port 5432** | Requires user-supplied credentials / `DATABASE_URL` to run migrations & tests |
| ORM & Validation | Prisma ORM, Zod | Ready via npm | Normalized relational schema & migrations |
| Auth & Security | JWT + Refresh Rotation, Argon2id, Rate Limiting | Ready via npm | Real server-side auth & deny-by-default RBAC |
| Docs & Logging | Swagger / OpenAPI, Pino | Ready via npm | `/api/v1/docs` OpenAPI specification |
| Testing | Vitest, Supertest | Ready via npm | Separate test database (`learniq_test`) required |
| Async / Realtime / Storage / Vector | Redis, BullMQ, Socket.IO, S3, `pgvector` | **Not installed locally** (`redis-server`, `docker`, `vector.control` absent) | **Reported limitation**: Clean adapter interfaces & architecture prepared without replacing stack with prohibited DBs |

---

## 2. Existing Codebase Audit Findings

### 2.1 Screens & Routes Reviewed (`learniq/src/`)
- **Public Site (`src/pages/public/PublicSite.tsx`)**: `/`, `/product`, `/features`, `/solutions`, `/how-it-works`, `/pricing`, `/resources`, `/about`, `/contact`, `/demo`, `/privacy`, `/terms`.
- **Auth & Onboarding (`src/pages/public/AuthPage.tsx`)**: `/auth/login`, `/auth/signup`, `/auth/forgot-password`, `/onboarding/setup`. *Critical gap*: Currently simulated client-side with zero password hashing, no JWT/refresh rotation, and instant unauthenticated demo entry.
- **Student PAL (`src/pages/student/StudentDashboard.tsx`)**: `/app/student/dashboard` + sub-routes handled by `ModulePage`.
- **Government Command Center (`src/pages/gov/GovDashboardPage.tsx`)**: `/app/:govRole/dashboard` with State → District → Block → Cluster → School drill-down.
- **Admin Hierarchy (`src/pages/gov/HierarchyPage.tsx`)**: 7-level hierarchy tree/table, optional level config, CRUD, bulk CSV import.
- **Master Management (`src/pages/gov/MasterManagementPage.tsx`)**: 9 master categories, parent-child links, dependency validation, activity log.
- **Role Management (`src/pages/gov/RoleManagementPage.tsx`)**: Role scope & permission matrix editor.
- **School Registry (`src/pages/gov/SchoolRegistryPage.tsx`)**: UDISE+ registry + 8-tab School Dossier.
- **Programmes (`src/pages/gov/ProgrammesPage.tsx`)**: Programme lifecycle, geo/school coverage, milestones, issues, interventions.
- **Operations (`src/pages/gov/OperationsPage.tsx`)**: 11 operational modules (Readiness, Training, Devices, Field Visits, Grievances, Helpdesk, Circulars, Approvals, Data Quality, Bulk Import, Audit Trails).
- **MIS Reports (`src/pages/gov/ReportsPage.tsx`)**: 12 configurable reports + A4 print + CSV export.
- **Checklist (`src/pages/gov/ChecklistPage.tsx`)**: Step 1–10 checklist & route inventory.

### 2.2 Critical Architectural Inconsistencies Found (To Fix in Phase 3)
1. **No Real Auth or Session Isolation**: `AuthPage` accepts any email/8-char string; `/app/*` routes are accessible without a valid JWT session.
2. **Client-Side Role Switcher in Production**: `GlobalModal` ("Switch role") lets any user assume `State Nodal Officer` or `Platform Super Admin`. Must be disabled in production builds (`import.meta.env.PROD`) and enforced server-side via JWT + `UserRoleAssignment`.
3. **Frontend-Trusted Scope State**: `useAppStore` stores `roleId` and `scope` (`districtId`, `blockId`, `schoolId`) purely in client memory. Phase 3 backend must enforce scopes server-side from database `AccessScope` records and never trust client-supplied `organizationId` or `scope` overrides.
4. **Incomplete Role Reconciliation (19 active vs 24 proposed templates)**:
   - Phase 1 originally listed `State Admin`, `District Admin`, `Block Admin`, `Content Creator`, `Academic Reviewer`, and `Assessment Manager`.
   - Phase 2 has 19 roles (`student`, `teacher`, `academic`, `school`, `principal`, `parent`, `organization`, `department`, `state-nodal`, `district-nodal`, `block-nodal`, `cluster-coordinator`, `mis-officer`, `academic-expert`, `field-monitor`, `teacher-trainer`, `auditor`, `helpdesk`, `super-admin`).
   - Adding/mapping the 5 academic/admin specializations (`content-creator`, `academic-reviewer`, `assessment-manager`, `state-admin`, `district-admin`, plus `block-admin` -> 25 total/24 role templates reconciled) ensures complete RBAC coverage in PostgreSQL seed data.
5. **Non-Gov `ModulePage` Stubs & Missing Core Registries**: Teacher, Student, Guardian, Academic Session, Curriculum, Assessment, and PAL workflows currently fall back to `ModulePage` with static 4-row mock arrays. Phase 3 creates normalized PostgreSQL tables and `/api/v1` endpoints for all registries and academic foundations.
6. **Hardcoded `coastalpradesh` Workspace & Mixed Mock Services**: `govService.ts` wraps synchronous Zustand reads instead of real REST calls with token refresh, loading/error states, and query invalidation.

---

## 3. Screen-to-API Endpoint Mapping (`/api/v1`)

| Frontend Screen / Flow | Backend Module(s) | Primary `/api/v1` Endpoints |
|---|---|---|
| `/auth/login`, `/auth/signup`, `/auth/forgot-password`, `/onboarding/setup` | Authentication, Users, Organizations | `POST /auth/register`, `POST /auth/login`, `POST /auth/refresh`, `POST /auth/logout`, `POST /auth/verify-email`, `POST /auth/forgot-password`, `POST /auth/reset-password`, `POST /auth/invitations/accept`, `GET /auth/me` |
| `GovDashboardPage` (State/District/Block/School) | Reporting, Geographic Hierarchy, School Registry | `GET /reporting/dashboard`, `GET /reporting/drilldown`, `GET /hierarchy/nodes` |
| `HierarchyPage` | Geographic Hierarchy | `GET /hierarchy/levels`, `PATCH /hierarchy/levels/:id`, `GET /hierarchy/nodes`, `POST /hierarchy/nodes`, `PATCH /hierarchy/nodes/:id`, `PATCH /hierarchy/nodes/:id/status`, `POST /hierarchy/bulk-import` |
| `MasterManagementPage` | Master Management | `GET /masters`, `GET /masters/:id`, `POST /masters`, `PATCH /masters/:id`, `PATCH /masters/:id/status`, `GET /masters/:id/dependencies`, `POST /masters/import`, `GET /masters/export` |
| `RoleManagementPage` | Roles, Permissions | `GET /roles`, `POST /roles`, `PATCH /roles/:id`, `GET /permissions`, `PUT /roles/:id/permissions`, `PUT /roles/:id/scopes`, `POST /roles/assign` |
| `SchoolRegistryPage` & 8-Tab Dossier | School Registry, Student/Teacher Registries, Programmes, Audit | `GET /schools`, `POST /schools`, `GET /schools/:id/dossier`, `PATCH /schools/:id`, `POST /schools/bulk-import` |
| `ProgrammesPage` | Government Programmes | `GET /programmes`, `POST /programmes`, `GET /programmes/:id`, `PATCH /programmes/:id`, `POST /programmes/:id/milestones`, `PATCH /programmes/:id/milestones/:milestoneId`, `POST /programmes/:id/issues`, `PATCH /programmes/:id/issues/:issueId` |
| `OperationsPage` — School Readiness | School Readiness | `GET /readiness`, `POST /readiness`, `PATCH /readiness/:id/review` |
| `OperationsPage` — Teacher Training | Teacher Training | `GET /trainings`, `POST /trainings`, `PATCH /trainings/:id/progress` |
| `OperationsPage` — Device Management | Device Management | `GET /devices`, `POST /devices`, `PATCH /devices/:id/status`, `POST /devices/allocate` |
| `OperationsPage` — Field Monitoring | Field Monitoring | `GET /field-visits`, `POST /field-visits`, `PATCH /field-visits/:id` |
| `OperationsPage` — Grievances & Helpdesk | Grievances, Helpdesk | `GET /grievances`, `POST /grievances`, `PATCH /grievances/:id`, `GET /helpdesk/tickets`, `POST /helpdesk/tickets`, `PATCH /helpdesk/tickets/:id` |
| `OperationsPage` — Circulars & Approvals | Circulars, Approvals | `GET /circulars`, `POST /circulars`, `POST /circulars/:id/acknowledge`, `GET /approvals`, `POST /approvals/:id/decision` |
| `OperationsPage` — Data Quality, Bulk Import, Audit | Data Quality, Reporting/Import, Audit Logs | `GET /data-quality/issues`, `PATCH /data-quality/issues/:id/resolve`, `GET /imports`, `POST /imports/:entity/validate`, `POST /imports/:entity/commit`, `GET /audit-logs` |
| `ReportsPage` | Reporting | `GET /reporting/catalog`, `GET /reporting/run/:reportKey`, `POST /reporting/export` |
| Student / Teacher / Academic Foundations | Students, Teachers, Guardians, Academic, Curriculum, Competencies, Assessments, PAL | `GET /students`, `POST /students`, `GET /guardians`, `GET /teachers`, `POST /teachers`, `GET /academic/sessions`, `GET /academic/enrollments`, `GET /curriculum/competencies`, `GET /assessments` |

---

## 4. Phase 3 Implementation Checklist (Sequential Sequence)

1. Existing codebase audit & role reconciliation — **In Progress**
2. Normalized Entity Relationship Diagram (ERD) — **In Progress**
3. Backend project setup (`backend/` with Express, TypeScript, Zod, Pino, Swagger, Vitest, Supertest)
4. Prisma schema foundation across all 15 database domains
5. Incremental PostgreSQL migrations & synthetic seed script *(Requires live PostgreSQL `DATABASE_URL`)*
6. Real Authentication (Register, Login, Refresh Token Rotation, Argon2id, Rate Limiting, Email Verification, Password Reset, Invitations, Session Revocation)
7. Dynamic Role, Permission & Scope Authorization Engine (Deny-by-default + Org/State/District/Block/Cluster/School scope guards)
8. Master Management APIs (CRUD, parent-child, dependency validation, import/export, activity history)
9. Government Hierarchy APIs (Configurable levels, tree/list, CRUD, bulk import)
10. School Registry & Dossier APIs (UDISE+ validation, infrastructure, 8-tab dossier aggregation)
11. Student, Guardian & Teacher Registry APIs + Bulk CSV/Excel validation & templates
12. Academic Management APIs (Sessions, grades, sections, subjects, enrollments, teacher allocations, transfers, promotions)
13. Government Programme APIs (Config, coverage, schools, milestones, issues, monitoring)
14. Government Operational APIs (Readiness, Devices, Training, Field Visits, Grievances, Helpdesk, Circulars, Approvals, Data Quality, Notifications)
15. Centralized Audit Trail & Governance (Immutable logs, sensitive access logging, data retention/consent endpoints)
16. Reporting & MIS Export APIs
17. Frontend API integration (`src/services/apiClient.ts`, JWT refresh interceptor, real auth/CRUD/loading/error states, remove dev role switcher in prod)
18. Automated Vitest + Supertest suite against dedicated `learniq_test` PostgreSQL DB
19. Swagger/OpenAPI docs, Postman collection, Backup & Recovery documentation
20. Final verification & Implementation Status Report
