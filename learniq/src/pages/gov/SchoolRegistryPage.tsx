import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { AnimatePresence } from 'framer-motion'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import {
  Building2,
  Cpu,
  Download,
  Edit3,
  Eye,
  Plus,
  Search,
  Wifi,
  Zap,
} from 'lucide-react'
import { DrawerPanel, ProgressBar, SimulatedBanner, StatusBadge, TabBar, UiCard } from '../../components/ui/primitives'
import { downloadCsv } from '../../lib/utils'
import { useAppStore } from '../../store/useAppStore'
import { useGovStore } from '../../store/useGovStore'
import type { SchoolReadinessStatus, SchoolRecord } from '../../types/gov'

const schoolSchema = z.object({
  udiseCode: z.string().regex(/^\d{11}$/, 'UDISE+ code must be exactly 11 digits'),
  name: z.string().min(4, 'School name is required'),
  category: z.string().min(2),
  schoolType: z.string().min(2),
  districtId: z.string().min(2),
  blockId: z.string().min(2),
  clusterId: z.string().min(2),
  principalName: z.string().min(2, 'Principal name is required'),
  principalPhone: z.string().min(6),
  principalEmail: z.string().email('Valid email required'),
  studentStrength: z.coerce.number().min(1),
  teacherStrength: z.coerce.number().min(1),
  classrooms: z.coerce.number().min(1),
  electricityAvailable: z.enum(['Reliable Grid', 'Intermittent', 'Solar Backup', 'None']),
  internetAvailable: z.enum(['Broadband Fiber', '4G Dongle', 'Intermittent', 'None']),
  devicesTotal: z.coerce.number().min(0),
  devicesWorking: z.coerce.number().min(0),
  readinessStatus: z.enum(['Ready', 'Partially Ready', 'Needs Attention']),
  readinessScore: z.coerce.number().min(0).max(100),
})

type SchoolFormValues = z.infer<typeof schoolSchema>

type DossierTab =
  | 'overview'
  | 'academic'
  | 'infrastructure'
  | 'students'
  | 'teachers'
  | 'programmes'
  | 'outcomes'
  | 'audit'

export function SchoolRegistryPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const schools = useGovStore((s) => s.schools)
  const nodes = useGovStore((s) => s.hierarchyNodes)
  const masters = useGovStore((s) => s.masters)
  const programmes = useGovStore((s) => s.programmes)
  const devices = useGovStore((s) => s.devices)
  const auditTrail = useGovStore((s) => s.auditTrail)
  const readinessAssessments = useGovStore((s) => s.readinessAssessments)
  const upsertSchool = useGovStore((s) => s.upsertSchool)
  const notify = useAppStore((s) => s.notify)

  const [search, setSearch] = useState('')
  const [districtFilter, setDistrictFilter] = useState('all')
  const [readinessFilter, setReadinessFilter] = useState('all')
  const [dossierSchoolId, setDossierSchoolId] = useState<string | null>(null)
  const [dossierTab, setDossierTab] = useState<DossierTab>('overview')
  const [formOpen, setFormOpen] = useState(false)
  const [editingSchool, setEditingSchool] = useState<SchoolRecord | null>(null)

  const activeSchoolId = dossierSchoolId ?? searchParams.get('school')
  const dossierSchool = useMemo(
    () => (activeSchoolId ? schools.find((s) => s.id === activeSchoolId) ?? null : null),
    [activeSchoolId, schools],
  )

  // Dynamic master-driven options (Step 3 + Step 5 requirement: no hardcoded master values)
  const categories = useMemo(
    () => masters.filter((m) => m.category === 'institutional' && m.subType === 'School Category' && m.status === 'Active'),
    [masters],
  )
  const schoolTypes = useMemo(
    () => masters.filter((m) => m.category === 'institutional' && m.subType === 'School Type' && m.status === 'Active'),
    [masters],
  )
  const mediumsList = useMemo(
    () => masters.filter((m) => m.category === 'institutional' && m.subType === 'Medium of Instruction' && m.status === 'Active'),
    [masters],
  )

  const districts = nodes.filter((n) => n.level === 'district')
  const blocks = nodes.filter((n) => n.level === 'block')
  const clusters = nodes.filter((n) => n.level === 'cluster')

  const filtered = useMemo(
    () =>
      schools.filter((s) => {
        if (districtFilter !== 'all' && s.districtId !== districtFilter) return false
        if (readinessFilter !== 'all' && s.readinessStatus !== readinessFilter) return false
        if (
          search &&
          !`${s.name} ${s.udiseCode} ${s.principalName} ${s.category}`.toLowerCase().includes(search.toLowerCase())
        ) {
          return false
        }
        return true
      }),
    [schools, districtFilter, readinessFilter, search],
  )

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<SchoolFormValues>({
    resolver: zodResolver(schoolSchema) as never,
  })

  const openAdd = () => {
    setEditingSchool(null)
    reset({
      udiseCode: '33150100999',
      name: '',
      category: categories[0]?.name ?? 'Primary (Grades 1–5)',
      schoolType: schoolTypes[0]?.name ?? 'State Government School',
      districtId: districts[0]?.id ?? 'dist-01',
      blockId: blocks[0]?.id ?? 'blk-01',
      clusterId: clusters[0]?.id ?? 'clu-01',
      principalName: '',
      principalPhone: '+91 94400 00000 (Demo)',
      principalEmail: 'principal@demo.edu',
      studentStrength: 280,
      teacherStrength: 12,
      classrooms: 10,
      electricityAvailable: 'Reliable Grid',
      internetAvailable: '4G Dongle',
      devicesTotal: 20,
      devicesWorking: 18,
      readinessStatus: 'Partially Ready',
      readinessScore: 76,
    })
    setFormOpen(true)
  }

  const openEdit = (sch: SchoolRecord) => {
    setEditingSchool(sch)
    reset({
      udiseCode: sch.udiseCode,
      name: sch.name,
      category: sch.category,
      schoolType: sch.schoolType,
      districtId: sch.districtId,
      blockId: sch.blockId,
      clusterId: sch.clusterId,
      principalName: sch.principalName,
      principalPhone: sch.principalPhone,
      principalEmail: sch.principalEmail,
      studentStrength: sch.studentStrength,
      teacherStrength: sch.teacherStrength,
      classrooms: sch.classrooms,
      electricityAvailable: sch.electricityAvailable,
      internetAvailable: sch.internetAvailable,
      devicesTotal: sch.devicesTotal,
      devicesWorking: sch.devicesWorking,
      readinessStatus: sch.readinessStatus,
      readinessScore: sch.readinessScore,
    })
    setFormOpen(true)
  }

  const onSubmit = (vals: SchoolFormValues) => {
    upsertSchool({
      id: editingSchool?.id,
      ...vals,
      stateId: 'state-cp',
      mediums: editingSchool?.mediums ?? [mediumsList[0]?.name ?? 'English'],
      supportedGrades: editingSchool?.supportedGrades ?? ['Grade 1', 'Grade 2', 'Grade 3', 'Grade 4', 'Grade 5'],
      hasLibrary: editingSchool?.hasLibrary ?? true,
      hasDrinkingWater: editingSchool?.hasDrinkingWater ?? true,
      hasSeparateToilets: editingSchool?.hasSeparateToilets ?? true,
      programmeIds: editingSchool?.programmeIds ?? ['prg-01'],
      baselineCoveragePct: editingSchool?.baselineCoveragePct ?? 82,
      foundationalMasteryPct: editingSchool?.foundationalMasteryPct ?? 65,
      gradeMasteryPct: editingSchool?.gradeMasteryPct ?? 62,
      studentParticipationPct: editingSchool?.studentParticipationPct ?? 80,
      teacherEngagementPct: editingSchool?.teacherEngagementPct ?? 78,
      retentionVerificationPct: editingSchool?.retentionVerificationPct ?? 70,
    })
    notify(editingSchool ? `Updated ${vals.name}` : `Registered ${vals.name} (${vals.udiseCode})`)
    setFormOpen(false)
    setDossierSchoolId(null)
  }

  const nameForNode = (id: string) => nodes.find((n) => n.id === id)?.name ?? id

  return (
    <div className="space-y-4">
      <SimulatedBanner label="UDISE+ Government School Registry & 8-Tab School Dossier · Anonymized Cohort Data Only" />

      {/* Summary Strip */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: 'REGISTERED SCHOOLS', value: schools.length, sub: 'UDISE+ verified codes' },
          {
            label: 'READY SCHOOLS',
            value: schools.filter((s) => s.readinessStatus === 'Ready').length,
            sub: 'Score ≥ 80%',
          },
          {
            label: 'TOTAL LEARNERS (AGG)',
            value: schools.reduce((a, b) => a + b.studentStrength, 0).toLocaleString(),
            sub: `${schools.reduce((a, b) => a + b.teacherStrength, 0)} teachers deployed`,
          },
          {
            label: 'DEVICES WORKING',
            value: `${schools.reduce((a, b) => a + b.devicesWorking, 0)} / ${schools.reduce((a, b) => a + b.devicesTotal, 0)}`,
            sub: 'Tablets & smart kits',
          },
        ].map((card) => (
          <UiCard key={card.label} className="p-3.5">
            <div className="text-[10px] font-bold tracking-wider text-[#7d9597] uppercase">{card.label}</div>
            <div className="mt-1 font-[Manrope] text-2xl font-bold text-[#173f4a]">{card.value}</div>
            <div className="mt-0.5 text-[11px] text-[#087ea4]">{card.sub}</div>
          </UiCard>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#e7eeec] bg-white p-3">
        <div className="flex flex-wrap items-center gap-2">
          <label className="flex h-8 items-center gap-1.5 rounded-lg border border-[#e3ece9] px-2.5 text-xs">
            <Search size={14} className="text-[#889ea0]" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search school, UDISE+ code, principal..."
              className="w-56 bg-transparent outline-none"
            />
          </label>
          <select
            value={districtFilter}
            onChange={(e) => setDistrictFilter(e.target.value)}
            className="h-8 rounded-lg border border-[#e3ece9] bg-white px-2.5 text-xs text-[#3f5f63]"
          >
            <option value="all">All Districts</option>
            {districts.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>
          <select
            value={readinessFilter}
            onChange={(e) => setReadinessFilter(e.target.value)}
            className="h-8 rounded-lg border border-[#e3ece9] bg-white px-2.5 text-xs text-[#3f5f63]"
          >
            <option value="all">All Readiness Statuses</option>
            {(['Ready', 'Partially Ready', 'Needs Attention'] as SchoolReadinessStatus[]).map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            className="button-outline"
            onClick={() => {
              downloadCsv(
                'government_school_registry.csv',
                ['UDISE+', 'School Name', 'Category', 'District', 'Students', 'Teachers', 'Devices Working', 'Readiness'],
                filtered.map((s) => [
                  s.udiseCode,
                  s.name,
                  s.category,
                  nameForNode(s.districtId),
                  s.studentStrength,
                  s.teacherStrength,
                  `${s.devicesWorking}/${s.devicesTotal}`,
                  `${s.readinessScore}% (${s.readinessStatus})`,
                ]),
              )
              notify('Exported School Registry CSV')
            }}
          >
            <Download size={14} /> Export CSV
          </button>
          <button type="button" className="button-primary" onClick={openAdd}>
            <Plus size={14} /> Register School
          </button>
        </div>
      </div>

      {/* School Table */}
      <UiCard className="overflow-x-auto p-0">
        <table className="w-full min-w-[860px] border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-[#edf2ef] bg-[#f8fbfa] text-[10px] font-bold tracking-wider text-[#7e9698] uppercase">
              <th className="px-4 py-3">School & UDISE+</th>
              <th className="px-4 py-3">Location</th>
              <th className="px-4 py-3">Principal & Strength</th>
              <th className="px-4 py-3">Infra & Devices</th>
              <th className="px-4 py-3">Readiness</th>
              <th className="px-4 py-3 text-right">Dossier</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((s) => (
              <tr
                key={s.id}
                onClick={() => {
                  setDossierSchoolId(s.id)
                  setDossierTab('overview')
                }}
                className="cursor-pointer border-b border-[#f1f5f3] hover:bg-[#f6fbf9]"
              >
                <td className="px-4 py-3">
                  <div className="font-bold text-[#173f4a]">{s.name}</div>
                  <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[11px] text-[#758f91]">
                    <span className="font-mono font-semibold text-[#087ea4]">{s.udiseCode}</span>
                    <span>· {s.schoolType}</span>
                  </div>
                </td>
                <td className="px-4 py-3 text-[#4b6a6d]">
                  <div>{nameForNode(s.districtId)}</div>
                  <div className="text-[11px] text-[#7c9496]">
                    {nameForNode(s.blockId)} · {nameForNode(s.clusterId)}
                  </div>
                </td>
                <td className="px-4 py-3">
                  <div className="font-semibold text-[#173f4a]">{s.principalName}</div>
                  <div className="text-[11px] text-[#7c9496]">
                    {s.studentStrength} students · {s.teacherStrength} teachers
                  </div>
                </td>
                <td className="px-4 py-3 text-[11px] text-[#4e6d70]">
                  <div className="inline-flex items-center gap-1">
                    <Zap size={11} className="text-[#d68f38]" /> {s.electricityAvailable}
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1">
                      <Wifi size={11} className="text-[#087ea4]" /> {s.internetAvailable}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Cpu size={11} className="text-[#239c7d]" /> {s.devicesWorking}/{s.devicesTotal}
                    </span>
                  </div>
                </td>
                <td className="px-4 py-3">
                  <StatusBadge status={s.readinessStatus} />
                  <div className="mt-1 text-[11px] font-semibold text-[#47676a]">{s.readinessScore}%</div>
                </td>
                <td className="px-4 py-3 text-right" onClick={(e) => e.stopPropagation()}>
                  <div className="inline-flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setDossierSchoolId(s.id)
                        setDossierTab('overview')
                      }}
                      className="rounded-md border border-[#cde6df] bg-[#f2faf7] px-2.5 py-1 text-[11px] font-semibold text-[#087ea4]"
                    >
                      <Eye size={12} className="inline" /> Dossier
                    </button>
                    <button
                      type="button"
                      onClick={() => openEdit(s)}
                      className="rounded-md border border-[#e3ece9] px-2 py-1 text-[11px] hover:bg-[#eef7f4]"
                    >
                      <Edit3 size={12} className="inline" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </UiCard>

      {/* 8-Tab School Dossier Drawer */}
      <AnimatePresence>
        {dossierSchool && (
          <DrawerPanel
            title={dossierSchool.name}
            subtitle={`UDISE+ ${dossierSchool.udiseCode} · ${dossierSchool.schoolType}`}
            wide
            onClose={() => {
              setDossierSchoolId(null)
              if (searchParams.has('school')) setSearchParams({})
            }}
          >
            <div className="space-y-4 text-xs">
              <TabBar<DossierTab>
                active={dossierTab}
                onChange={setDossierTab}
                tabs={[
                  { id: 'overview', label: 'Overview' },
                  { id: 'academic', label: 'Academic Info' },
                  { id: 'infrastructure', label: 'Infrastructure' },
                  { id: 'students', label: 'Students' },
                  { id: 'teachers', label: 'Teachers' },
                  { id: 'programmes', label: 'Programmes' },
                  { id: 'outcomes', label: 'Learning Outcomes' },
                  { id: 'audit', label: 'Audit History' },
                ]}
              />

              {dossierTab === 'overview' && (
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#e5efec] bg-[#f7fbf9] p-3">
                    <div>
                      <div className="text-[10px] font-bold text-[#749092] uppercase">School Readiness Status</div>
                      <div className="mt-1 flex items-center gap-2">
                        <StatusBadge status={dossierSchool.readinessStatus} />
                        <span className="font-[Manrope] text-sm font-bold text-[#173f4a]">
                          {dossierSchool.readinessScore}% Overall Score
                        </span>
                      </div>
                    </div>
                    <button type="button" className="button-outline" onClick={() => openEdit(dossierSchool)}>
                      <Edit3 size={13} /> Edit Profile
                    </button>
                  </div>

                  <div className="grid gap-2.5 sm:grid-cols-2">
                    {[
                      ['UDISE+ Code', dossierSchool.udiseCode],
                      ['Category', dossierSchool.category],
                      ['Administrative Location', `${nameForNode(dossierSchool.districtId)} → ${nameForNode(dossierSchool.blockId)} → ${nameForNode(dossierSchool.clusterId)}`],
                      ['Medium of Instruction', dossierSchool.mediums.join(', ')],
                      ['Principal / Head', `${dossierSchool.principalName} (${dossierSchool.principalPhone})`],
                      ['Official Email', dossierSchool.principalEmail],
                      ['Last Verified', dossierSchool.lastVerifiedAt],
                      ['Programmes Enrolled', `${dossierSchool.programmeIds.length} active programme(s)`],
                    ].map(([k, v]) => (
                      <div key={k} className="rounded-lg border border-[#ebf1ef] p-2.5">
                        <div className="text-[10px] font-bold text-[#829a9c] uppercase">{k}</div>
                        <div className="mt-1 font-semibold text-[#173f4a]">{v}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {dossierTab === 'academic' && (
                <div className="space-y-3">
                  <div className="rounded-xl border border-[#ebf1ef] p-3">
                    <div className="text-[10px] font-bold text-[#7d9597] uppercase">Supported Grades</div>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {dossierSchool.supportedGrades.map((g) => (
                        <span key={g} className="rounded-md bg-[#eaf7f3] px-2.5 py-1 font-semibold text-[#087e85]">
                          {g}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="rounded-xl border border-[#ebf1ef] p-3">
                      <div className="flex justify-between font-semibold">
                        <span>Baseline Assessment Coverage</span>
                        <span>{dossierSchool.baselineCoveragePct}%</span>
                      </div>
                      <div className="mt-2">
                        <ProgressBar value={dossierSchool.baselineCoveragePct} />
                      </div>
                    </div>
                    <div className="rounded-xl border border-[#ebf1ef] p-3">
                      <div className="flex justify-between font-semibold">
                        <span>Retention Verification</span>
                        <span>{dossierSchool.retentionVerificationPct}%</span>
                      </div>
                      <div className="mt-2">
                        <ProgressBar value={dossierSchool.retentionVerificationPct} tone="blue" />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {dossierTab === 'infrastructure' && (
                <div className="grid gap-3 sm:grid-cols-2">
                  {[
                    ['Classrooms', `${dossierSchool.classrooms} functional classrooms`],
                    ['Electricity Availability', dossierSchool.electricityAvailable],
                    ['Internet Connectivity', dossierSchool.internetAvailable],
                    ['Learning Devices', `${dossierSchool.devicesWorking} working of ${dossierSchool.devicesTotal} total`],
                    ['Library Facility', dossierSchool.hasLibrary ? 'Available' : 'Not Available'],
                    ['Drinking Water & Toilets', `${dossierSchool.hasDrinkingWater ? 'Water ✓' : 'Water ✗'} · ${dossierSchool.hasSeparateToilets ? 'Separate Toilets ✓' : 'Toilets ✗'}`],
                  ].map(([k, v]) => (
                    <div key={k} className="rounded-xl border border-[#ebf1ef] p-3">
                      <div className="text-[10px] font-bold text-[#829a9c] uppercase">{k}</div>
                      <div className="mt-1 font-bold text-[#173f4a]">{v}</div>
                    </div>
                  ))}
                  <div className="sm:col-span-2 rounded-xl border border-[#ebf1ef] p-3">
                    <div className="mb-2 text-[10px] font-bold text-[#7d9597] uppercase">
                      Assigned Learning Devices ({devices.filter((d) => d.schoolId === dossierSchool.id).length} tracked)
                    </div>
                    <div className="space-y-1.5">
                      {devices
                        .filter((d) => d.schoolId === dossierSchool.id)
                        .map((d) => (
                          <div key={d.id} className="flex items-center justify-between rounded-lg bg-[#f8fbfa] px-3 py-2">
                            <span>
                              <b className="font-mono">{d.assetTag}</b> · {d.deviceType} ({d.assignedCohort})
                            </span>
                            <StatusBadge status={d.status} />
                          </div>
                        ))}
                    </div>
                  </div>
                </div>
              )}

              {dossierTab === 'students' && (
                <div className="space-y-3">
                  <div className="rounded-xl border border-[#d6ece5] bg-[#f3fbf8] p-3 text-[#2f5f61]">
                    Zero-PII Prototype Notice: Student counts below are anonymized grade cohorts ({dossierSchool.studentStrength}{' '}
                    total enrolled; {dossierSchool.studentParticipationPct}% weekly active participation).
                  </div>
                  <div className="grid gap-2 sm:grid-cols-3">
                    {dossierSchool.supportedGrades.map((g, idx) => {
                      const cohortCount = Math.round(dossierSchool.studentStrength / dossierSchool.supportedGrades.length) + (idx % 2 === 0 ? 4 : -3)
                      return (
                        <div key={g} className="rounded-lg border border-[#ebf1ef] p-3">
                          <div className="font-bold text-[#173f4a]">{g}</div>
                          <div className="mt-1 text-[#5c787b]">{cohortCount} anonymized learners</div>
                        </div>
                      )
                    })}
                  </div>
                </div>
              )}

              {dossierTab === 'teachers' && (
                <div className="space-y-3">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="rounded-xl border border-[#ebf1ef] p-3">
                      <div className="text-[10px] font-bold text-[#829a9c] uppercase">Sanctioned & Active Strength</div>
                      <div className="mt-1 font-[Manrope] text-xl font-bold text-[#173f4a]">
                        {dossierSchool.teacherStrength} Teachers
                      </div>
                      <div className="mt-1 text-[#678285]">
                        Pupil-Teacher Ratio: {Math.round(dossierSchool.studentStrength / dossierSchool.teacherStrength)}:1
                      </div>
                    </div>
                    <div className="rounded-xl border border-[#ebf1ef] p-3">
                      <div className="text-[10px] font-bold text-[#829a9c] uppercase">Teacher Engagement</div>
                      <div className="mt-1 font-[Manrope] text-xl font-bold text-[#087ea4]">
                        {dossierSchool.teacherEngagementPct}%
                      </div>
                      <div className="mt-2">
                        <ProgressBar value={dossierSchool.teacherEngagementPct} />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {dossierTab === 'programmes' && (
                <div className="space-y-2.5">
                  {programmes
                    .filter((p) => dossierSchool.programmeIds.includes(p.id))
                    .map((p) => (
                      <div key={p.id} className="rounded-xl border border-[#e7efec] p-3">
                        <div className="flex items-center justify-between">
                          <div>
                            <span className="font-mono text-[10px] text-[#087ea4]">{p.code}</span>
                            <div className="font-bold text-[#173f4a]">{p.name}</div>
                          </div>
                          <StatusBadge status={p.status} />
                        </div>
                        <div className="mt-2 flex items-center gap-3">
                          <div className="flex-1">
                            <ProgressBar value={p.implementationPct} />
                          </div>
                          <span className="font-semibold text-[#173f4a]">{p.implementationPct}%</span>
                        </div>
                      </div>
                    ))}
                </div>
              )}

              {dossierTab === 'outcomes' && (
                <div className="space-y-3">
                  <div className="h-60 rounded-xl border border-[#ebf1ef] p-3">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={[
                          { metric: 'Baseline', pct: dossierSchool.baselineCoveragePct },
                          { metric: 'FLN Mastery', pct: dossierSchool.foundationalMasteryPct },
                          { metric: 'Grade Mastery', pct: dossierSchool.gradeMasteryPct },
                          { metric: 'Participation', pct: dossierSchool.studentParticipationPct },
                          { metric: 'Retention', pct: dossierSchool.retentionVerificationPct },
                        ]}
                      >
                        <CartesianGrid strokeDasharray="3 3" stroke="#e8efed" />
                        <XAxis dataKey="metric" tick={{ fontSize: 11 }} />
                        <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                        <Tooltip />
                        <Bar dataKey="pct" fill="#087ea4" radius={[6, 6, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              )}

              {dossierTab === 'audit' && (
                <div className="space-y-2">
                  {readinessAssessments
                    .filter((r) => r.schoolId === dossierSchool.id)
                    .map((r) => (
                      <div key={r.id} className="rounded-xl border border-[#e7efec] bg-[#f8fbfa] p-3">
                        <div className="flex justify-between font-semibold text-[#173f4a]">
                          <span>Readiness Assessment ({r.totalScore}%)</span>
                          <StatusBadge status={r.approvalStatus} />
                        </div>
                        <p className="mt-1 text-[#5a7679]">{r.remarks}</p>
                        <div className="mt-1 text-[10px] text-[#839a9c]">
                          By {r.assessorName} · {r.assessedDate}
                        </div>
                      </div>
                    ))}
                  {auditTrail
                    .filter(
                      (a) =>
                        a.targetEntity.includes(dossierSchool.name) ||
                        a.targetEntity.includes(dossierSchool.udiseCode),
                    )
                    .map((a) => (
                      <div key={a.id} className="rounded-xl border border-[#edf2ef] p-3">
                        <div className="flex justify-between font-semibold text-[#173f4a]">
                          <span>{a.action}</span>
                          <span className="text-[11px] text-[#7c9496]">{a.timestamp}</span>
                        </div>
                        <p className="mt-0.5 text-[#5b777a]">{a.summary}</p>
                      </div>
                    ))}
                </div>
              )}
            </div>
          </DrawerPanel>
        )}
      </AnimatePresence>

      {/* Register / Edit School Drawer */}
      <AnimatePresence>
        {formOpen && (
          <DrawerPanel
            title={editingSchool ? `Edit ${editingSchool.name}` : 'Register Government School'}
            subtitle="UDISE+ SCHOOL REGISTRY"
            wide
            onClose={() => setFormOpen(false)}
          >
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-3 text-xs">
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="grid gap-1 font-semibold text-[#3f5f63]">
                  UDISE+ Code (11 digits)
                  <input {...register('udiseCode')} className="h-9 rounded-lg border border-[#dce8e4] px-2.5 font-mono" />
                  {errors.udiseCode && <span className="text-[11px] text-[#c75b39]">{errors.udiseCode.message}</span>}
                </label>
                <label className="grid gap-1 font-semibold text-[#3f5f63]">
                  School Name
                  <input {...register('name')} className="h-9 rounded-lg border border-[#dce8e4] px-2.5" />
                  {errors.name && <span className="text-[11px] text-[#c75b39]">{errors.name.message}</span>}
                </label>
                <label className="grid gap-1 font-semibold text-[#3f5f63]">
                  School Category (from Masters)
                  <select {...register('category')} className="h-9 rounded-lg border border-[#dce8e4] px-2.5">
                    {categories.map((c) => (
                      <option key={c.id} value={c.name}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="grid gap-1 font-semibold text-[#3f5f63]">
                  School Type (from Masters)
                  <select {...register('schoolType')} className="h-9 rounded-lg border border-[#dce8e4] px-2.5">
                    {schoolTypes.map((t) => (
                      <option key={t.id} value={t.name}>
                        {t.name}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="grid gap-1 font-semibold text-[#3f5f63]">
                  District
                  <select {...register('districtId')} className="h-9 rounded-lg border border-[#dce8e4] px-2.5">
                    {districts.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="grid gap-1 font-semibold text-[#3f5f63]">
                  Block
                  <select {...register('blockId')} className="h-9 rounded-lg border border-[#dce8e4] px-2.5">
                    {blocks.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.name}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="grid gap-1 font-semibold text-[#3f5f63]">
                  Cluster (CRC)
                  <select {...register('clusterId')} className="h-9 rounded-lg border border-[#dce8e4] px-2.5">
                    {clusters.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="grid gap-1 font-semibold text-[#3f5f63]">
                  Principal / Head Name
                  <input {...register('principalName')} className="h-9 rounded-lg border border-[#dce8e4] px-2.5" />
                </label>
                <label className="grid gap-1 font-semibold text-[#3f5f63]">
                  Principal Phone
                  <input {...register('principalPhone')} className="h-9 rounded-lg border border-[#dce8e4] px-2.5" />
                </label>
                <label className="grid gap-1 font-semibold text-[#3f5f63]">
                  Principal Email
                  <input {...register('principalEmail')} className="h-9 rounded-lg border border-[#dce8e4] px-2.5" />
                </label>
                <label className="grid gap-1 font-semibold text-[#3f5f63]">
                  Student Strength (Aggregated)
                  <input type="number" {...register('studentStrength')} className="h-9 rounded-lg border border-[#dce8e4] px-2.5" />
                </label>
                <label className="grid gap-1 font-semibold text-[#3f5f63]">
                  Teacher Strength
                  <input type="number" {...register('teacherStrength')} className="h-9 rounded-lg border border-[#dce8e4] px-2.5" />
                </label>
                <label className="grid gap-1 font-semibold text-[#3f5f63]">
                  Electricity Availability
                  <select {...register('electricityAvailable')} className="h-9 rounded-lg border border-[#dce8e4] px-2.5">
                    {['Reliable Grid', 'Solar Backup', 'Intermittent', 'None'].map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="grid gap-1 font-semibold text-[#3f5f63]">
                  Internet Availability
                  <select {...register('internetAvailable')} className="h-9 rounded-lg border border-[#dce8e4] px-2.5">
                    {['Broadband Fiber', '4G Dongle', 'Intermittent', 'None'].map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="grid gap-1 font-semibold text-[#3f5f63]">
                  Devices Total / Working
                  <div className="grid grid-cols-2 gap-2">
                    <input type="number" {...register('devicesTotal')} className="h-9 rounded-lg border border-[#dce8e4] px-2.5" />
                    <input type="number" {...register('devicesWorking')} className="h-9 rounded-lg border border-[#dce8e4] px-2.5" />
                  </div>
                </label>
                <label className="grid gap-1 font-semibold text-[#3f5f63]">
                  Readiness Status & Score
                  <div className="grid grid-cols-2 gap-2">
                    <select {...register('readinessStatus')} className="h-9 rounded-lg border border-[#dce8e4] px-2">
                      {['Ready', 'Partially Ready', 'Needs Attention'].map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                    <input type="number" {...register('readinessScore')} className="h-9 rounded-lg border border-[#dce8e4] px-2.5" />
                  </div>
                </label>
              </div>
              <div className="flex justify-end gap-2 border-t border-[#ebf1ef] pt-3">
                <button type="button" className="button-quiet" onClick={() => setFormOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="button-primary">
                  <Building2 size={14} /> {editingSchool ? 'Save School' : 'Register School'}
                </button>
              </div>
            </form>
          </DrawerPanel>
        )}
      </AnimatePresence>
    </div>
  )
}
