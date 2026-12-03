import {
  Activity,
  Award,
  BookOpenCheck,
  ClipboardCheck,
  Compass,
  Database,
  FileBarChart2,
  GraduationCap,
  Headphones,
  Layers3,
  MapPin,
  School,
  ShieldCheck,
  UserCheck,
  Users,
} from 'lucide-react'
import type { ModulePermissionKey, PermissionAction, RoleDefinition, RoleScopeConfig } from '../types/gov'
import { slugify } from '../lib/utils'

const fullPerms = (
  overrides?: Partial<Record<ModulePermissionKey, Partial<Record<PermissionAction, boolean>>>>,
): Record<ModulePermissionKey, Record<PermissionAction, boolean>> => {
  const keys: ModulePermissionKey[] = [
    'dashboard',
    'hierarchy',
    'masters',
    'roles',
    'schools',
    'programmes',
    'operations',
    'reports',
    'audit',
  ]
  const base: Record<ModulePermissionKey, Record<PermissionAction, boolean>> = {} as Record<
    ModulePermissionKey,
    Record<PermissionAction, boolean>
  >
  for (const k of keys) {
    base[k] = {
      view: true,
      create: true,
      edit: true,
      approve: true,
      export: true,
      ...(overrides?.[k] ?? {}),
    }
  }
  return base
}

const readOnlyPerms = (
  editableModules: ModulePermissionKey[] = [],
  approvableModules: ModulePermissionKey[] = [],
): Record<ModulePermissionKey, Record<PermissionAction, boolean>> => {
  const keys: ModulePermissionKey[] = [
    'dashboard',
    'hierarchy',
    'masters',
    'roles',
    'schools',
    'programmes',
    'operations',
    'reports',
    'audit',
  ]
  const base: Record<ModulePermissionKey, Record<PermissionAction, boolean>> = {} as Record<
    ModulePermissionKey,
    Record<PermissionAction, boolean>
  >
  for (const k of keys) {
    const canEdit = editableModules.includes(k)
    const canApprove = approvableModules.includes(k)
    base[k] = {
      view: true,
      create: canEdit,
      edit: canEdit,
      approve: canApprove,
      export: true,
    }
  }
  return base
}

const makeScope = (partial: Partial<RoleScopeConfig>): RoleScopeConfig => ({
  geographicLevel: 'state',
  assignedUnitIds: ['state-cp'],
  institutionalScope: ['All Government Schools', 'PM SHRI Schools', 'KGBV Residential'],
  academicGrades: ['Grades 1–3 (FLN)', 'Grades 4–5 (Preparatory)', 'Grades 6–8 (Middle)'],
  academicSubjects: ['Mathematics', 'Science', 'English', 'Foundational Literacy'],
  modulePermissions: fullPerms(),
  ...partial,
})

const GOV_ADMIN_GROUPS = [
  {
    label: 'EXECUTIVE INTELLIGENCE',
    links: ['Executive Dashboard', 'School Registry', 'Admin Hierarchy', 'Programmes'],
  },
  {
    label: 'GOVERNANCE & MASTERS',
    links: ['Master Management', 'Role Management', 'Approval Workflows', 'Circular Management'],
  },
  {
    label: 'FIELD & QUALITY OPS',
    links: [
      'School Readiness',
      'Teacher Training',
      'Device Management',
      'Field Monitoring',
      'Grievance Management',
      'Helpdesk',
    ],
  },
  {
    label: 'DATA, MIS & COMPLIANCE',
    links: [
      'MIS Reports',
      'Data Quality',
      'Bulk Data Import',
      'Audit Trails',
      'Implementation Checklist',
    ],
  },
]

export const ROLES: RoleDefinition[] = [
  {
    id: 'student',
    label: 'Student',
    category: 'core',
    base: '/app/student',
    icon: GraduationCap,
    description: 'Personalized adaptive PAL workspace for government and partner school learners.',
    groups: [
      {
        label: 'LEARN',
        links: ['Overview', 'My Learning', 'Subjects', 'Learning Path', 'AI Personal Teacher', 'Practice Zone'],
      },
      {
        label: 'ASSESS & IMPROVE',
        links: ['Assessments', 'Learning Gaps', 'Recovery Plans', 'Revision Center', 'Assignments'],
      },
      {
        label: 'MY JOURNEY',
        links: ['Intelligence Profile', 'Achievements', 'Learning Passport', 'Progress Reports', 'Learning Calendar'],
      },
    ],
    defaultScope: makeScope({
      geographicLevel: 'school',
      assignedUnitIds: ['sch-01'],
      modulePermissions: readOnlyPerms([]),
    }),
  },
  {
    id: 'teacher',
    label: 'Teacher',
    category: 'core',
    base: '/app/teacher',
    icon: Users,
    description: 'Classroom orchestration, baseline/formative review, and targeted learning interventions.',
    groups: [
      {
        label: 'TEACHING',
        links: ['Overview', 'My Classes', 'Students', 'Classroom Orchestrator', 'Lesson Planner', 'AI Teacher Copilot'],
      },
      {
        label: 'ASSESSMENT',
        links: ['Assignments', 'Assessments', 'Question Bank', 'Answer Evaluation', 'Gradebook'],
      },
      {
        label: 'STUDENT INTELLIGENCE',
        links: ['Learning Gaps', 'Learning Interventions', 'Student Progress', 'Teacher Training', 'Reports'],
      },
      {
        label: 'COMMUNICATION',
        links: ['Circular Management', 'Announcements', 'Helpdesk'],
      },
    ],
    defaultScope: makeScope({
      geographicLevel: 'school',
      assignedUnitIds: ['sch-01'],
      modulePermissions: readOnlyPerms(['operations']),
    }),
  },
  {
    id: 'academic',
    label: 'Academic team',
    category: 'core',
    base: '/app/academic',
    icon: BookOpenCheck,
    description: 'Curriculum alignment, competency frameworks, and academic quality review.',
    groups: [
      {
        label: 'ACADEMIC DESIGN',
        links: [
          'Academic Overview',
          'Curriculum Management',
          'Competency Framework',
          'Master Management',
          'Knowledge Graph',
          'AI Curriculum Compiler',
        ],
      },
      {
        label: 'CONTENT STUDIO',
        links: ['Content Library', 'Course Builder', 'Question Bank', 'Assessment Management', 'Academic Quality'],
      },
    ],
    defaultScope: makeScope({
      geographicLevel: 'state',
      modulePermissions: readOnlyPerms(['masters', 'programmes']),
    }),
  },
  {
    id: 'school',
    label: 'School admin',
    category: 'core',
    base: '/app/school',
    icon: School,
    description: 'School-level UDISE+ profile, readiness, devices, teachers, and operations.',
    groups: [
      {
        label: 'SCHOOL MANAGEMENT',
        links: ['Overview', 'School Registry', 'Admin Hierarchy', 'Students', 'Teachers', 'Academic Sessions'],
      },
      {
        label: 'OPERATIONS & READINESS',
        links: ['School Readiness', 'Device Management', 'Teacher Training', 'Circular Management', 'Helpdesk'],
      },
      {
        label: 'LEARNING INTELLIGENCE',
        links: ['Programmes', 'MIS Reports', 'Data Quality'],
      },
    ],
    defaultScope: makeScope({
      geographicLevel: 'school',
      assignedUnitIds: ['sch-01'],
      modulePermissions: readOnlyPerms(['schools', 'operations']),
    }),
  },
  {
    id: 'principal',
    label: 'Principal',
    category: 'core',
    base: '/app/principal',
    icon: Award,
    description: 'School leadership oversight for outcomes, readiness, and teacher engagement.',
    groups: [
      {
        label: 'SCHOOL LEADERSHIP',
        links: [
          'Overview',
          'School Registry',
          'School Readiness',
          'Approval Workflows',
          'Teacher Training',
          'Programmes',
          'MIS Reports',
        ],
      },
    ],
    defaultScope: makeScope({
      geographicLevel: 'school',
      assignedUnitIds: ['sch-01'],
      modulePermissions: readOnlyPerms(['schools', 'operations'], ['operations']),
    }),
  },
  {
    id: 'parent',
    label: 'Parent / guardian',
    category: 'core',
    base: '/app/parent',
    icon: Users,
    description: 'Family view of learner progress, attendance, and low-pressure home practice.',
    groups: [
      {
        label: 'YOUR FAMILY',
        links: [
          'Overview',
          'My Children',
          'Academic Progress',
          'Learning Gaps',
          'Attendance',
          'Assessments',
          'Learning Recommendations',
          'Teacher Communication',
        ],
      },
    ],
    defaultScope: makeScope({
      geographicLevel: 'school',
      assignedUnitIds: ['sch-01'],
      modulePermissions: readOnlyPerms([]),
    }),
  },
  {
    id: 'organization',
    label: 'Organization admin',
    category: 'core',
    base: '/app/organization',
    icon: Layers3,
    description: 'Multi-school governance, institutional configuration, and analytics.',
    groups: [
      {
        label: 'ORGANIZATION',
        links: [
          'Overview',
          'Admin Hierarchy',
          'School Registry',
          'Role Management',
          'Master Management',
          'Programmes',
          'MIS Reports',
        ],
      },
    ],
    defaultScope: makeScope({
      geographicLevel: 'district',
      assignedUnitIds: ['dist-01'],
      modulePermissions: fullPerms(),
    }),
  },
  {
    id: 'department',
    label: 'Department admin',
    category: 'government',
    base: '/app/department',
    icon: Activity,
    description: 'Full State Education Department command center with drill-down MIS & governance.',
    groups: GOV_ADMIN_GROUPS,
    defaultScope: makeScope({
      geographicLevel: 'state',
      assignedUnitIds: ['state-cp'],
      modulePermissions: fullPerms(),
    }),
  },
  {
    id: 'state-nodal',
    label: 'State Nodal Officer',
    category: 'government',
    base: '/app/state-nodal',
    icon: ShieldCheck,
    description: 'Statewide administrative oversight, programme governance, approvals, and MIS.',
    groups: GOV_ADMIN_GROUPS,
    defaultScope: makeScope({
      geographicLevel: 'state',
      assignedUnitIds: ['state-cp'],
      modulePermissions: fullPerms(),
    }),
  },
  {
    id: 'district-nodal',
    label: 'District Nodal Officer',
    category: 'government',
    base: '/app/district-nodal',
    icon: MapPin,
    description: 'District-level oversight across blocks, clusters, schools, readiness, and programmes.',
    groups: [
      {
        label: 'DISTRICT COMMAND',
        links: ['Executive Dashboard', 'Admin Hierarchy', 'School Registry', 'Programmes'],
      },
      {
        label: 'DISTRICT OPERATIONS',
        links: [
          'School Readiness',
          'Field Monitoring',
          'Teacher Training',
          'Device Management',
          'Approval Workflows',
          'Grievance Management',
          'Circular Management',
        ],
      },
      {
        label: 'MIS & QUALITY',
        links: ['MIS Reports', 'Data Quality', 'Audit Trails'],
      },
    ],
    defaultScope: makeScope({
      geographicLevel: 'district',
      assignedUnitIds: ['dist-01'],
      modulePermissions: readOnlyPerms(['schools', 'programmes', 'operations'], ['operations', 'schools']),
    }),
  },
  {
    id: 'block-nodal',
    label: 'Block Nodal Officer',
    category: 'government',
    base: '/app/block-nodal',
    icon: Compass,
    description: 'Block/Taluka coordination of clusters, school readiness, devices, and field visits.',
    groups: [
      {
        label: 'BLOCK GOVERNANCE',
        links: ['Executive Dashboard', 'Admin Hierarchy', 'School Registry', 'Programmes'],
      },
      {
        label: 'BLOCK OPERATIONS',
        links: [
          'School Readiness',
          'Field Monitoring',
          'Device Management',
          'Teacher Training',
          'Grievance Management',
          'Helpdesk',
          'Circular Management',
        ],
      },
      {
        label: 'REPORTING',
        links: ['MIS Reports', 'Data Quality', 'Audit Trails'],
      },
    ],
    defaultScope: makeScope({
      geographicLevel: 'block',
      assignedUnitIds: ['blk-01'],
      modulePermissions: readOnlyPerms(['schools', 'operations']),
    }),
  },
  {
    id: 'cluster-coordinator',
    label: 'Cluster Coordinator',
    category: 'government',
    base: '/app/cluster-coordinator',
    icon: Users,
    description: 'CRC school visits, academic mentoring, readiness verification, and teacher support.',
    groups: [
      {
        label: 'CLUSTER WORKSPACE',
        links: ['Executive Dashboard', 'School Registry', 'Field Monitoring', 'School Readiness'],
      },
      {
        label: 'SUPPORT & REPORTS',
        links: ['Teacher Training', 'Device Management', 'Helpdesk', 'Circular Management', 'MIS Reports'],
      },
    ],
    defaultScope: makeScope({
      geographicLevel: 'cluster',
      assignedUnitIds: ['clu-01'],
      modulePermissions: readOnlyPerms(['operations']),
    }),
  },
  {
    id: 'mis-officer',
    label: 'MIS Officer',
    category: 'government',
    base: '/app/mis-officer',
    icon: Database,
    description: 'Hierarchy maintenance, master management, UDISE+ registry, bulk import, and MIS reports.',
    groups: [
      {
        label: 'MIS & REGISTRIES',
        links: ['Executive Dashboard', 'Admin Hierarchy', 'Master Management', 'School Registry'],
      },
      {
        label: 'DATA PIPELINES',
        links: ['Bulk Data Import', 'Data Quality', 'MIS Reports', 'Audit Trails', 'Implementation Checklist'],
      },
    ],
    defaultScope: makeScope({
      geographicLevel: 'state',
      assignedUnitIds: ['state-cp'],
      modulePermissions: readOnlyPerms(['hierarchy', 'masters', 'schools', 'reports'], ['schools']),
    }),
  },
  {
    id: 'academic-expert',
    label: 'Academic Expert',
    category: 'government',
    base: '/app/academic-expert',
    icon: BookOpenCheck,
    description: 'Competency framework, FLN & grade mastery analysis, programme objectives, and academic review.',
    groups: [
      {
        label: 'ACADEMIC GOVERNANCE',
        links: ['Executive Dashboard', 'Master Management', 'Programmes', 'School Registry'],
      },
      {
        label: 'QUALITY & REPORTS',
        links: ['Teacher Training', 'Approval Workflows', 'MIS Reports', 'Audit Trails'],
      },
    ],
    defaultScope: makeScope({
      geographicLevel: 'state',
      assignedUnitIds: ['state-cp'],
      modulePermissions: readOnlyPerms(['masters', 'programmes'], ['programmes']),
    }),
  },
  {
    id: 'field-monitor',
    label: 'Field Monitoring Officer',
    category: 'government',
    base: '/app/field-monitor',
    icon: ClipboardCheck,
    description: 'On-site inspection logs, school readiness checks, device verification, and issue escalation.',
    groups: [
      {
        label: 'FIELD INSPECTION',
        links: ['Executive Dashboard', 'Field Monitoring', 'School Readiness', 'School Registry'],
      },
      {
        label: 'VERIFICATION',
        links: ['Device Management', 'Grievance Management', 'Data Quality', 'MIS Reports', 'Audit Trails'],
      },
    ],
    defaultScope: makeScope({
      geographicLevel: 'district',
      assignedUnitIds: ['dist-01'],
      modulePermissions: readOnlyPerms(['operations']),
    }),
  },
  {
    id: 'teacher-trainer',
    label: 'Teacher Trainer',
    category: 'government',
    base: '/app/teacher-trainer',
    icon: UserCheck,
    description: 'DIET & block teacher training batches, attendance, competency focus, and engagement tracking.',
    groups: [
      {
        label: 'CAPACITY BUILDING',
        links: ['Executive Dashboard', 'Teacher Training', 'Programmes', 'School Registry'],
      },
      {
        label: 'ANALYTICS & RESOURCES',
        links: ['Circular Management', 'MIS Reports', 'Helpdesk'],
      },
    ],
    defaultScope: makeScope({
      geographicLevel: 'district',
      assignedUnitIds: ['dist-01'],
      modulePermissions: readOnlyPerms(['operations']),
    }),
  },
  {
    id: 'auditor',
    label: 'Department Auditor',
    category: 'government',
    base: '/app/auditor',
    icon: FileBarChart2,
    description: 'Independent verification of audit trails, retention checks, approvals, and data integrity.',
    groups: [
      {
        label: 'AUDIT & COMPLIANCE',
        links: ['Executive Dashboard', 'Audit Trails', 'Approval Workflows', 'Data Quality'],
      },
      {
        label: 'EVIDENCE & REPORTS',
        links: ['School Registry', 'Programmes', 'MIS Reports', 'Implementation Checklist'],
      },
    ],
    defaultScope: makeScope({
      geographicLevel: 'state',
      assignedUnitIds: ['state-cp'],
      modulePermissions: readOnlyPerms([], ['audit', 'operations']),
    }),
  },
  {
    id: 'helpdesk',
    label: 'Helpdesk Officer',
    category: 'government',
    base: '/app/helpdesk',
    icon: Headphones,
    description: 'Support ticket triage, grievance resolution, device replacement coordination, and circulars.',
    groups: [
      {
        label: 'SUPPORT DESK',
        links: ['Executive Dashboard', 'Helpdesk', 'Grievance Management', 'Device Management'],
      },
      {
        label: 'COMMUNICATION',
        links: ['Circular Management', 'School Registry', 'MIS Reports', 'Audit Trails'],
      },
    ],
    defaultScope: makeScope({
      geographicLevel: 'state',
      assignedUnitIds: ['state-cp'],
      modulePermissions: readOnlyPerms(['operations']),
    }),
  },
  {
    id: 'super-admin',
    label: 'Platform super admin',
    category: 'specialized',
    base: '/app/super-admin',
    icon: ShieldCheck,
    description: 'Cross-tenant platform governance, role matrices, system health, and architecture readiness.',
    groups: [
      {
        label: 'PLATFORM GOVERNANCE',
        links: [
          'Executive Dashboard',
          'Admin Hierarchy',
          'Master Management',
          'Role Management',
          'School Registry',
          'Programmes',
        ],
      },
      {
        label: 'OPERATIONS & DATA',
        links: ['Approval Workflows', 'Data Quality', 'Bulk Data Import', 'Audit Trails', 'MIS Reports'],
      },
      {
        label: 'ARCHITECTURE',
        links: ['Implementation Checklist', 'Global Settings'],
      },
    ],
    defaultScope: makeScope({
      geographicLevel: 'state',
      assignedUnitIds: ['state-cp'],
      modulePermissions: fullPerms(),
    }),
  },
]

export function getRoleById(id: string): RoleDefinition {
  return ROLES.find((r) => r.id === id) ?? ROLES[0]
}

export function getRoleByPath(pathname: string): RoleDefinition | undefined {
  return ROLES.find((r) => pathname === r.base || pathname.startsWith(`${r.base}/`))
}

export function routeForLink(role: RoleDefinition, label: string): string {
  if (label === 'Overview' || label === 'Executive Dashboard' || label === 'Academic Overview') {
    return `${role.base}/dashboard`
  }
  return `${role.base}/${slugify(label)}`
}
