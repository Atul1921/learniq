import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowRight, Check, Plus, Sparkles, X } from 'lucide-react'
import { ROLES } from '../../config/roles'
import { LANGUAGE_LABELS } from '../../i18n/translations'
import { useAppStore } from '../../store/useAppStore'
import type { LanguageCode } from '../../types/gov'

export function GlobalModal({
  title,
  close,
}: {
  title: string
  close: () => void
}) {
  const navigate = useNavigate()
  const roleId = useAppStore((s) => s.roleId)
  const setRoleId = useAppStore((s) => s.setRoleId)
  const workspaceName = useAppStore((s) => s.workspaceName)
  const setWorkspaceName = useAppStore((s) => s.setWorkspaceName)
  const session = useAppStore((s) => s.session)
  const setSession = useAppStore((s) => s.setSession)
  const dark = useAppStore((s) => s.dark)
  const toggleDark = useAppStore((s) => s.toggleDark)
  const lowBandwidth = useAppStore((s) => s.lowBandwidth)
  const toggleLowBandwidth = useAppStore((s) => s.toggleLowBandwidth)
  const language = useAppStore((s) => s.language)
  const setLanguage = useAppStore((s) => s.setLanguage)
  const notify = useAppStore((s) => s.notify)

  const [value, setValue] = useState('')
  const [error, setError] = useState('')
  const [selectedSession, setSelectedSession] = useState(session)

  const isRole = title === 'Switch role'
  const isWorkspace = title === 'Switch workspace'
  const isSettings = title === 'Settings'
  const isSession = title === 'Academic session'
  const isCreate = title.startsWith('Create ')

  const govRoles = ROLES.filter((r) => r.category === 'government')
  const coreRoles = ROLES.filter((r) => r.category !== 'government')

  const pickRole = (id: string, base: string) => {
    setRoleId(id)
    close()
    navigate(`${base}/dashboard`)
  }

  return (
    <motion.div
      className="modal-backdrop"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onMouseDown={close}
    >
      <motion.div
        className="modal-card"
        style={isRole ? { width: 'min(640px, 100%)' } : undefined}
        initial={{ opacity: 0, y: 12, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 8 }}
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <div>
            <span className="section-kicker">
              {isRole ? 'ROLE & SCOPE PREVIEW' : isWorkspace ? 'WORKSPACES' : 'LEARNIQ WORKSPACE'}
            </span>
            <h3>{title}</h3>
          </div>
          <button className="icon-button" onClick={close} aria-label="Close modal">
            <X size={18} />
          </button>
        </div>

        {isRole ? (
          <>
            <p className="modal-desc">
              Switch between Government Department roles and Core School/PAL roles. This simulates scoped role
              views without external auth.
            </p>
            <div className="mb-2 text-[10px] font-bold tracking-wider text-[#087ea4] uppercase">
              Government Education Roles (Phase 2)
            </div>
            <div className="role-picker mb-4">
              {govRoles.map((r) => (
                <button
                  key={r.id}
                  className={roleId === r.id ? 'selected' : ''}
                  onClick={() => pickRole(r.id, r.base)}
                >
                  <span className="picker-role-icon">
                    <r.icon size={15} />
                  </span>
                  <span>{r.label}</span>
                  {roleId === r.id && <Check size={15} />}
                </button>
              ))}
            </div>
            <div className="mb-2 text-[10px] font-bold tracking-wider text-[#6e8a8d] uppercase">
              School & Core Roles
            </div>
            <div className="role-picker">
              {coreRoles.map((r) => (
                <button
                  key={r.id}
                  className={roleId === r.id ? 'selected' : ''}
                  onClick={() => pickRole(r.id, r.base)}
                >
                  <span className="picker-role-icon">
                    <r.icon size={15} />
                  </span>
                  <span>{r.label}</span>
                  {roleId === r.id && <Check size={15} />}
                </button>
              ))}
            </div>
          </>
        ) : isWorkspace ? (
          <>
            <p className="modal-desc">Choose an institutional or department tenant workspace to explore.</p>
            {[
              ['Coastal Pradesh Education Dept.', 'State Government MIS & PAL Tenant', 'CP'],
              ['Northstar Academy', 'School Demo Workspace', 'NA'],
              ['Kaveri Delta District Office', 'District Nodal Tenant', 'KD'],
            ].map(([name, sub, code], i) => (
              <button
                key={name}
                className={`workspace-option ${workspaceName === name ? 'selected' : ''}`}
                onClick={() => {
                  setWorkspaceName(name)
                  notify(`Switched workspace to ${name}`)
                }}
              >
                <span className={`org-avatar ${i ? 'org-alt' : ''}`}>{code}</span>
                <span>
                  <b>{name}</b>
                  <small>{sub}</small>
                </span>
                {workspaceName === name && <Check size={16} />}
              </button>
            ))}
          </>
        ) : isSettings ? (
          <div className="mt-3 space-y-3 text-xs">
            <div className="flex items-center justify-between rounded-lg border border-[#e8efec] p-3">
              <div>
                <div className="font-bold text-[#173f4a]">Theme Appearance</div>
                <div className="text-[11px] text-[#7c9496]">Switch between Light and Dark Ocean surfaces</div>
              </div>
              <button className="button-quiet" onClick={toggleDark}>
                {dark ? 'Switch to Light' : 'Switch to Dark'}
              </button>
            </div>
            <div className="flex items-center justify-between rounded-lg border border-[#e8efec] p-3">
              <div>
                <div className="font-bold text-[#173f4a]">Low-Bandwidth Mode</div>
                <div className="text-[11px] text-[#7c9496]">
                  Disables animations, shadows & decorative visuals for rural connectivity
                </div>
              </div>
              <button className="button-quiet" onClick={toggleLowBandwidth}>
                {lowBandwidth ? 'Disable' : 'Enable'}
              </button>
            </div>
            <div className="rounded-lg border border-[#e8efec] p-3">
              <div className="font-bold text-[#173f4a]">Interface Language (Multilingual Architecture)</div>
              <div className="mt-2 flex flex-wrap gap-2">
                {(['en', 'hi', 'ta'] as LanguageCode[]).map((code) => (
                  <button
                    key={code}
                    onClick={() => {
                      setLanguage(code)
                      notify(`Language set to ${LANGUAGE_LABELS[code]}`)
                    }}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-semibold ${
                      language === code
                        ? 'border-[#087ea4] bg-[#eaf7f2] text-[#087ea4]'
                        : 'border-[#e3ece8] text-[#5c787b]'
                    }`}
                  >
                    {LANGUAGE_LABELS[code]}
                  </button>
                ))}
              </div>
            </div>
            <div className="modal-actions">
              <button
                className="button-quiet"
                onClick={() => {
                  close()
                  navigate('/app/department/implementation-checklist')
                }}
              >
                Open Route Inventory
              </button>
              <button className="button-primary" onClick={close}>
                Done <Check size={14} />
              </button>
            </div>
          </div>
        ) : isCreate ? (
          <>
            <p className="modal-desc">Create a new item in your simulated demo workspace.</p>
            <label className="modal-field">
              Name
              <input
                value={value}
                onChange={(e) => {
                  setValue(e.target.value)
                  setError('')
                }}
                placeholder={`Enter ${title.replace('Create ', '').toLowerCase()} name`}
              />
            </label>
            <label className="modal-field">
              Description
              <textarea placeholder="Add a little more detail..." />
            </label>
            {error && <p className="validation-text">{error}</p>}
            <div className="modal-actions">
              <button className="button-quiet" onClick={close}>
                Cancel
              </button>
              <button
                className="button-primary"
                onClick={() =>
                  value.trim()
                    ? notify(`${value} created in demo workspace`)
                    : setError('Please enter a name to continue')
                }
              >
                <Plus size={15} /> Create
              </button>
            </div>
          </>
        ) : (
          <>
            <p className="modal-desc">
              {isSession
                ? 'Choose the academic session used across dashboards and reports.'
                : title === 'Help & support'
                  ? 'Explore Phase 2 guides, helpdesk ticketing, or open the Implementation Checklist.'
                  : 'Review and update your workspace settings.'}
            </p>
            {isSession && (
              <div className="session-options">
                {['2024–25', '2023–24', '2025–26 (Planned)'].map((s, i) => (
                  <button
                    key={s}
                    className={selectedSession === s ? 'selected' : ''}
                    onClick={() => setSelectedSession(s)}
                  >
                    {s}
                    {i === 0 && <small>Current session · Active</small>}
                    {selectedSession === s && <Check size={15} />}
                  </button>
                ))}
              </div>
            )}
            {title === 'Quick actions' && (
              <div className="quick-modal-grid">
                {[
                  { label: 'School Registry', path: '/app/department/school-registry' },
                  { label: 'Admin Hierarchy', path: '/app/department/admin-hierarchy' },
                  { label: 'MIS Reports', path: '/app/department/mis-reports' },
                  { label: 'Bulk Data Import', path: '/app/department/bulk-data-import' },
                ].map((item) => (
                  <button
                    key={item.label}
                    onClick={() => {
                      close()
                      navigate(item.path)
                    }}
                  >
                    <Sparkles size={15} />
                    {item.label}
                    <ArrowRight size={13} />
                  </button>
                ))}
              </div>
            )}
            {title === 'My profile' && (
              <div className="profile-summary">
                <span className="user-avatar large">AM</span>
                <span>
                  <b>Alex Morgan</b>
                  <small>
                    Role: {ROLES.find((r) => r.id === roleId)?.label ?? roleId} · {workspaceName}
                  </small>
                </span>
              </div>
            )}
            {!isSession && title !== 'Quick actions' && title !== 'My profile' && (
              <div className="modal-preview">
                <span className="preview-icon">
                  <Sparkles size={18} />
                </span>
                <div>
                  <b>{title}</b>
                  <small>Simulated Phase 2 preview · Zero live PII</small>
                </div>
              </div>
            )}
            <div className="modal-actions">
              <button className="button-quiet" onClick={close}>
                Close
              </button>
              <button
                className="button-primary"
                onClick={() => {
                  if (isSession) setSession(selectedSession)
                  notify(isSession ? `Academic session switched to ${selectedSession}` : `${title} updated`)
                }}
              >
                {isSession ? 'Apply session' : 'Got it'} <Check size={15} />
              </button>
            </div>
          </>
        )}
      </motion.div>
    </motion.div>
  )
}
