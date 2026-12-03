import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import {
  Activity,
  ArrowRight,
  Building2,
  CheckCircle2,
  ChevronRight,
  ClipboardCheck,
  Compass,
  GraduationCap,
  Layers3,
  RotateCcw,
  ShieldCheck,
  Target,
  TrendingUp,
  Users,
} from 'lucide-react'
import { ProgressBar, SimulatedBanner, StatusBadge, UiCard } from '../../components/ui/primitives'
import { t } from '../../i18n/translations'
import { useScopedMetricsQuery } from '../../services/govService'
import { useAppStore } from '../../store/useAppStore'
import { useGovStore } from '../../store/useGovStore'

export function GovDashboardPage() {
  const navigate = useNavigate()
  const scope = useAppStore((s) => s.scope)
  const setScope = useAppStore((s) => s.setScope)
  const resetScope = useAppStore((s) => s.resetScope)
  const language = useAppStore((s) => s.language)
  const roleId = useAppStore((s) => s.roleId)

  const nodes = useGovStore((s) => s.hierarchyNodes)
  const schools = useGovStore((s) => s.schools)
  const programmes = useGovStore((s) => s.programmes)

  const { data: metrics } = useScopedMetricsQuery(scope)

  const districts = nodes.filter((n) => n.level === 'district')
  const blocks = nodes.filter((n) => n.level === 'block' && (!scope.districtId || n.parentId === scope.districtId))
  const clusters = nodes.filter((n) => n.level === 'cluster' && (!scope.blockId || n.parentId === scope.blockId))

  const drillLevel = useMemo(() => {
    if (scope.clusterId || scope.blockId) return 'school'
    if (scope.districtId) return 'block'
    return 'district'
  }, [scope])

  const drillRows = useMemo(() => {
    if (drillLevel === 'district') {
      return districts.map((d) => {
        const list = schools.filter((s) => s.districtId === d.id)
        const count = Math.max(list.length, 1)
        const avg = (fn: (s: (typeof schools)[number]) => number) =>
          Math.round(list.reduce((a, s) => a + fn(s), 0) / count)
        return {
          id: d.id,
          name: d.name,
          sub: `${list.length} schools · ${d.nodalOfficer}`,
          baseline: avg((s) => s.baselineCoveragePct),
          fln: avg((s) => s.foundationalMasteryPct),
          readiness: avg((s) => s.readinessScore),
          retention: avg((s) => s.retentionVerificationPct),
          status: undefined as string | undefined,
        }
      })
    }
    if (drillLevel === 'block') {
      return blocks.map((b) => {
        const list = schools.filter((s) => s.blockId === b.id)
        const count = Math.max(list.length, 1)
        const avg = (fn: (s: (typeof schools)[number]) => number) =>
          Math.round(list.reduce((a, s) => a + fn(s), 0) / count)
        return {
          id: b.id,
          name: b.name,
          sub: `${list.length} schools · ${b.nodalOfficer}`,
          baseline: avg((s) => s.baselineCoveragePct),
          fln: avg((s) => s.foundationalMasteryPct),
          readiness: avg((s) => s.readinessScore),
          retention: avg((s) => s.retentionVerificationPct),
          status: undefined as string | undefined,
        }
      })
    }
    const list = schools.filter(
      (s) =>
        (!scope.clusterId || s.clusterId === scope.clusterId) &&
        (!scope.blockId || s.blockId === scope.blockId) &&
        (!scope.districtId || s.districtId === scope.districtId),
    )
    return list.map((s) => ({
      id: s.id,
      name: s.name,
      sub: `UDISE+ ${s.udiseCode} · ${s.principalName}`,
      baseline: s.baselineCoveragePct,
      fln: s.foundationalMasteryPct,
      readiness: s.readinessScore,
      retention: s.retentionVerificationPct,
      status: s.readinessStatus,
    }))
  }, [drillLevel, districts, blocks, schools, scope])

  const indicators = [
    { label: t(language, 'baselineCoverage'), val: `${metrics?.baselineCoveragePct ?? 86}%`, sub: 'Diagnostic completed', icon: ClipboardCheck, tone: 'text-[#087ea4] bg-[#eaf7fb]' },
    { label: t(language, 'foundationalMastery'), val: `${metrics?.foundationalMasteryPct ?? 67}%`, sub: 'FLN Grades 1–3', icon: Target, tone: 'text-[#1c9273] bg-[#eaf7ef]' },
    { label: t(language, 'gradeMastery'), val: `${metrics?.gradeMasteryPct ?? 63}%`, sub: 'Grade-level outcomes', icon: GraduationCap, tone: 'text-[#488ab9] bg-[#edf4fc]' },
    { label: t(language, 'studentParticipation'), val: `${metrics?.studentParticipationPct ?? 84}%`, sub: 'Weekly PAL active', icon: Users, tone: 'text-[#1c9273] bg-[#eaf7ef]' },
    { label: t(language, 'teacherEngagement'), val: `${metrics?.teacherEngagementPct ?? 79}%`, sub: 'Copilot & check-ins', icon: Activity, tone: 'text-[#7f64b5] bg-[#f3effb]' },
    { label: t(language, 'schoolReadiness'), val: `${metrics?.schoolReadinessPct ?? 79}%`, sub: `${metrics?.workingDevices ?? 0}/${metrics?.totalDevices ?? 0} devices ok`, icon: Building2, tone: 'text-[#c38b34] bg-[#fbf3e2]' },
    { label: t(language, 'interventionEffectiveness'), val: `${metrics?.interventionEffectivenessPct ?? 77}%`, sub: 'Remedial lift rate', icon: TrendingUp, tone: 'text-[#1c9273] bg-[#eaf7ef]' },
    { label: t(language, 'retentionVerification'), val: `${metrics?.retentionVerificationPct ?? 72}%`, sub: '4-week delayed check', icon: ShieldCheck, tone: 'text-[#087ea4] bg-[#eaf7fb]' },
    { label: t(language, 'programmeImplementation'), val: `${metrics?.programmeImplementationPct ?? 66}%`, sub: `${programmes.length} active missions`, icon: Compass, tone: 'text-[#c38b34] bg-[#fbf3e2]' },
  ]

  const baseRoute = `/app/${roleId === 'student' ? 'department' : roleId}`

  return (
    <div className="space-y-4">
      <SimulatedBanner label="Simulated Government Education MIS · Interactive Scope Drill-Down (State → District → Block → Cluster → School)" />

      {/* Interactive Scope Drill-Down Bar */}
      <UiCard className="p-3.5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="inline-flex items-center gap-1 rounded-lg bg-[#eaf7f3] px-2.5 py-1 font-bold text-[#087e85]">
              <Layers3 size={13} /> Coastal Pradesh (State)
            </span>
            <ChevronRight size={14} className="text-[#9cb2b0]" />
            <select
              aria-label="Filter by District"
              value={scope.districtId}
              onChange={(e) =>
                setScope({
                  level: e.target.value ? 'district' : 'state',
                  districtId: e.target.value,
                  blockId: '',
                  clusterId: '',
                  schoolId: '',
                })
              }
              className="h-8 rounded-lg border border-[#dce8e4] bg-white px-2.5 text-xs font-semibold text-[#173f4a]"
            >
              <option value="">All Districts ({districts.length})</option>
              {districts.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>

            {scope.districtId && (
              <>
                <ChevronRight size={14} className="text-[#9cb2b0]" />
                <select
                  aria-label="Filter by Block"
                  value={scope.blockId}
                  onChange={(e) =>
                    setScope({
                      level: e.target.value ? 'block' : 'district',
                      blockId: e.target.value,
                      clusterId: '',
                      schoolId: '',
                    })
                  }
                  className="h-8 rounded-lg border border-[#dce8e4] bg-white px-2.5 text-xs font-semibold text-[#173f4a]"
                >
                  <option value="">All Blocks ({blocks.length})</option>
                  {blocks.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))}
                </select>
              </>
            )}

            {scope.blockId && (
              <>
                <ChevronRight size={14} className="text-[#9cb2b0]" />
                <select
                  aria-label="Filter by Cluster"
                  value={scope.clusterId}
                  onChange={(e) =>
                    setScope({
                      level: e.target.value ? 'cluster' : 'block',
                      clusterId: e.target.value,
                      schoolId: '',
                    })
                  }
                  className="h-8 rounded-lg border border-[#dce8e4] bg-white px-2.5 text-xs font-semibold text-[#173f4a]"
                >
                  <option value="">All Clusters ({clusters.length})</option>
                  {clusters.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </>
            )}
          </div>

          <div className="flex items-center gap-2">
            {(scope.districtId || scope.blockId || scope.clusterId) && (
              <button type="button" className="button-quiet" onClick={resetScope}>
                <RotateCcw size={13} /> Reset to State
              </button>
            )}
            <button
              type="button"
              className="button-primary"
              onClick={() => navigate('/app/department/mis-reports')}
            >
              MIS Reports <ArrowRight size={14} />
            </button>
          </div>
        </div>
      </UiCard>

      {/* 9 Scope-Specific Government Indicators */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {indicators.map((ind) => (
          <UiCard key={ind.label} className="flex items-center gap-3 p-3.5">
            <div className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${ind.tone}`}>
              <ind.icon size={18} />
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-[10px] font-bold tracking-wider text-[#7d9597] uppercase">{ind.label}</div>
              <div className="flex items-baseline gap-2">
                <span className="font-[Manrope] text-xl font-extrabold text-[#173f4a]">{ind.val}</span>
                <span className="truncate text-[11px] text-[#6d8588]">{ind.sub}</span>
              </div>
            </div>
          </UiCard>
        ))}
      </div>

      {/* Charts + Drill-down Table */}
      <div className="grid gap-4 lg:grid-cols-[1.1fr_1fr]">
        <UiCard>
          <div className="mb-3 flex items-center justify-between">
            <div>
              <div className="text-[10px] font-bold tracking-wider text-[#087ea4] uppercase">
                COMPARATIVE INTELLIGENCE
              </div>
              <h3 className="font-[Manrope] text-sm font-bold text-[#173f4a]">
                Baseline vs Foundational Mastery & Retention ({drillLevel.toUpperCase()} View)
              </h3>
            </div>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={drillRows}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e8efed" />
                <XAxis dataKey="name" tick={{ fontSize: 10 }} hide={drillRows.length > 5} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Bar dataKey="baseline" name="Baseline %" fill="#087ea4" radius={[4, 4, 0, 0]} />
                <Bar dataKey="fln" name="FLN Mastery %" fill="#00bfa6" radius={[4, 4, 0, 0]} />
                <Bar dataKey="retention" name="Retention %" fill="#7fb7d4" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </UiCard>

        <UiCard className="overflow-x-auto p-0">
          <div className="flex items-center justify-between border-b border-[#edf2ef] px-4 py-3">
            <div>
              <div className="text-[10px] font-bold tracking-wider text-[#087ea4] uppercase">
                DRILL-DOWN NAVIGATION
              </div>
              <h3 className="font-[Manrope] text-sm font-bold text-[#173f4a]">
                Click any {drillLevel} to drill down
              </h3>
            </div>
            <span className="text-xs font-semibold text-[#6d8588]">{drillRows.length} items</span>
          </div>
          <table className="w-full text-left text-xs">
            <thead className="bg-[#f8fbfa] text-[10px] font-bold text-[#7e9698] uppercase">
              <tr>
                <th className="px-4 py-2.5">Unit</th>
                <th className="px-3 py-2.5">Baseline</th>
                <th className="px-3 py-2.5">FLN</th>
                <th className="px-3 py-2.5">Readiness</th>
                <th className="px-3 py-2.5" />
              </tr>
            </thead>
            <tbody>
              {drillRows.map((row) => (
                <tr
                  key={row.id}
                  onClick={() => {
                    if (drillLevel === 'district') {
                      setScope({ level: 'district', districtId: row.id, blockId: '', clusterId: '', schoolId: '' })
                    } else if (drillLevel === 'block') {
                      setScope({ level: 'block', blockId: row.id, clusterId: '', schoolId: '' })
                    } else {
                      navigate(`/app/department/school-registry?school=${row.id}`)
                    }
                  }}
                  className="cursor-pointer border-t border-[#f1f5f3] hover:bg-[#f4fbf8]"
                >
                  <td className="px-4 py-2.5">
                    <div className="font-bold text-[#173f4a]">{row.name}</div>
                    <div className="text-[10px] text-[#7c9496]">{row.sub}</div>
                  </td>
                  <td className="px-3 py-2.5 font-semibold">{row.baseline}%</td>
                  <td className="px-3 py-2.5 font-semibold text-[#087ea4]">{row.fln}%</td>
                  <td className="px-3 py-2.5">
                    {'status' in row && row.status ? (
                      <StatusBadge status={row.status} />
                    ) : (
                      <span className="font-semibold">{row.readiness}%</span>
                    )}
                  </td>
                  <td className="px-3 py-2.5 text-right text-[#087ea4]">
                    <ChevronRight size={15} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </UiCard>
      </div>

      {/* Programme Implementation Strip */}
      <UiCard>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-[10px] font-bold tracking-wider text-[#087ea4] uppercase">
              PROGRAMME IMPLEMENTATION OVERVIEW
            </div>
            <h3 className="font-[Manrope] text-sm font-bold text-[#173f4a]">
              Active State & District Programmes
            </h3>
          </div>
          <button
            type="button"
            className="text-link"
            onClick={() => navigate(`${baseRoute}/programmes`)}
          >
            Manage all programmes <ArrowRight size={14} />
          </button>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {programmes.map((p) => (
            <div key={p.id} className="rounded-xl border border-[#e7efec] p-3 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] font-bold text-[#087ea4]">{p.code}</span>
                <CheckCircle2 size={14} className="text-[#1f8a65]" />
              </div>
              <div className="mt-1.5 font-bold text-[#173f4a]">{p.name}</div>
              <div className="mt-2 flex justify-between text-[11px] text-[#6d8588]">
                <span>{p.schoolIds.length} schools</span>
                <b>{p.implementationPct}%</b>
              </div>
              <div className="mt-1.5">
                <ProgressBar value={p.implementationPct} />
              </div>
            </div>
          ))}
        </div>
      </UiCard>
    </div>
  )
}
