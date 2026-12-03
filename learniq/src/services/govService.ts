import { useQuery } from '@tanstack/react-query'
import { useGovStore } from '../store/useGovStore'
import type {
  ApiResponse,
  AuditEntry,
  HierarchyLevelId,
  HierarchyNode,
  MasterCategoryKey,
  MasterItem,
  PaginatedResult,
  PrismaReadyGovService,
  ProgrammeRecord,
  SchoolRecord,
} from '../types/gov'

function wrapResponse<T>(data: T): ApiResponse<T> {
  return {
    success: true,
    data,
    meta: {
      source: 'mock-adapter',
      timestamp: new Date().toISOString(),
      simulated: true,
    },
  }
}

/**
 * Service interface prepared for future Node.js + Express.js + Prisma ORM + PostgreSQL backend.
 * Replace mock-adapter reads with fetch('/api/v1/...') without altering UI consumers.
 */
export const govService: PrismaReadyGovService = {
  async getHierarchyNodes(level?: HierarchyLevelId) {
    const nodes = useGovStore.getState().hierarchyNodes
    return wrapResponse(level ? nodes.filter((n) => n.level === level) : nodes)
  },

  async getSchools(filters) {
    let items = useGovStore.getState().schools
    if (filters?.districtId) items = items.filter((s) => s.districtId === filters.districtId)
    if (filters?.blockId) items = items.filter((s) => s.blockId === filters.blockId)
    if (filters?.readiness) items = items.filter((s) => s.readinessStatus === filters.readiness)
    const result: PaginatedResult<SchoolRecord> = {
      items,
      total: items.length,
      page: 1,
      pageSize: 50,
    }
    return wrapResponse(result)
  },

  async getMasters(category?: MasterCategoryKey) {
    const items = useGovStore.getState().masters
    return wrapResponse(category ? items.filter((m) => m.category === category) : items)
  },

  async getProgrammes() {
    return wrapResponse(useGovStore.getState().programmes)
  },

  async getAuditTrail(module?: string) {
    const items = useGovStore.getState().auditTrail
    return wrapResponse(module ? items.filter((a) => a.module === module) : items)
  },
}

export function useScopedMetricsQuery(scope: {
  districtId: string
  blockId: string
  clusterId: string
  schoolId: string
}) {
  const schools = useGovStore((s) => s.schools)
  const programmes = useGovStore((s) => s.programmes)

  return useQuery({
    queryKey: ['gov-dashboard-metrics', scope, schools.length, programmes.length],
    queryFn: async () => {
      let filtered = schools
      if (scope.schoolId) filtered = filtered.filter((s) => s.id === scope.schoolId)
      else if (scope.clusterId) filtered = filtered.filter((s) => s.clusterId === scope.clusterId)
      else if (scope.blockId) filtered = filtered.filter((s) => s.blockId === scope.blockId)
      else if (scope.districtId) filtered = filtered.filter((s) => s.districtId === scope.districtId)

      const count = Math.max(filtered.length, 1)
      const avg = (fn: (s: SchoolRecord) => number) =>
        Math.round(filtered.reduce((acc, s) => acc + fn(s), 0) / count)

      const totalStudents = filtered.reduce((acc, s) => acc + s.studentStrength, 0)
      const totalTeachers = filtered.reduce((acc, s) => acc + s.teacherStrength, 0)
      const totalDevices = filtered.reduce((acc, s) => acc + s.devicesTotal, 0)
      const workingDevices = filtered.reduce((acc, s) => acc + s.devicesWorking, 0)

      const activeProgrammes = programmes.filter((p) =>
        p.schoolIds.some((id) => filtered.some((f) => f.id === id)),
      )
      const avgProgImpl = activeProgrammes.length
        ? Math.round(activeProgrammes.reduce((a, p) => a + p.implementationPct, 0) / activeProgrammes.length)
        : 0
      const avgInterventionEff = activeProgrammes.length
        ? Math.round(
            activeProgrammes
              .flatMap((p) => p.interventions)
              .reduce((a, i, _, arr) => a + i.effectivenessPct / Math.max(arr.length, 1), 0),
          )
        : 76

      return {
        schools: filtered,
        totalSchools: filtered.length,
        totalStudents,
        totalTeachers,
        totalDevices,
        workingDevices,
        baselineCoveragePct: avg((s) => s.baselineCoveragePct),
        foundationalMasteryPct: avg((s) => s.foundationalMasteryPct),
        gradeMasteryPct: avg((s) => s.gradeMasteryPct),
        studentParticipationPct: avg((s) => s.studentParticipationPct),
        teacherEngagementPct: avg((s) => s.teacherEngagementPct),
        schoolReadinessPct: avg((s) => s.readinessScore),
        interventionEffectivenessPct: avgInterventionEff || 76,
        retentionVerificationPct: avg((s) => s.retentionVerificationPct),
        programmeImplementationPct: avgProgImpl,
      }
    },
  })
}

export type { HierarchyNode, MasterItem, ProgrammeRecord, AuditEntry }
