# Phase 3 — PostgreSQL & Prisma Entity Relationship Design (ERD)

## 1. Modular Monolith Architecture

```
backend/
├── src/
│   ├── config/          # Env validation (Zod), CORS, Helmet, Rate Limit, Swagger
│   ├── lib/             # Prisma client, Pino logger, Argon2id, JWT, Error classes
│   ├── adapters/        # Future adapters: Redis/BullMQ, Socket.IO, S3 Storage, pgvector/AI
│   ├── middleware/      # requestId, authenticate, authorize(permission, scope), auditContext
│   └── modules/         # Modular Monolith Domains (Routes -> Controllers -> Services -> Repositories -> Schemas -> Policies -> Tests)
│       ├── auth/
│       ├── users/
│       ├── organizations/
│       ├── roles/
│       ├── permissions/
│       ├── hierarchy/
│       ├── masters/
│       ├── schools/
│       ├── students/
│       ├── teachers/
│       ├── guardians/
│       ├── academic/
│       ├── curriculum/
│       ├── competencies/
│       ├── content/
│       ├── learning/
│       ├── assessments/
│       ├── adaptive/
│       ├── recovery/
│       ├── programmes/
│       ├── readiness/
│       ├── devices/
│       ├── trainings/
│       ├── monitoring/
│       ├── grievances/
│       ├── helpdesk/
│       ├── circulars/
│       ├── approvals/
│       ├── notifications/
│       ├── reporting/
│       ├── audit/
│       ├── data-quality/
│       └── ai-intelligence/
```

---

## 2. Normalized Entity Relationship Diagram (15 Domains)

```mermaid
erDiagram
  Organization ||--o{ OrganizationMembership : has
  User ||--|| UserProfile : owns
  User ||--o{ OrganizationMembership : belongs
  User ||--o{ RefreshSession : holds
  User ||--o{ VerificationToken : receives
  User ||--o{ UserRoleAssignment : assigned
  Role ||--o{ UserRoleAssignment : grants
  Role ||--o{ RolePermission : maps
  Permission ||--o{ RolePermission : defines
  UserRoleAssignment ||--o{ AccessScope : scoped_by

  Organization ||--o{ HierarchyLevelConfig : configures
  Country ||--o{ State : contains
  State ||--o{ District : contains
  District ||--o{ Block : contains
  Block ||--o{ Cluster : contains
  Cluster ||--o{ VillageWard : contains
  Cluster ||--o{ School : contains

  School ||--|| SchoolInfrastructure : has
  School ||--o{ SchoolReadinessAssessment : evaluated_by
  School ||--o{ SchoolProgrammeParticipation : enrolled_in
  School ||--o{ Section : organizes
  AcademicSession ||--o{ StudentEnrollment : tracks
  AcademicSession ||--o{ TeacherDeployment : tracks

  StudentProfile ||--o{ StudentEnrollment : has
  StudentProfile ||--o{ StudentGuardianLink : linked_to
  GuardianProfile ||--o{ StudentGuardianLink : links
  StudentProfile ||--o{ SchoolTransfer : records
  Grade ||--o{ Section : splits
  Grade ||--o{ ClassSubjectMapping : maps
  Subject ||--o{ ClassSubjectMapping : taught_in
  TeacherProfile ||--o{ TeacherDeployment : deployed_to
  TeacherProfile ||--o{ TeacherClassAssignment : teaches

  CurriculumVersion ||--o{ Chapter : structures
  Subject ||--o{ CurriculumVersion : versioned_by
  Chapter ||--o{ LearningOutcome : defines
  Competency ||--o{ CompetencyPrerequisite : requires
  Course ||--o{ CourseSection : contains
  CourseSection ||--o{ Lesson : contains
  Lesson ||--o{ LessonProgress : tracked_by
  Course ||--o{ Assignment : assigns
  Assignment ||--o{ AssignmentSubmission : receives

  QuestionBank ||--o{ Question : holds
  Question ||--o{ QuestionVersion : versions
  QuestionVersion ||--o{ QuestionOption : offers
  Assessment ||--o{ AssessmentSection : contains
  Assessment ||--o{ AssessmentAttempt : taken_by
  AssessmentAttempt ||--o{ AssessmentResponse : submits
  AssessmentAttempt ||--o{ CompetencyResult : scores

  StudentProfile ||--|| StudentLearningProfile : owns
  StudentLearningProfile ||--o{ CompetencyMasteryRecord : tracks
  CompetencyMasteryRecord ||--o{ MasteryEvidence : backed_by
  StudentLearningProfile ||--o{ LearningPath : follows
  LearningPath ||--o{ LearningPathActivity : steps

  StudentProfile ||--o{ LearningGap : exhibits
  LearningGap ||--o{ GapEvidence : evidenced_by
  LearningGap ||--o{ RecoveryPlan : addressed_by
  RecoveryPlan ||--o{ LearningIntervention : executes
  RecoveryPlan ||--o{ ReassessmentRecord : verifies
  ReassessmentRecord ||--o{ RetentionVerificationRecord : confirms

  Programme ||--o{ ProgrammeObjective : defines
  Programme ||--o{ ProgrammeCoverage : covers
  Programme ||--o{ SchoolProgrammeParticipation : enrolls
  Programme ||--o{ ProgrammeMilestone : tracks
  Programme ||--o{ ProgrammeMonitoringRecord : monitors

  School ||--o{ Device : owns
  Device ||--o{ DeviceAllocation : assigned
  TeacherTrainingBatch ||--o{ TeacherTrainingParticipant : enrolls
  School ||--o{ FieldVisit : inspected_by
  School ||--o{ Grievance : files
  School ||--o{ HelpdeskTicket : opens
  Circular ||--o{ CircularAcknowledgment : acknowledged_by
  ApprovalWorkflow ||--o{ AuditLog : recorded_in

  Organization ||--o{ MasterRecord : owns
  MasterRecord ||--o{ MasterActivityHistory : logs
  User ||--o{ AuditLog : triggers
  User ||--o{ ConsentRecord : grants
  ReportConfiguration ||--o{ ReportExportJob : generates
  Organization ||--o{ DataQualityIssue : flags
  Organization ||--o{ NotificationRecord : dispatches

  User ||--o{ AiConversation : initiates
  AiConversation ||--o{ AiMessage : contains
  AiMessage ||--o{ AiFeedback : rated_by
  ApprovedKnowledgeSource ||--o{ AiAcademicReview : reviewed_by
```

---

## 3. Data Integrity & Governance Guarantees

1. **No Cascading Deletion of Protected History**:
   - `AssessmentAttempt`, `AssessmentResponse`, `StudentEnrollment`, `SchoolTransfer`, `AuditLog`, `DataAccessLog`, and `RetentionVerificationRecord` use `onDelete: Restrict` and soft-archival (`status: ARCHIVED` / `archivedAt`) rather than cascade deletion.
2. **Scope-Aware Composite Indexes**:
   - Tables carry `organizationId` plus geographic foreign keys (`stateId`, `districtId`, `blockId`, `clusterId`, `schoolId`) with composite indexes `[organizationId, districtId, status]` and `[schoolId, academicSessionId]`.
3. **Audit & Security Minimization**:
   - `AuditLog` never persists passwords, JWTs, refresh token hashes, or Aadhaar-like identifiers.
   - `RefreshSession` stores only SHA-256 hashed refresh tokens with `familyId` for reuse detection & rotation revocation.
4. **Future Infrastructure Readiness (Phase 4+)**:
   - `adapters/queue.ts` (BullMQ / Redis interface with synchronous fallback when Redis is absent on host).
   - `adapters/realtime.ts` (Socket.IO gateway interface).
   - `adapters/storage.ts` (S3-compatible object storage interface for exports & resources).
   - `adapters/vector.ts` (`pgvector` embedding & AI tutor stub interface — disabled until Phase 4+).
