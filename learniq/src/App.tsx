import { Navigate, Route, Routes, useParams } from 'react-router-dom'
import { AppShell } from './components/layout/AppShell'
import { getRoleById } from './config/roles'
import { titleCase } from './lib/utils'
import { ChecklistPage } from './pages/gov/ChecklistPage'
import { GovDashboardPage } from './pages/gov/GovDashboardPage'
import { HierarchyPage } from './pages/gov/HierarchyPage'
import { MasterManagementPage } from './pages/gov/MasterManagementPage'
import { OperationsPage } from './pages/gov/OperationsPage'
import { ProgrammesPage } from './pages/gov/ProgrammesPage'
import { ReportsPage } from './pages/gov/ReportsPage'
import { RoleManagementPage } from './pages/gov/RoleManagementPage'
import { SchoolRegistryPage } from './pages/gov/SchoolRegistryPage'
import { AuthPage } from './pages/public/AuthPage'
import { PublicSite } from './pages/public/PublicSite'
import { ModulePage } from './pages/shared/ModulePage'
import { StudentDashboard } from './pages/student/StudentDashboard'

const GOV_DASHBOARD_BASES = new Set([
  'department',
  'state-nodal',
  'district-nodal',
  'block-nodal',
  'cluster-coordinator',
  'mis-officer',
  'academic-expert',
  'field-monitor',
  'teacher-trainer',
  'auditor',
  'helpdesk',
  'super-admin',
])

function WorkspaceRouter() {
  const { roleBase = 'student', pageSlug = 'dashboard' } = useParams<{
    roleBase: string
    pageSlug?: string
  }>()

  const role = getRoleById(roleBase)

  if (pageSlug === 'dashboard' || pageSlug === '') {
    if (roleBase === 'student') return <StudentDashboard />
    if (GOV_DASHBOARD_BASES.has(roleBase) || role.category === 'government') {
      return <GovDashboardPage />
    }
    return <ModulePage page="Overview" />
  }

  switch (pageSlug) {
    case 'admin-hierarchy':
      return <HierarchyPage />
    case 'master-management':
      return <MasterManagementPage />
    case 'role-management':
      return <RoleManagementPage />
    case 'school-registry':
      return <SchoolRegistryPage />
    case 'programmes':
      return <ProgrammesPage />
    case 'school-readiness':
      return <OperationsPage initialSection="readiness" />
    case 'teacher-training':
      return <OperationsPage initialSection="training" />
    case 'device-management':
      return <OperationsPage initialSection="devices" />
    case 'field-monitoring':
      return <OperationsPage initialSection="monitoring" />
    case 'grievance-management':
      return <OperationsPage initialSection="grievances" />
    case 'helpdesk':
      return <OperationsPage initialSection="helpdesk" />
    case 'circular-management':
      return <OperationsPage initialSection="circulars" />
    case 'approval-workflows':
      return <OperationsPage initialSection="approvals" />
    case 'data-quality':
      return <OperationsPage initialSection="quality" />
    case 'bulk-data-import':
      return <OperationsPage initialSection="import" />
    case 'audit-trails':
      return <OperationsPage initialSection="audit" />
    case 'mis-reports':
      return <ReportsPage />
    case 'implementation-checklist':
      return <ChecklistPage />
    default:
      return <ModulePage page={titleCase(pageSlug)} />
  }
}

export default function App() {
  return (
    <Routes>
      {/* Public Marketing & Legal Routes */}
      <Route path="/" element={<PublicSite />} />
      <Route path="/product" element={<PublicSite />} />
      <Route path="/features" element={<PublicSite />} />
      <Route path="/solutions" element={<PublicSite />} />
      <Route path="/how-it-works" element={<PublicSite />} />
      <Route path="/pricing" element={<PublicSite />} />
      <Route path="/resources" element={<PublicSite />} />
      <Route path="/about" element={<PublicSite />} />
      <Route path="/contact" element={<PublicSite />} />
      <Route path="/demo" element={<PublicSite />} />
      <Route path="/privacy" element={<PublicSite />} />
      <Route path="/terms" element={<PublicSite />} />

      {/* Auth & Onboarding Routes */}
      <Route path="/auth/*" element={<AuthPage />} />
      <Route path="/onboarding/*" element={<AuthPage />} />

      {/* Authenticated / Workspace App Routes */}
      <Route
        path="/app/:roleBase"
        element={
          <AppShell>
            <WorkspaceRouter />
          </AppShell>
        }
      />
      <Route
        path="/app/:roleBase/:pageSlug"
        element={
          <AppShell>
            <WorkspaceRouter />
          </AppShell>
        }
      />

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
