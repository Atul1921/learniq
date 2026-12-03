import { useMemo, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import {
  Check,
  CheckSquare,
  ClipboardCheck,
  FileCheck2,
  Headphones,
  Laptop,
  MapPin,
  Megaphone,
  MessageSquareWarning,
  Plus,
  Search,
  ShieldCheck,
  UploadCloud,
  UserCheck,
} from 'lucide-react'
import { ProgressBar, SimulatedBanner, StatusBadge, UiCard } from '../../components/ui/primitives'
import { useAppStore } from '../../store/useAppStore'
import { useGovStore } from '../../store/useGovStore'
import type { DeviceRecord } from '../../types/gov'

export type OpsSection =
  | 'training'
  | 'devices'
  | 'readiness'
  | 'monitoring'
  | 'grievances'
  | 'helpdesk'
  | 'circulars'
  | 'approvals'
  | 'quality'
  | 'import'
  | 'audit'

const OPS_TABS: { id: OpsSection; label: string; slug: string; icon: typeof UserCheck }[] = [
  { id: 'readiness', label: 'School Readiness', slug: 'school-readiness', icon: ClipboardCheck },
  { id: 'training', label: 'Teacher Training', slug: 'teacher-training', icon: UserCheck },
  { id: 'devices', label: 'Device Management', slug: 'device-management', icon: Laptop },
  { id: 'monitoring', label: 'Field Monitoring', slug: 'field-monitoring', icon: MapPin },
  { id: 'grievances', label: 'Grievances', slug: 'grievance-management', icon: MessageSquareWarning },
  { id: 'helpdesk', label: 'Helpdesk', slug: 'helpdesk', icon: Headphones },
  { id: 'circulars', label: 'Circulars', slug: 'circular-management', icon: Megaphone },
  { id: 'approvals', label: 'Approvals', slug: 'approval-workflows', icon: CheckSquare },
  { id: 'quality', label: 'Data Quality', slug: 'data-quality', icon: FileCheck2 },
  { id: 'import', label: 'Bulk Import', slug: 'bulk-data-import', icon: UploadCloud },
  { id: 'audit', label: 'Audit Trails', slug: 'audit-trails', icon: ShieldCheck },
]

export function OperationsPage({ initialSection }: { initialSection: OpsSection }) {
  const location = useLocation()
  const navigate = useNavigate()
  const notify = useAppStore((s) => s.notify)

  const schools = useGovStore((s) => s.schools)
  const trainings = useGovStore((s) => s.trainings)
  const addTrainingBatch = useGovStore((s) => s.addTrainingBatch)
  const incrementTraining = useGovStore((s) => s.incrementTrainingCompletion)
  const devices = useGovStore((s) => s.devices)
  const addDevice = useGovStore((s) => s.addDevice)
  const updateDeviceStatus = useGovStore((s) => s.updateDeviceStatus)
  const readiness = useGovStore((s) => s.readinessAssessments)
  const submitReadiness = useGovStore((s) => s.submitReadinessAssessment)
  const visits = useGovStore((s) => s.fieldVisits)
  const addVisit = useGovStore((s) => s.addFieldVisit)
  const grievances = useGovStore((s) => s.grievances)
  const addGrievance = useGovStore((s) => s.addGrievance)
  const advanceGrievance = useGovStore((s) => s.advanceGrievanceStatus)
  const tickets = useGovStore((s) => s.tickets)
  const addTicket = useGovStore((s) => s.addHelpdeskTicket)
  const resolveTicket = useGovStore((s) => s.resolveHelpdeskTicket)
  const circulars = useGovStore((s) => s.circulars)
  const publishCircular = useGovStore((s) => s.publishCircular)
  const approvals = useGovStore((s) => s.approvals)
  const actOnApproval = useGovStore((s) => s.actOnApproval)
  const dqIssues = useGovStore((s) => s.dqIssues)
  const resolveDq = useGovStore((s) => s.resolveDqIssue)
  const importJobs = useGovStore((s) => s.importJobs)
  const commitBulkImport = useGovStore((s) => s.commitBulkImport)
  const auditTrail = useGovStore((s) => s.auditTrail)

  const currentTab = useMemo(() => {
    const matched = OPS_TABS.find((t) => location.pathname.endsWith(`/${t.slug}`))
    return matched?.id ?? initialSection
  }, [location.pathname, initialSection])

  const switchSection = (tab: (typeof OPS_TABS)[number]) => {
    const base = location.pathname.split('/').slice(0, 3).join('/') || '/app/department'
    navigate(`${base}/${tab.slug}`)
  }

  // Local interactive states for operational forms
  const [trainingTitle, setTrainingTitle] = useState('')
  const [deviceTag, setDeviceTag] = useState('LIQ-TAB-0991')
  const [deviceSchoolId, setDeviceSchoolId] = useState(schools[0]?.id ?? 'sch-01')
  const [readinessSchoolId, setReadinessSchoolId] = useState(schools[5]?.id ?? 'sch-06')
  const [pillars, setPillars] = useState({
    power: 75,
    connectivity: 70,
    devices: 80,
    teacherOrientation: 85,
    classroomSpace: 82,
    baselinePrep: 78,
  })
  const [visitPurpose, setVisitPurpose] = useState('')
  const [grievanceSubject, setGrievanceSubject] = useState('')
  const [ticketTitle, setTicketTitle] = useState('')
  const [circularTitle, setCircularTitle] = useState('')
  const [auditSearch, setAuditSearch] = useState('')
  const [importCsv, setImportCsv] = useState(
    'udiseCode,name,districtId,blockId,clusterId,principalName,studentStrength,teacherStrength\n33150100951,Govt High School Lalgudi,dist-01,blk-01,clu-01,R. Karpagam,360,16',
  )

  return (
    <div className="space-y-4">
      <SimulatedBanner label="Government Operational Workflows · Connected directly to School Registry, Approvals & Audit Trails" />

      {/* Operational Module Switcher */}
      <div className="flex flex-wrap gap-1.5 rounded-xl border border-[#e7eeec] bg-white p-2">
        {OPS_TABS.map((tab) => {
          const active = tab.id === currentTab
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => switchSection(tab)}
              className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
                active ? 'bg-[#087ea4] text-white' : 'bg-[#f6faf9] text-[#537073] hover:bg-[#eaf5f2]'
              }`}
            >
              <tab.icon size={13} />
              {tab.label}
            </button>
          )
        })}
      </div>

      {/* 1. School Readiness Assessment */}
      {currentTab === 'readiness' && (
        <div className="grid gap-4 lg:grid-cols-2">
          <UiCard className="space-y-3 text-xs">
            <h3 className="font-[Manrope] text-sm font-bold text-[#173f4a]">
              6-Pillar School Readiness Assessment
            </h3>
            <label className="grid gap-1 font-semibold text-[#3f5f63]">
              Target School
              <select
                value={readinessSchoolId}
                onChange={(e) => setReadinessSchoolId(e.target.value)}
                className="h-9 rounded-lg border border-[#dce8e4] px-2.5"
              >
                {schools.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.readinessScore}%)
                  </option>
                ))}
              </select>
            </label>
            <div className="grid grid-cols-2 gap-3">
              {Object.entries(pillars).map(([key, val]) => (
                <label key={key} className="grid gap-1 font-semibold text-[#3f5f63] capitalize">
                  {key.replace(/([A-Z])/g, ' $1')}: {val}%
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={val}
                    onChange={(e) => setPillars((p) => ({ ...p, [key]: Number(e.target.value) }))}
                  />
                </label>
              ))}
            </div>
            <button
              type="button"
              className="button-primary"
              onClick={() => {
                const target = schools.find((s) => s.id === readinessSchoolId)
                if (!target) return
                submitReadiness({
                  schoolId: target.id,
                  schoolName: target.name,
                  assessorName: 'Field / Cluster Officer',
                  pillars,
                  approvalStatus: 'Pending Review',
                  remarks: 'Submitted via 6-pillar operational readiness assessment.',
                })
                notify(`Updated readiness score for ${target.name}`)
              }}
            >
              <Check size={14} /> Submit & Update School Score
            </button>
          </UiCard>

          <UiCard className="space-y-2.5 text-xs">
            <h3 className="font-[Manrope] text-sm font-bold text-[#173f4a]">Recent Readiness Assessments</h3>
            {readiness.map((r) => (
              <div key={r.id} className="rounded-xl border border-[#e7efec] p-3">
                <div className="flex items-center justify-between">
                  <b className="text-[#173f4a]">{r.schoolName}</b>
                  <StatusBadge status={r.resultStatus} />
                </div>
                <div className="mt-1 text-[11px] text-[#738d90]">
                  Score: <b>{r.totalScore}%</b> · {r.approvalStatus} · {r.assessedDate}
                </div>
                <p className="mt-1 text-[#537073]">{r.remarks}</p>
              </div>
            ))}
          </UiCard>
        </div>
      )}

      {/* 2. Teacher Training */}
      {currentTab === 'training' && (
        <div className="space-y-4 text-xs">
          <UiCard className="flex flex-wrap items-center gap-2">
            <input
              value={trainingTitle}
              onChange={(e) => setTrainingTitle(e.target.value)}
              placeholder="New DIET / Block training batch title..."
              className="h-9 flex-1 rounded-lg border border-[#dce8e4] px-3"
            />
            <button
              type="button"
              className="button-primary"
              onClick={() => {
                if (!trainingTitle.trim()) return
                addTrainingBatch({
                  code: `TRN-${Math.floor(200 + Math.random() * 700)}`,
                  title: trainingTitle.trim(),
                  competencyFocus: 'Fractions & PAL Orchestration',
                  districtName: 'Kaveri Delta District',
                  trainerName: 'Teacher Trainer',
                  mode: 'Blended',
                  startDate: '2026-12-12',
                  enrolledCount: 30,
                  completedCount: 0,
                  status: 'Scheduled',
                })
                setTrainingTitle('')
                notify('Teacher training batch scheduled')
              }}
            >
              <Plus size={14} /> Schedule Batch
            </button>
          </UiCard>

          <div className="grid gap-3 md:grid-cols-3">
            {trainings.map((t) => {
              const pct = Math.round((t.completedCount / Math.max(t.enrolledCount, 1)) * 100)
              return (
                <UiCard key={t.id} className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[10px] font-bold text-[#087ea4]">{t.code}</span>
                    <StatusBadge status={t.status} />
                  </div>
                  <div className="font-[Manrope] text-sm font-bold text-[#173f4a]">{t.title}</div>
                  <div className="text-[11px] text-[#6d8588]">
                    {t.districtName} · {t.mode} · {t.startDate}
                  </div>
                  <div>
                    <div className="mb-1 flex justify-between text-[11px] font-semibold">
                      <span>
                        Completed: {t.completedCount}/{t.enrolledCount}
                      </span>
                      <span>{pct}%</span>
                    </div>
                    <ProgressBar value={pct} />
                  </div>
                  {t.completedCount < t.enrolledCount && (
                    <button
                      type="button"
                      className="button-quiet w-full"
                      onClick={() => {
                        incrementTraining(t.id)
                        notify(`Recorded completions for ${t.code}`)
                      }}
                    >
                      Mark +3 Completions
                    </button>
                  )}
                </UiCard>
              )
            })}
          </div>
        </div>
      )}

      {/* 3. Device Management */}
      {currentTab === 'devices' && (
        <div className="space-y-4 text-xs">
          <UiCard className="flex flex-wrap items-center gap-2">
            <input
              value={deviceTag}
              onChange={(e) => setDeviceTag(e.target.value)}
              placeholder="Asset tag e.g. LIQ-TAB-0991"
              className="h-9 w-44 rounded-lg border border-[#dce8e4] px-3 font-mono"
            />
            <select
              value={deviceSchoolId}
              onChange={(e) => setDeviceSchoolId(e.target.value)}
              className="h-9 flex-1 rounded-lg border border-[#dce8e4] px-2.5"
            >
              {schools.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
            <button
              type="button"
              className="button-primary"
              onClick={() => {
                const sch = schools.find((s) => s.id === deviceSchoolId)
                if (!sch || !deviceTag.trim()) return
                addDevice({
                  assetTag: deviceTag.trim(),
                  deviceType: 'Student Tablet',
                  schoolId: sch.id,
                  schoolName: sch.name,
                  status: 'Functional',
                  lastSync: 'Just now',
                  assignedCohort: 'Grade 6 PAL Cohort',
                })
                notify(`Allocated ${deviceTag} to ${sch.name}`)
              }}
            >
              <Plus size={14} /> Allocate Device
            </button>
          </UiCard>

          <UiCard className="overflow-x-auto p-0">
            <table className="w-full min-w-[700px] text-left">
              <thead className="bg-[#f8fbfa] text-[10px] font-bold text-[#7e9698] uppercase">
                <tr>
                  <th className="px-4 py-3">Asset Tag</th>
                  <th className="px-4 py-3">Type & Cohort</th>
                  <th className="px-4 py-3">School</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Update Status</th>
                </tr>
              </thead>
              <tbody>
                {devices.map((d) => (
                  <tr key={d.id} className="border-t border-[#f1f5f3]">
                    <td className="px-4 py-3 font-mono font-bold text-[#173f4a]">{d.assetTag}</td>
                    <td className="px-4 py-3">
                      {d.deviceType} · {d.assignedCohort}
                    </td>
                    <td className="px-4 py-3">{d.schoolName}</td>
                    <td className="px-4 py-3">
                      <StatusBadge status={d.status} />
                    </td>
                    <td className="px-4 py-3 text-right">
                      <select
                        value={d.status}
                        onChange={(e) => {
                          updateDeviceStatus(d.id, e.target.value as DeviceRecord['status'])
                          notify(`${d.assetTag} status updated`)
                        }}
                        className="h-7 rounded border border-[#dce8e4] px-2 text-[11px]"
                      >
                        {['Functional', 'Needs Repair', 'Offline', 'In Transit'].map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </UiCard>
        </div>
      )}

      {/* 4. Field Monitoring */}
      {currentTab === 'monitoring' && (
        <div className="space-y-4 text-xs">
          <UiCard className="flex flex-wrap gap-2">
            <input
              value={visitPurpose}
              onChange={(e) => setVisitPurpose(e.target.value)}
              placeholder="Log field visit purpose & school observation..."
              className="h-9 flex-1 rounded-lg border border-[#dce8e4] px-3"
            />
            <button
              type="button"
              className="button-primary"
              onClick={() => {
                if (!visitPurpose.trim()) return
                addVisit({
                  visitCode: `FV-2026-${Math.floor(100 + Math.random() * 800)}`,
                  officerName: 'Field Monitoring Officer',
                  roleLabel: 'Field Monitoring Officer',
                  schoolId: schools[0].id,
                  schoolName: schools[0].name,
                  clusterName: 'Srirangam West CRC',
                  visitDate: '2026-12-03',
                  purpose: visitPurpose.trim(),
                  observationSummary: 'Verified active classroom session & device sync.',
                  actionRequired: 'No blocker; continue weekly CRC mentoring.',
                  status: 'Completed',
                })
                setVisitPurpose('')
                notify('Field visit logged')
              }}
            >
              <Plus size={14} /> Log Visit
            </button>
          </UiCard>
          <div className="grid gap-3 md:grid-cols-2">
            {visits.map((v) => (
              <UiCard key={v.id} className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] font-bold text-[#087ea4]">{v.visitCode}</span>
                  <StatusBadge status={v.status} />
                </div>
                <div className="font-[Manrope] text-sm font-bold text-[#173f4a]">{v.schoolName}</div>
                <div className="text-[11px] text-[#738d90]">
                  {v.officerName} ({v.roleLabel}) · {v.visitDate}
                </div>
                <p className="text-[#4a696c]">
                  <b>Observation:</b> {v.observationSummary}
                </p>
                <p className="text-[#087ea4]">
                  <b>Action:</b> {v.actionRequired}
                </p>
              </UiCard>
            ))}
          </div>
        </div>
      )}

      {/* 5. Grievance Management */}
      {currentTab === 'grievances' && (
        <div className="space-y-4 text-xs">
          <UiCard className="flex flex-wrap gap-2">
            <input
              value={grievanceSubject}
              onChange={(e) => setGrievanceSubject(e.target.value)}
              placeholder="Submit institutional grievance (no student PII)..."
              className="h-9 flex-1 rounded-lg border border-[#dce8e4] px-3"
            />
            <button
              type="button"
              className="button-primary"
              onClick={() => {
                if (!grievanceSubject.trim()) return
                addGrievance({
                  category: 'Operations & Logistics',
                  subject: grievanceSubject.trim(),
                  schoolName: schools[0].name,
                  districtName: 'Kaveri Delta District',
                  priority: 'Medium',
                  assignedOfficer: 'Block Nodal Officer',
                  status: 'Open',
                  slaDue: '2026-12-10',
                })
                setGrievanceSubject('')
                notify('Grievance submitted')
              }}
            >
              Submit Grievance
            </button>
          </UiCard>
          <div className="space-y-2.5">
            {grievances.map((g) => (
              <UiCard key={g.id} className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-[#087ea4]">{g.ticketNo}</span>
                    <StatusBadge status={g.priority} />
                    <StatusBadge status={g.status} />
                  </div>
                  <div className="mt-1 font-bold text-[#173f4a]">{g.subject}</div>
                  <div className="text-[11px] text-[#738d90]">
                    {g.schoolName} · Assigned: {g.assignedOfficer} · SLA Due: {g.slaDue}
                  </div>
                </div>
                {g.status !== 'Resolved' && (
                  <button
                    type="button"
                    className="button-quiet"
                    onClick={() => {
                      const next = g.status === 'Open' ? 'Investigating' : 'Resolved'
                      advanceGrievance(g.id, next, 'Verified and closed in operational review.')
                      notify(`${g.ticketNo} marked ${next}`)
                    }}
                  >
                    Mark {g.status === 'Open' ? 'Investigating' : 'Resolved'}
                  </button>
                )}
              </UiCard>
            ))}
          </div>
        </div>
      )}

      {/* 6. Helpdesk */}
      {currentTab === 'helpdesk' && (
        <div className="space-y-4 text-xs">
          <UiCard className="flex flex-wrap gap-2">
            <input
              value={ticketTitle}
              onChange={(e) => setTicketTitle(e.target.value)}
              placeholder="Raise support ticket (device, UDISE sync, access)..."
              className="h-9 flex-1 rounded-lg border border-[#dce8e4] px-3"
            />
            <button
              type="button"
              className="button-primary"
              onClick={() => {
                if (!ticketTitle.trim()) return
                addTicket({
                  module: 'School Registry',
                  issueTitle: ticketTitle.trim(),
                  requesterRole: 'School Admin',
                  schoolOrUnit: schools[0].name,
                  priority: 'Normal',
                  status: 'Open',
                  lastReply: 'Queued for Helpdesk Officer review.',
                })
                setTicketTitle('')
                notify('Support ticket opened')
              }}
            >
              Create Ticket
            </button>
          </UiCard>
          <div className="space-y-2.5">
            {tickets.map((t) => (
              <UiCard key={t.id} className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-[#087ea4]">{t.ticketNo}</span>
                    <StatusBadge status={t.priority} />
                    <StatusBadge status={t.status} />
                  </div>
                  <div className="mt-1 font-bold text-[#173f4a]">{t.issueTitle}</div>
                  <div className="text-[11px] text-[#738d90]">
                    {t.schoolOrUnit} · {t.lastReply}
                  </div>
                </div>
                {t.status !== 'Resolved' && (
                  <button
                    type="button"
                    className="button-quiet"
                    onClick={() => {
                      resolveTicket(t.id, 'Resolved by Helpdesk Officer.')
                      notify(`${t.ticketNo} resolved`)
                    }}
                  >
                    Resolve Ticket
                  </button>
                )}
              </UiCard>
            ))}
          </div>
        </div>
      )}

      {/* 7. Circular Management */}
      {currentTab === 'circulars' && (
        <div className="space-y-4 text-xs">
          <UiCard className="flex flex-wrap gap-2">
            <input
              value={circularTitle}
              onChange={(e) => setCircularTitle(e.target.value)}
              placeholder="Draft & publish official department circular..."
              className="h-9 flex-1 rounded-lg border border-[#dce8e4] px-3"
            />
            <button
              type="button"
              className="button-primary"
              onClick={() => {
                if (!circularTitle.trim()) return
                publishCircular({
                  circularNo: `DIR-SE/2026/${Math.floor(120 + Math.random() * 80)}`,
                  title: circularTitle.trim(),
                  category: 'Academic & Operational',
                  issuedBy: 'State Nodal Officer',
                  targetScope: 'All Districts & Blocks',
                  status: 'Published',
                  summary: 'Issued via Phase 2 Circular Management.',
                })
                setCircularTitle('')
                notify('Official circular published')
              }}
            >
              Publish Circular
            </button>
          </UiCard>
          <div className="grid gap-3 md:grid-cols-2">
            {circulars.map((c) => (
              <UiCard key={c.id} className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] font-bold text-[#087ea4]">{c.circularNo}</span>
                  <StatusBadge status={c.status} />
                </div>
                <div className="font-[Manrope] text-sm font-bold text-[#173f4a]">{c.title}</div>
                <p className="text-[#567376]">{c.summary}</p>
                <div className="text-[11px] text-[#758f91]">
                  Scope: {c.targetScope} · Acknowledgment: <b>{c.acknowledgmentPct}%</b>
                </div>
              </UiCard>
            ))}
          </div>
        </div>
      )}

      {/* 8. Approval Workflows */}
      {currentTab === 'approvals' && (
        <div className="space-y-3 text-xs">
          {approvals.map((a) => (
            <UiCard key={a.id} className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono font-bold text-[#087ea4]">{a.requestCode}</span>
                  <span className="rounded bg-[#eef7f4] px-2 py-0.5 text-[10px] font-semibold text-[#087e85]">
                    {a.entityType}
                  </span>
                  <StatusBadge status={a.status} />
                </div>
                <div className="mt-1 font-bold text-[#173f4a]">{a.title}</div>
                <div className="text-[11px] text-[#738d90]">
                  Submitted by {a.submittedBy} ({a.submittedRole}) · {a.scopeLabel} · {a.submittedAt}
                </div>
              </div>
              {a.status === 'Pending' && (
                <div className="flex gap-2">
                  <button
                    type="button"
                    className="button-quiet"
                    onClick={() => {
                      actOnApproval(a.id, 'Revision Requested', 'Returned for additional verification.')
                      notify(`${a.requestCode} returned for revision`)
                    }}
                  >
                    Request Revision
                  </button>
                  <button
                    type="button"
                    className="button-primary"
                    onClick={() => {
                      actOnApproval(a.id, 'Approved', 'Approved by authorized officer.')
                      notify(`${a.requestCode} approved and logged in Audit Trail`)
                    }}
                  >
                    Approve
                  </button>
                </div>
              )}
            </UiCard>
          ))}
        </div>
      )}

      {/* 9. Data Quality Management */}
      {currentTab === 'quality' && (
        <div className="space-y-3 text-xs">
          {dqIssues.map((dq) => (
            <UiCard key={dq.id} className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono font-bold text-[#087ea4]">{dq.ruleCode}</span>
                  <StatusBadge status={dq.severity} />
                  <StatusBadge status={dq.status} />
                </div>
                <div className="mt-1 font-bold text-[#173f4a]">{dq.entityName}</div>
                <p className="mt-0.5 text-[#567376]">{dq.description}</p>
              </div>
              <div className="flex gap-2">
                {dq.entityType === 'School Registry' && (
                  <button
                    type="button"
                    className="button-outline"
                    onClick={() => navigate(`/app/department/school-registry?school=${dq.entityId}`)}
                  >
                    Inspect School
                  </button>
                )}
                {dq.status === 'Open' && (
                  <button
                    type="button"
                    className="button-primary"
                    onClick={() => {
                      resolveDq(dq.id)
                      notify(`${dq.ruleCode} marked resolved`)
                    }}
                  >
                    Mark Resolved
                  </button>
                )}
              </div>
            </UiCard>
          ))}
        </div>
      )}

      {/* 10. Bulk Data Import */}
      {currentTab === 'import' && (
        <div className="grid gap-4 lg:grid-cols-2 text-xs">
          <UiCard className="space-y-3">
            <h3 className="font-[Manrope] text-sm font-bold text-[#173f4a]">
              Bulk School CSV Import Pipeline
            </h3>
            <p className="text-[#698487]">
              Validate CSV structure (`udiseCode,name,districtId,blockId,clusterId,principalName,studentStrength,teacherStrength`)
              and commit directly into the School Registry.
            </p>
            <textarea
              value={importCsv}
              onChange={(e) => setImportCsv(e.target.value)}
              rows={5}
              className="w-full rounded-xl border border-[#dce8e4] bg-[#f9fcfb] p-3 font-mono text-[11px]"
            />
            <button
              type="button"
              className="button-primary"
              onClick={() => {
                const lines = importCsv.trim().split(/\r?\n/).slice(1)
                const parsed = lines
                  .map((line) => line.split(',').map((v) => v.trim()))
                  .filter((cols) => cols[0] && cols[1])
                  .map(([udiseCode, name, districtId, blockId, clusterId, principalName, studentStrength, teacherStrength]) => ({
                    udiseCode,
                    name,
                    category: 'High / Higher Secondary (Grades 6–12)',
                    schoolType: 'State Government School',
                    stateId: 'state-cp',
                    districtId: districtId || 'dist-01',
                    blockId: blockId || 'blk-01',
                    clusterId: clusterId || 'clu-01',
                    mediums: ['English'],
                    supportedGrades: ['Grade 6', 'Grade 7', 'Grade 8', 'Grade 9', 'Grade 10'],
                    principalName: principalName || 'Head Teacher',
                    principalPhone: '+91 94400 00000 (Demo)',
                    principalEmail: `school.${udiseCode}@demo.edu`,
                    studentStrength: Number(studentStrength || 300),
                    teacherStrength: Number(teacherStrength || 14),
                    classrooms: 12,
                    hasLibrary: true,
                    hasDrinkingWater: true,
                    hasSeparateToilets: true,
                    electricityAvailable: 'Reliable Grid' as const,
                    internetAvailable: '4G Dongle' as const,
                    devicesTotal: 20,
                    devicesWorking: 18,
                    programmeIds: ['prg-01'],
                    readinessStatus: 'Partially Ready' as const,
                    readinessScore: 78,
                    baselineCoveragePct: 84,
                    foundationalMasteryPct: 68,
                    gradeMasteryPct: 64,
                    studentParticipationPct: 82,
                    teacherEngagementPct: 80,
                    retentionVerificationPct: 72,
                  }))
                commitBulkImport(
                  {
                    entity: 'Schools',
                    fileName: 'bulk_upload_preview.csv',
                    totalRows: parsed.length,
                    validRows: parsed.length,
                    errorRows: 0,
                    status: 'Committed',
                    uploadedBy: 'MIS Officer',
                  },
                  parsed,
                )
                notify(`Committed ${parsed.length} school(s) to School Registry`)
              }}
            >
              <UploadCloud size={14} /> Validate & Commit Import
            </button>
          </UiCard>

          <UiCard className="space-y-2.5">
            <h3 className="font-[Manrope] text-sm font-bold text-[#173f4a]">Recent Import Jobs</h3>
            {importJobs.map((j) => (
              <div key={j.id} className="rounded-xl border border-[#e7efec] p-3">
                <div className="flex items-center justify-between">
                  <span className="font-mono font-bold text-[#087ea4]">{j.jobCode}</span>
                  <StatusBadge status={j.status} />
                </div>
                <div className="mt-1 font-bold text-[#173f4a]">
                  {j.entity} · {j.fileName}
                </div>
                <div className="text-[11px] text-[#738d90]">
                  {j.validRows}/{j.totalRows} valid ({j.errorRows} errors) · {j.uploadedBy} · {j.timestamp}
                </div>
              </div>
            ))}
          </UiCard>
        </div>
      )}

      {/* 11. Audit Trails */}
      {currentTab === 'audit' && (
        <div className="space-y-3 text-xs">
          <UiCard className="flex items-center gap-2 p-3">
            <Search size={14} className="text-[#889ea0]" />
            <input
              value={auditSearch}
              onChange={(e) => setAuditSearch(e.target.value)}
              placeholder="Filter audit trail by actor, module, action, or target..."
              className="flex-1 bg-transparent outline-none"
            />
          </UiCard>
          <UiCard className="overflow-x-auto p-0">
            <table className="w-full min-w-[760px] text-left">
              <thead className="bg-[#f8fbfa] text-[10px] font-bold text-[#7e9698] uppercase">
                <tr>
                  <th className="px-4 py-3">Timestamp</th>
                  <th className="px-4 py-3">Actor & Role</th>
                  <th className="px-4 py-3">Module & Action</th>
                  <th className="px-4 py-3">Target & Summary</th>
                  <th className="px-4 py-3">Scope</th>
                </tr>
              </thead>
              <tbody>
                {auditTrail
                  .filter(
                    (a) =>
                      !auditSearch ||
                      `${a.actor} ${a.module} ${a.action} ${a.targetEntity} ${a.summary}`
                        .toLowerCase()
                        .includes(auditSearch.toLowerCase()),
                  )
                  .map((a) => (
                    <tr key={a.id} className="border-t border-[#f1f5f3]">
                      <td className="px-4 py-3 font-mono text-[11px] text-[#6d8588]">{a.timestamp}</td>
                      <td className="px-4 py-3">
                        <div className="font-bold text-[#173f4a]">{a.actor}</div>
                        <div className="text-[11px] text-[#7c9496]">{a.roleLabel}</div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-semibold text-[#087ea4]">{a.module}</div>
                        <div>{a.action}</div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-bold text-[#173f4a]">{a.targetEntity}</div>
                        <div className="text-[11px] text-[#5c787b]">{a.summary}</div>
                      </td>
                      <td className="px-4 py-3 text-[#6a8386]">{a.scopeLabel}</td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </UiCard>
        </div>
      )}
    </div>
  )
}
