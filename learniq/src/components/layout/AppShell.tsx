import { useEffect, type ReactNode } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import {
  Activity,
  ArrowRight,
  Award,
  Bell,
  BookOpen,
  BookOpenCheck,
  BrainCircuit,
  CalendarDays,
  Check,
  CheckSquare,
  ChevronDown,
  ChevronRight,
  CircleHelp,
  ClipboardCheck,
  Compass,
  Database,
  FileBarChart2,
  FileCheck2,
  FileText,
  Globe,
  GraduationCap,
  Headphones,
  Home,
  Laptop,
  Layers3,
  ListChecks,
  Megaphone,
  Menu,
  MessageSquareWarning,
  Moon,
  MoreHorizontal,
  PanelLeftClose,
  School,
  Search,
  Settings2,
  ShieldCheck,
  Sparkles,
  Sun,
  Target,
  TrendingUp,
  UploadCloud,
  UserCheck,
  Users,
  WifiOff,
  type LucideIcon,
} from 'lucide-react'
import { getRoleById, getRoleByPath, routeForLink } from '../../config/roles'
import { t } from '../../i18n/translations'
import { titleCase } from '../../lib/utils'
import { useAppStore } from '../../store/useAppStore'
import { useGovStore } from '../../store/useGovStore'
import type { LanguageCode } from '../../types/gov'
import { AssistantDrawer } from '../overlays/AssistantDrawer'
import { CommandPalette } from '../overlays/CommandPalette'
import { GlobalModal } from '../overlays/GlobalModals'

function iconFor(label: string, i: number): LucideIcon {
  const map: Record<string, LucideIcon> = {
    Overview: Home,
    'Executive Dashboard': Home,
    'Academic Overview': Home,
    'My Learning': BookOpen,
    Subjects: Layers3,
    'Learning Path': Compass,
    'AI Personal Teacher': Sparkles,
    'Practice Zone': Target,
    Assessments: FileText,
    'Learning Gaps': Activity,
    'Recovery Plans': TrendingUp,
    'Revision Center': BrainCircuit,
    Assignments: BookOpenCheck,
    'Intelligence Profile': Activity,
    Achievements: Award,
    'Learning Passport': ShieldCheck,
    'Progress Reports': TrendingUp,
    'Learning Calendar': CalendarDays,
    Students: Users,
    Teachers: GraduationCap,
    'My Classes': Layers3,
    'AI Teacher Copilot': Sparkles,
    'Classroom Orchestrator': BrainCircuit,
    'Question Bank': FileText,
    'Learning Analytics': Activity,
    'School Registry': School,
    'Admin Hierarchy': Layers3,
    'Master Management': Database,
    'Role Management': ShieldCheck,
    Programmes: Compass,
    'Teacher Training': UserCheck,
    'Device Management': Laptop,
    'School Readiness': ClipboardCheck,
    'Field Monitoring': Activity,
    'Grievance Management': MessageSquareWarning,
    Helpdesk: Headphones,
    'Circular Management': Megaphone,
    'Approval Workflows': CheckSquare,
    'Data Quality': FileCheck2,
    'Bulk Data Import': UploadCloud,
    'Audit Trails': ShieldCheck,
    'MIS Reports': FileBarChart2,
    'Implementation Checklist': ListChecks,
  }
  return map[label] ?? [Home, Users, BookOpen, Activity, FileText, Settings2][i % 6]
}

export function AppShell({ children }: { children: ReactNode }) {
  const location = useLocation()
  const navigate = useNavigate()

  const roleId = useAppStore((s) => s.roleId)
  const setRoleId = useAppStore((s) => s.setRoleId)
  const dark = useAppStore((s) => s.dark)
  const toggleDark = useAppStore((s) => s.toggleDark)
  const lowBandwidth = useAppStore((s) => s.lowBandwidth)
  const toggleLowBandwidth = useAppStore((s) => s.toggleLowBandwidth)
  const language = useAppStore((s) => s.language)
  const setLanguage = useAppStore((s) => s.setLanguage)
  const session = useAppStore((s) => s.session)
  const workspaceName = useAppStore((s) => s.workspaceName)
  const collapsed = useAppStore((s) => s.collapsed)
  const toggleCollapsed = useAppStore((s) => s.toggleCollapsed)
  const mobileMenu = useAppStore((s) => s.mobileMenu)
  const setMobileMenu = useAppStore((s) => s.setMobileMenu)
  const assistantOpen = useAppStore((s) => s.assistantOpen)
  const setAssistantOpen = useAppStore((s) => s.setAssistantOpen)
  const notificationsOpen = useAppStore((s) => s.notificationsOpen)
  const setNotificationsOpen = useAppStore((s) => s.setNotificationsOpen)
  const unreadNotifications = useAppStore((s) => s.unreadNotifications)
  const markAllNotificationsRead = useAppStore((s) => s.markAllNotificationsRead)
  const commandOpen = useAppStore((s) => s.commandOpen)
  const setCommandOpen = useAppStore((s) => s.setCommandOpen)
  const modal = useAppStore((s) => s.modal)
  const setModal = useAppStore((s) => s.setModal)
  const toast = useAppStore((s) => s.toast)
  const clearToast = useAppStore((s) => s.clearToast)
  const scope = useAppStore((s) => s.scope)

  const hierarchyNodes = useGovStore((s) => s.hierarchyNodes)

  // Synchronize URL base -> active roleId cleanly
  useEffect(() => {
    const matched = getRoleByPath(location.pathname)
    if (matched && matched.id !== roleId) {
      setRoleId(matched.id)
    }
  }, [location.pathname, roleId, setRoleId])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setCommandOpen(!commandOpen)
      }
      if (e.key === 'Escape') {
        setCommandOpen(false)
        setModal('')
        setNotificationsOpen(false)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [commandOpen, setCommandOpen, setModal, setNotificationsOpen])

  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => clearToast(), 3000)
    return () => clearTimeout(timer)
  }, [toast, clearToast])

  const role = getRoleById(roleId)
  const segment = location.pathname.split('/').filter(Boolean).at(-1) ?? ''
  const isDashboard = location.pathname.endsWith('/dashboard') || location.pathname === role.base
  const current = isDashboard
    ? role.category === 'government'
      ? 'Executive Dashboard'
      : 'Overview'
    : titleCase(decodeURIComponent(segment))

  const go = (to: string) => {
    navigate(to)
    setMobileMenu(false)
    setCommandOpen(false)
    window.scrollTo(0, 0)
  }

  const scopeLabel =
    hierarchyNodes.find(
      (n) => n.id === (scope.schoolId || scope.clusterId || scope.blockId || scope.districtId || scope.stateId),
    )?.name ?? 'Coastal Pradesh'

  return (
    <div className={`app-shell ${dark ? 'dark-mode' : ''} ${lowBandwidth ? 'low-bandwidth' : ''}`}>
      <aside className={`sidebar ${collapsed ? 'is-collapsed' : ''} ${mobileMenu ? 'mobile-open' : ''}`}>
        <div className="brand-row">
          <button className="brand-mark" onClick={() => go('/')} aria-label="LearnIQ home">
            <span className="brand-wave">⌁</span>
          </button>
          {!collapsed && (
            <button className="brand-name" onClick={() => go('/')}>
              learn<span>iq</span>
              <sup>®</sup>
            </button>
          )}
          <button
            className="icon-button collapse-btn"
            title="Collapse sidebar"
            onClick={toggleCollapsed}
          >
            <PanelLeftClose size={17} />
          </button>
        </div>

        <button className="org-switch" onClick={() => setModal('Switch workspace')}>
          <span className="org-avatar">{workspaceName.slice(0, 1)}</span>
          {!collapsed && (
            <>
              <span className="org-info">
                <strong className="truncate">{workspaceName}</strong>
                <small>{scopeLabel}</small>
              </span>
              <ChevronDown size={15} />
            </>
          )}
        </button>

        {!collapsed && <div className="role-label">{t(language, 'currentWorkspace')}</div>}
        <button className="role-switch" onClick={() => setModal('Switch role')}>
          <span className="role-icon">
            <role.icon size={15} />
          </span>
          {!collapsed && (
            <>
              <span className="truncate">{role.label}</span>
              <ChevronDown size={14} className="role-chevron" />
            </>
          )}
        </button>

        <nav className="side-nav" aria-label="Main navigation">
          {role.groups.map((group) => (
            <div className="nav-group" key={group.label}>
              {!collapsed && <div className="nav-heading">{group.label}</div>}
              {group.links.map((link, i) => {
                const Icon = iconFor(link, i)
                const targetPath = routeForLink(role, link)
                const active =
                  location.pathname === targetPath ||
                  ((link === 'Overview' || link === 'Executive Dashboard' || link === 'Academic Overview') &&
                    isDashboard)
                return (
                  <button
                    key={link}
                    className={`nav-link ${active ? 'active' : ''}`}
                    onClick={() => go(targetPath)}
                    title={collapsed ? link : undefined}
                  >
                    <Icon size={16} />
                    {!collapsed && <span>{link}</span>}
                    {!collapsed && link === 'Approval Workflows' && <i className="nav-count">2</i>}
                    {!collapsed && link === 'Learning Gaps' && <i className="nav-count">3</i>}
                  </button>
                )
              })}
            </div>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <button className="nav-link" onClick={() => setModal('Help & support')}>
            <CircleHelp size={16} />
            {!collapsed && <span>{t(language, 'helpSupport')}</span>}
          </button>
          <button className="nav-link" onClick={() => setModal('Settings')}>
            <Settings2 size={16} />
            {!collapsed && <span>{t(language, 'settings')}</span>}
          </button>
          <div className="user-card">
            <span className="user-avatar">AM</span>
            {!collapsed && (
              <>
                <span className="user-meta">
                  <strong>Alex Morgan</strong>
                  <small>{role.label}</small>
                </span>
                <MoreHorizontal size={17} />
              </>
            )}
          </div>
        </div>
      </aside>

      {mobileMenu && (
        <button
          className="mobile-scrim"
          onClick={() => setMobileMenu(false)}
          aria-label="Close navigation"
        />
      )}

      <div className="main-column">
        <header className="topbar">
          <button
            className="icon-button mobile-menu-btn"
            onClick={() => setMobileMenu(true)}
            aria-label="Open menu"
          >
            <Menu size={20} />
          </button>

          <div className="breadcrumbs">
            <span>{workspaceName}</span>
            <ChevronRight size={14} />
            <strong>{current}</strong>
          </div>

          <div className="top-actions">
            <button className="search-trigger" onClick={() => setCommandOpen(true)}>
              <Search size={15} />
              <span className="truncate">{t(language, 'searchPlaceholder')}</span>
              <kbd>⌘K</kbd>
            </button>

            <button
              className={`hidden items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-semibold sm:inline-flex ${
                lowBandwidth
                  ? 'border-[#087ea4] bg-[#eaf7f2] text-[#087ea4]'
                  : 'border-[#e6eeeb] bg-white text-[#678285]'
              }`}
              title="Toggle low-bandwidth rural connectivity mode"
              onClick={toggleLowBandwidth}
            >
              <WifiOff size={13} />
              <span>{t(language, 'lowBandwidth')}</span>
            </button>

            <label className="hidden items-center gap-1 rounded-lg border border-[#e6eeeb] bg-white px-2 py-1 text-[11px] text-[#526e72] md:inline-flex">
              <Globe size={13} className="text-[#087ea4]" />
              <select
                aria-label="Select interface language"
                value={language}
                onChange={(e) => setLanguage(e.target.value as LanguageCode)}
                className="bg-transparent text-[11px] font-semibold outline-none"
              >
                <option value="en">EN</option>
                <option value="hi">HI</option>
                <option value="ta">TA</option>
              </select>
            </label>

            <button
              className="icon-button top-ai"
              title="Open AI assistant"
              onClick={() => setAssistantOpen(true)}
            >
              <Sparkles size={18} />
            </button>

            <div className="relative">
              <button
                className="icon-button"
                title="Notifications"
                onClick={() => setNotificationsOpen(!notificationsOpen)}
              >
                <Bell size={18} />
                {unreadNotifications > 0 && <i className="notification-dot" />}
              </button>
              {notificationsOpen && (
                <div className="popover notif-pop">
                  <div className="popover-head">
                    <strong>Notifications</strong>
                    <button onClick={markAllNotificationsRead}>Mark all read</button>
                  </div>
                  {[
                    {
                      t: '2 Readiness reviews pending approval',
                      s: 'Approval Workflows · 18 min ago',
                      I: ClipboardCheck,
                      c: 'aqua',
                      to: `${role.category === 'government' ? role.base : '/app/department'}/approval-workflows`,
                    },
                    {
                      t: 'Circular DIR-SE/2026/114 published',
                      s: 'Midline Baseline Window · 2 hours ago',
                      I: Megaphone,
                      c: 'peach',
                      to: `${role.category === 'government' ? role.base : '/app/department'}/circular-management`,
                    },
                    {
                      t: 'Data Quality check detected 2 open flags',
                      s: 'School Registry & Devices · Yesterday',
                      I: FileCheck2,
                      c: 'lime',
                      to: `${role.category === 'government' ? role.base : '/app/department'}/data-quality`,
                    },
                  ].map(({ t: title, s, I, c, to }) => (
                    <button
                      key={title}
                      className="notif-item w-full text-left hover:bg-[#f6fbf9]"
                      onClick={() => {
                        setNotificationsOpen(false)
                        go(to)
                      }}
                    >
                      <span className={`notif-icon ${c}`}>
                        <I size={15} />
                      </span>
                      <span>
                        <b>{title}</b>
                        <small>{s}</small>
                      </span>
                    </button>
                  ))}
                  <button
                    className="notif-footer"
                    onClick={() => {
                      setNotificationsOpen(false)
                      go('/app/department/audit-trails')
                    }}
                  >
                    Open Audit & Activity Log <ArrowRight size={14} />
                  </button>
                </div>
              )}
            </div>

            <button className="icon-button" title="Toggle theme" onClick={toggleDark}>
              {dark ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <button className="top-avatar" onClick={() => setModal('My profile')}>
              AM
            </button>
          </div>
        </header>

        <main className="page-content">
          <div className="page-toolbar no-print">
            <div>
              <div className="eyebrow">
                {role.label.toUpperCase()} WORKSPACE <span>·</span> {session} <span>·</span> {scopeLabel}
              </div>
              <h1>
                {isDashboard
                  ? roleId === 'student'
                    ? 'Your learning, in flow.'
                    : role.category === 'government'
                      ? t(language, 'govDashboardTitle')
                      : `${role.label} Overview`
                  : current}
              </h1>
            </div>
            <div className="toolbar-actions">
              <button className="session-select" onClick={() => setModal('Academic session')}>
                <CalendarDays size={15} /> {session} <ChevronDown size={14} />
              </button>
              <button
                className="session-select"
                onClick={() => go('/app/department/implementation-checklist')}
                title="View Phase 2 Checklist & Route Inventory"
              >
                <ListChecks size={15} /> Checklist & Routes
              </button>
            </div>
          </div>

          {children}
        </main>

        <footer className="app-footer">
          <span>© 2026 LearnIQ · Ocean Intelligence · {t(language, 'simulatedNotice')}</span>
          <span>
            <i className="status-dot" /> {t(language, 'allSystemsOperational')}
          </span>
        </footer>
      </div>

      <AnimatePresence>
        {assistantOpen && (
          <AssistantDrawer
            close={() => setAssistantOpen(false)}
            contextLabel={`${role.label} · ${current}`}
          />
        )}
      </AnimatePresence>
      <AnimatePresence>
        {commandOpen && (
          <CommandPalette
            close={() => setCommandOpen(false)}
            role={role}
            go={go}
            openAssistant={() => {
              setCommandOpen(false)
              setAssistantOpen(true)
            }}
          />
        )}
      </AnimatePresence>
      <AnimatePresence>
        {modal && <GlobalModal title={modal} close={() => setModal('')} />}
      </AnimatePresence>
      <AnimatePresence>
        {toast && (
          <motion.div
            className="toast"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
          >
            <span className="toast-check">
              <Check size={14} />
            </span>
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
