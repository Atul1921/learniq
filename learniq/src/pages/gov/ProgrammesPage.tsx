import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AnimatePresence } from 'framer-motion'
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Compass,
  FileBarChart2,
  MapPin,
  Plus,
  School,
  Target,
} from 'lucide-react'
import { DrawerPanel, ProgressBar, SimulatedBanner, StatusBadge, TabBar, UiCard } from '../../components/ui/primitives'
import { useAppStore } from '../../store/useAppStore'
import { useGovStore } from '../../store/useGovStore'
import type { ProgrammeRecord } from '../../types/gov'

type ProgTab = 'overview' | 'coverage' | 'milestones' | 'readiness' | 'issues' | 'interventions' | 'reports'

export function ProgrammesPage() {
  const navigate = useNavigate()
  const programmes = useGovStore((s) => s.programmes)
  const schools = useGovStore((s) => s.schools)
  const nodes = useGovStore((s) => s.hierarchyNodes)
  const masters = useGovStore((s) => s.masters)
  const addProgramme = useGovStore((s) => s.addProgramme)
  const updateMilestone = useGovStore((s) => s.updateProgrammeMilestone)
  const addIssue = useGovStore((s) => s.addProgrammeIssue)
  const resolveIssue = useGovStore((s) => s.resolveProgrammeIssue)
  const notify = useAppStore((s) => s.notify)

  const [selectedId, setSelectedId] = useState(programmes[0]?.id ?? '')
  const [activeTab, setActiveTab] = useState<ProgTab>('overview')
  const [createOpen, setCreateOpen] = useState(false)

  // New programme form state
  const [newName, setNewName] = useState('')
  const [newCode, setNewCode] = useState('PRG-2026-NEW')
  const [newCategory, setNewCategory] = useState('Foundational Literacy & Numeracy (FLN)')
  const [newDistricts, setNewDistricts] = useState<string[]>(['dist-01'])
  const [newSchools, setNewSchools] = useState<string[]>(['sch-01', 'sch-02'])
  const [newObjective, setNewObjective] = useState('')
  const [newIssueTitle, setNewIssueTitle] = useState('')

  const prog = useMemo(
    () => programmes.find((p) => p.id === selectedId) ?? programmes[0],
    [programmes, selectedId],
  )

  const programmeCategories = masters.filter((m) => m.category === 'programme' && m.status === 'Active')
  const districts = nodes.filter((n) => n.level === 'district')
  const enrolledSchools = schools.filter((s) => prog?.schoolIds.includes(s.id))

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newName.trim()) return
    const created: Omit<ProgrammeRecord, 'id'> = {
      code: newCode,
      name: newName.trim(),
      category: newCategory,
      academicSession: '2024–25',
      status: 'Active',
      ownerRole: 'State Nodal Officer',
      districtIds: newDistricts,
      blockIds: [],
      schoolIds: newSchools,
      targetGroups: ['Grades 1–5 Priority Cohort'],
      academicObjectives: [newObjective || 'Improve foundational competency mastery by +15%'],
      implementationPct: 15,
      readinessPct: 80,
      milestones: [
        {
          id: `ms-${Date.now()}`,
          title: 'School readiness & baseline orientation',
          targetDate: '2026-12-20',
          completionPct: 25,
          status: 'In Progress',
        },
      ],
      issues: [],
      interventions: [],
    }
    addProgramme(created)
    notify(`Programme "${newName}" created`)
    setNewName('')
    setCreateOpen(false)
  }

  return (
    <div className="space-y-4">
      <SimulatedBanner label="Government Programme Lifecycle · Configuration, Geographic Coverage, Milestones, Issues & Interventions" />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-[Manrope] text-lg font-bold text-[#173f4a]">
            Active Education Programmes ({programmes.length})
          </h2>
          <p className="text-xs text-[#698487]">
            Select any programme to manage coverage, school readiness, milestones, issues, and interventions.
          </p>
        </div>
        <button type="button" className="button-primary" onClick={() => setCreateOpen(true)}>
          <Plus size={14} /> Create Programme
        </button>
      </div>

      {/* Programme Listing Cards */}
      <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
        {programmes.map((p) => {
          const isSelected = p.id === prog?.id
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => setSelectedId(p.id)}
              className={`rounded-xl border p-3.5 text-left transition ${
                isSelected
                  ? 'border-[#087ea4] bg-[#f2faf7] shadow-xs'
                  : 'border-[#e7eeec] bg-white hover:border-[#9ed5c5]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[10px] font-bold text-[#087ea4]">{p.code}</span>
                <StatusBadge status={p.status} />
              </div>
              <div className="mt-2 font-[Manrope] text-xs font-bold text-[#173f4a]">{p.name}</div>
              <div className="mt-2 text-[11px] text-[#6d8588]">
                {p.schoolIds.length} schools · {p.districtIds.length} districts
              </div>
              <div className="mt-2.5">
                <div className="mb-1 flex justify-between text-[10px] font-semibold text-[#47686b]">
                  <span>Implementation</span>
                  <span>{p.implementationPct}%</span>
                </div>
                <ProgressBar value={p.implementationPct} />
              </div>
            </button>
          )
        })}
      </div>

      {/* Selected Programme Detail Workspace */}
      {prog && (
        <UiCard className="space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#edf2ef] pb-3">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded bg-[#eaf7f3] px-2 py-0.5 font-mono text-[10px] font-bold text-[#087e85]">
                  {prog.code}
                </span>
                <StatusBadge status={prog.status} />
                <span className="text-xs text-[#738d90]">Owner: {prog.ownerRole}</span>
              </div>
              <h3 className="mt-1 font-[Manrope] text-lg font-bold text-[#173f4a]">{prog.name}</h3>
            </div>
            <button
              type="button"
              className="button-outline"
              onClick={() => navigate('/app/department/mis-reports')}
            >
              <FileBarChart2 size={14} /> Open Programme MIS Report
            </button>
          </div>

          <TabBar<ProgTab>
            active={activeTab}
            onChange={setActiveTab}
            tabs={[
              { id: 'overview', label: 'Config & Objectives' },
              { id: 'coverage', label: 'Geo & Schools', count: enrolledSchools.length },
              { id: 'milestones', label: 'Milestones', count: prog.milestones.length },
              { id: 'readiness', label: 'School Readiness' },
              { id: 'issues', label: 'Operational Issues', count: prog.issues.length },
              { id: 'interventions', label: 'Interventions', count: prog.interventions.length },
              { id: 'reports', label: 'Programme Reports' },
            ]}
          />

          {activeTab === 'overview' && (
            <div className="grid gap-4 md:grid-cols-2 text-xs">
              <div className="rounded-xl border border-[#ebf1ef] p-3.5">
                <div className="text-[10px] font-bold tracking-wider text-[#7d9597] uppercase">
                  Programme Configuration
                </div>
                <div className="mt-2 space-y-1.5 text-[#35595e]">
                  <div>
                    <b>Category:</b> {prog.category}
                  </div>
                  <div>
                    <b>Academic Session:</b> {prog.academicSession}
                  </div>
                  <div>
                    <b>Target Student Groups:</b> {prog.targetGroups.join(', ')}
                  </div>
                  <div>
                    <b>Implementation Progress:</b> {prog.implementationPct}%
                  </div>
                </div>
              </div>
              <div className="rounded-xl border border-[#ebf1ef] p-3.5">
                <div className="text-[10px] font-bold tracking-wider text-[#7d9597] uppercase">
                  Academic Objectives
                </div>
                <ul className="mt-2 space-y-1.5 text-[#35595e]">
                  {prog.academicObjectives.map((obj) => (
                    <li key={obj} className="flex items-start gap-2">
                      <Target size={13} className="mt-0.5 shrink-0 text-[#087ea4]" />
                      <span>{obj}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {activeTab === 'coverage' && (
            <div className="space-y-3 text-xs">
              <div className="flex flex-wrap gap-2">
                {prog.districtIds.map((dId) => {
                  const d = nodes.find((n) => n.id === dId)
                  return (
                    <span
                      key={dId}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#d6ece5] bg-[#f3fbf8] px-3 py-1.5 font-semibold text-[#087e85]"
                    >
                      <MapPin size={13} /> {d?.name ?? dId}
                    </span>
                  )
                })}
              </div>
              <div className="grid gap-2.5 sm:grid-cols-2">
                {enrolledSchools.map((s) => (
                  <div
                    key={s.id}
                    className="flex items-center justify-between rounded-xl border border-[#e8efec] p-3"
                  >
                    <div>
                      <div className="font-bold text-[#173f4a]">{s.name}</div>
                      <div className="text-[11px] text-[#758f91]">
                        UDISE+ {s.udiseCode} · {s.studentStrength} learners
                      </div>
                    </div>
                    <StatusBadge status={s.readinessStatus} />
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'milestones' && (
            <div className="space-y-2.5 text-xs">
              {prog.milestones.map((m) => (
                <div
                  key={m.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#e7efec] p-3"
                >
                  <div className="min-w-[220px] flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-[#173f4a]">{m.title}</span>
                      <StatusBadge status={m.status} />
                    </div>
                    <div className="mt-1 text-[11px] text-[#748e91]">Target Date: {m.targetDate}</div>
                    <div className="mt-2 max-w-md">
                      <ProgressBar value={m.completionPct} />
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-[#087ea4]">{m.completionPct}%</span>
                    <button
                      type="button"
                      className="button-quiet"
                      onClick={() => {
                        const next = Math.min(100, m.completionPct + 25)
                        updateMilestone(prog.id, m.id, next)
                        notify(`Milestone updated to ${next}%`)
                      }}
                    >
                      +25% Progress
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'readiness' && (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 text-xs">
              {enrolledSchools.map((s) => (
                <div key={s.id} className="rounded-xl border border-[#e7efec] p-3">
                  <div className="flex items-center justify-between">
                    <School size={15} className="text-[#087ea4]" />
                    <StatusBadge status={s.readinessStatus} />
                  </div>
                  <div className="mt-2 font-bold text-[#173f4a]">{s.name}</div>
                  <div className="mt-1 text-[11px] text-[#738d90]">
                    Power: {s.electricityAvailable} · Net: {s.internetAvailable}
                  </div>
                  <div className="mt-2 flex items-center justify-between font-semibold">
                    <span>Readiness Score</span>
                    <span className="text-[#087ea4]">{s.readinessScore}%</span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'issues' && (
            <div className="space-y-3 text-xs">
              <div className="flex flex-wrap gap-2">
                <input
                  value={newIssueTitle}
                  onChange={(e) => setNewIssueTitle(e.target.value)}
                  placeholder="Log new operational issue for this programme..."
                  className="h-9 flex-1 rounded-lg border border-[#dce8e4] px-3"
                />
                <button
                  type="button"
                  className="button-primary"
                  onClick={() => {
                    if (!newIssueTitle.trim()) return
                    addIssue(prog.id, {
                      title: newIssueTitle.trim(),
                      severity: 'Medium',
                      locationLabel: 'Block Coordination Unit',
                      status: 'Open',
                      owner: 'Block Nodal Officer',
                    })
                    setNewIssueTitle('')
                    notify('Operational issue logged')
                  }}
                >
                  Log Issue
                </button>
              </div>
              {prog.issues.map((iss) => (
                <div
                  key={iss.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#e7efec] p-3"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <AlertCircle size={14} className="text-[#d68f38]" />
                      <b className="text-[#173f4a]">{iss.title}</b>
                      <StatusBadge status={iss.severity} />
                      <StatusBadge status={iss.status} />
                    </div>
                    <div className="mt-1 text-[11px] text-[#738d90]">
                      {iss.locationLabel} · Owner: {iss.owner} · Reported {iss.reportedAt}
                    </div>
                  </div>
                  {iss.status !== 'Resolved' && (
                    <button
                      type="button"
                      className="button-quiet"
                      onClick={() => {
                        resolveIssue(prog.id, iss.id)
                        notify('Issue marked resolved')
                      }}
                    >
                      <CheckCircle2 size={13} className="inline" /> Resolve
                    </button>
                  )}
                </div>
              ))}
              {!prog.issues.length && (
                <div className="rounded-xl border border-[#edf2ef] p-4 text-center text-[#7c9496]">
                  No operational issues reported for this programme.
                </div>
              )}
            </div>
          )}

          {activeTab === 'interventions' && (
            <div className="grid gap-3 md:grid-cols-2 text-xs">
              {prog.interventions.map((intv) => (
                <div key={intv.id} className="rounded-xl border border-[#e7efec] p-3.5">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[#173f4a]">{intv.title}</span>
                    <StatusBadge status={intv.status} />
                  </div>
                  <div className="mt-1 text-[11px] text-[#6d8588]">
                    Target Competency: {intv.targetCompetency}
                  </div>
                  <div className="mt-2 flex justify-between text-[11px] font-semibold">
                    <span>
                      {intv.schoolsCount} schools · {intv.learnersTargeted} learners
                    </span>
                    <span className="text-[#087ea4]">{intv.effectivenessPct}% effectiveness</span>
                  </div>
                  <div className="mt-1.5">
                    <ProgressBar value={intv.effectivenessPct} />
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'reports' && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#e5efec] bg-[#f7fbf9] p-4 text-xs">
              <div>
                <div className="font-bold text-[#173f4a]">Programme Implementation & Impact Reports</div>
                <p className="mt-0.5 text-[#698487]">
                  Generate A4 printable previews, PDF summaries, and CSV exports in the MIS Report Center.
                </p>
              </div>
              <button
                type="button"
                className="button-primary"
                onClick={() => navigate('/app/department/mis-reports')}
              >
                Open MIS Report Center <ArrowRight size={14} />
              </button>
            </div>
          )}
        </UiCard>
      )}

      {/* Create Programme Drawer */}
      <AnimatePresence>
        {createOpen && (
          <DrawerPanel
            title="Create Government Programme"
            subtitle="PROGRAMME CONFIGURATION"
            wide
            onClose={() => setCreateOpen(false)}
          >
            <form onSubmit={handleCreate} className="space-y-3 text-xs">
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="grid gap-1 font-semibold text-[#3f5f63]">
                  Programme Code
                  <input
                    required
                    value={newCode}
                    onChange={(e) => setNewCode(e.target.value)}
                    className="h-9 rounded-lg border border-[#dce8e4] px-2.5 font-mono"
                  />
                </label>
                <label className="grid gap-1 font-semibold text-[#3f5f63]">
                  Programme Category (from Masters)
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    className="h-9 rounded-lg border border-[#dce8e4] px-2.5"
                  >
                    {programmeCategories.map((c) => (
                      <option key={c.id} value={c.name}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <label className="grid gap-1 font-semibold text-[#3f5f63]">
                Programme Title
                <input
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="e.g. District Numeracy Catch-Up Mission"
                  className="h-9 rounded-lg border border-[#dce8e4] px-2.5"
                />
              </label>

              <label className="grid gap-1 font-semibold text-[#3f5f63]">
                Primary Academic Objective
                <input
                  value={newObjective}
                  onChange={(e) => setNewObjective(e.target.value)}
                  placeholder="e.g. Achieve 80% foundational mastery across Grades 3–5"
                  className="h-9 rounded-lg border border-[#dce8e4] px-2.5"
                />
              </label>

              <div>
                <div className="mb-1 font-semibold text-[#3f5f63]">Geographic Coverage (Districts)</div>
                <div className="flex flex-wrap gap-2">
                  {districts.map((d) => {
                    const checked = newDistricts.includes(d.id)
                    return (
                      <button
                        key={d.id}
                        type="button"
                        onClick={() =>
                          setNewDistricts((prev) =>
                            checked ? prev.filter((x) => x !== d.id) : [...prev, d.id],
                          )
                        }
                        className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold ${
                          checked ? 'border-[#087ea4] bg-[#eaf7f2] text-[#087ea4]' : 'border-[#dce8e4]'
                        }`}
                      >
                        {d.name}
                      </button>
                    )
                  })}
                </div>
              </div>

              <div>
                <div className="mb-1 font-semibold text-[#3f5f63]">School Selection ({newSchools.length} selected)</div>
                <div className="max-h-40 space-y-1 overflow-y-auto rounded-lg border border-[#e3ece9] p-2">
                  {schools.map((s) => {
                    const checked = newSchools.includes(s.id)
                    return (
                      <label key={s.id} className="flex items-center gap-2 rounded p-1 hover:bg-[#f6fbf9]">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() =>
                            setNewSchools((prev) =>
                              checked ? prev.filter((x) => x !== s.id) : [...prev, s.id],
                            )
                          }
                        />
                        <span>
                          {s.name} ({s.udiseCode})
                        </span>
                      </label>
                    )
                  })}
                </div>
              </div>

              <div className="flex justify-end gap-2 border-t border-[#ebf1ef] pt-3">
                <button type="button" className="button-quiet" onClick={() => setCreateOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="button-primary">
                  <Compass size={14} /> Launch Programme
                </button>
              </div>
            </form>
          </DrawerPanel>
        )}
      </AnimatePresence>
    </div>
  )
}
