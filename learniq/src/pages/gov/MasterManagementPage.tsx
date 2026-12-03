import { useMemo, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { AnimatePresence } from 'framer-motion'
import {
  AlertTriangle,
  Database,
  Download,
  Edit3,
  Eye,
  History,
  Link2,
  Plus,
  Search,
  UploadCloud,
} from 'lucide-react'
import { DrawerPanel, SimulatedBanner, StatusBadge, UiCard } from '../../components/ui/primitives'
import { downloadCsv } from '../../lib/utils'
import { useAppStore } from '../../store/useAppStore'
import { useGovStore } from '../../store/useGovStore'
import type { MasterCategoryKey, MasterItem } from '../../types/gov'

const MASTER_CATEGORIES: { key: MasterCategoryKey; label: string }[] = [
  { key: 'geographic', label: 'Geographic' },
  { key: 'institutional', label: 'Institutional' },
  { key: 'academic', label: 'Academic' },
  { key: 'competency', label: 'Competency' },
  { key: 'assessment', label: 'Assessment' },
  { key: 'programme', label: 'Programme' },
  { key: 'designation', label: 'Designation' },
  { key: 'permission', label: 'Permission' },
  { key: 'notification', label: 'Notification' },
]

const masterSchema = z.object({
  subType: z.string().min(2, 'Sub-type is required'),
  code: z.string().min(2, 'Code is required'),
  name: z.string().min(2, 'Name is required'),
  description: z.string().min(4, 'Description is required'),
  parentId: z.string().optional(),
})

type MasterFormValues = z.infer<typeof masterSchema>

export function MasterManagementPage() {
  const masters = useGovStore((s) => s.masters)
  const upsertMaster = useGovStore((s) => s.upsertMaster)
  const toggleMasterStatus = useGovStore((s) => s.toggleMasterStatus)
  const getMasterDependencies = useGovStore((s) => s.getMasterDependencies)
  const notify = useAppStore((s) => s.notify)

  const [activeCategory, setActiveCategory] = useState<MasterCategoryKey>('institutional')
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<'all' | 'Active' | 'Inactive'>('all')
  const [selected, setSelected] = useState<MasterItem | null>(null)
  const [editing, setEditing] = useState<MasterItem | null>(null)
  const [formOpen, setFormOpen] = useState(false)
  const [importPreviewOpen, setImportPreviewOpen] = useState(false)
  const [depError, setDepError] = useState<string[]>([])
  const [sampleImportCsv, setSampleImportCsv] = useState(
    'subType,code,name,description\nSchool Type,TYP-MODEL,Model Residential School,State residential exemplar institution',
  )

  const categoryItems = useMemo(
    () =>
      masters.filter((m) => {
        if (m.category !== activeCategory) return false
        if (statusFilter !== 'all' && m.status !== statusFilter) return false
        if (
          search &&
          !`${m.name} ${m.code} ${m.subType} ${m.description}`.toLowerCase().includes(search.toLowerCase())
        ) {
          return false
        }
        return true
      }),
    [masters, activeCategory, statusFilter, search],
  )

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<MasterFormValues>({
    resolver: zodResolver(masterSchema),
  })

  const openAdd = () => {
    setEditing(null)
    reset({ subType: '', code: '', name: '', description: '', parentId: '' })
    setFormOpen(true)
  }

  const openEdit = (item: MasterItem) => {
    setEditing(item)
    reset({
      subType: item.subType,
      code: item.code,
      name: item.name,
      description: item.description,
      parentId: item.parentId ?? '',
    })
    setFormOpen(true)
  }

  const onSubmit = (values: MasterFormValues) => {
    const parent = values.parentId ? masters.find((m) => m.id === values.parentId) : undefined
    upsertMaster(
      {
        id: editing?.id,
        category: activeCategory,
        subType: values.subType,
        code: values.code,
        name: values.name,
        description: values.description,
        status: editing?.status ?? 'Active',
        parentId: parent?.id ?? null,
        parentLabel: parent?.name,
      },
      'MIS / Master Admin',
    )
    notify(editing ? `Updated master ${values.code}` : `Added master ${values.code}`)
    setFormOpen(false)
    setSelected(null)
  }

  const handleToggleStatus = (item: MasterItem) => {
    const res = toggleMasterStatus(item.id, 'MIS / Master Admin')
    if (!res.ok) {
      setDepError(res.dependencies)
      notify(`Deactivation blocked: ${res.dependencies.length} active dependency(s) found`)
      return
    }
    setDepError([])
    notify(`${item.name} marked ${item.status === 'Active' ? 'Inactive' : 'Active'}`)
    setSelected(null)
  }

  return (
    <div className="space-y-4">
      <SimulatedBanner label="Centralized Master Management · Consumed dynamically across Schools, Hierarchy, Programmes & Operations" />

      {/* 9 Master Category Tabs */}
      <div className="flex flex-wrap gap-1.5 rounded-xl border border-[#e7eeec] bg-white p-2">
        {MASTER_CATEGORIES.map((cat) => {
          const count = masters.filter((m) => m.category === cat.key).length
          const isActive = activeCategory === cat.key
          return (
            <button
              key={cat.key}
              type="button"
              onClick={() => {
                setActiveCategory(cat.key)
                setDepError([])
              }}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                isActive ? 'bg-[#087ea4] text-white' : 'bg-[#f6faf9] text-[#557275] hover:bg-[#eaf5f2]'
              }`}
            >
              <Database size={13} />
              {cat.label}
              <span
                className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                  isActive ? 'bg-white/20 text-white' : 'bg-[#e4efec] text-[#4e6d70]'
                }`}
              >
                {count}
              </span>
            </button>
          )
        })}
      </div>

      {depError.length > 0 && (
        <div className="rounded-xl border border-[#f5c7b8] bg-[#fff5f1] p-3 text-xs text-[#9b3f22]">
          <div className="flex items-center gap-1.5 font-bold">
            <AlertTriangle size={15} /> Dependency Validation Prevented Deactivation
          </div>
          <p className="mt-1">Reassign or archive these dependent records before deactivating this master:</p>
          <ul className="mt-1 list-disc pl-5">
            {depError.map((d) => (
              <li key={d}>{d}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Search, Filters & Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#e7eeec] bg-white p-3">
        <div className="flex flex-wrap items-center gap-2">
          <label className="flex h-8 items-center gap-1.5 rounded-lg border border-[#e3ece9] px-2.5 text-xs">
            <Search size={14} className="text-[#889ea0]" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={`Search ${activeCategory} masters...`}
              className="w-52 bg-transparent outline-none"
            />
          </label>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'all' | 'Active' | 'Inactive')}
            className="h-8 rounded-lg border border-[#e3ece9] bg-white px-2.5 text-xs text-[#3f5f63]"
          >
            <option value="all">All Statuses</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>
        </div>

        <div className="flex flex-wrap gap-2">
          <button type="button" className="button-outline" onClick={() => setImportPreviewOpen(true)}>
            <UploadCloud size={14} /> Import Preview
          </button>
          <button
            type="button"
            className="button-outline"
            onClick={() => {
              downloadCsv(
                `masters_${activeCategory}.csv`,
                ['Code', 'SubType', 'Name', 'Parent', 'Status', 'Description'],
                categoryItems.map((m) => [m.code, m.subType, m.name, m.parentLabel ?? '', m.status, m.description]),
              )
              notify(`Exported ${categoryItems.length} ${activeCategory} master records`)
            }}
          >
            <Download size={14} /> Export CSV
          </button>
          <button type="button" className="button-primary" onClick={openAdd}>
            <Plus size={14} /> Add Master
          </button>
        </div>
      </div>

      {/* Table */}
      <UiCard className="overflow-x-auto p-0">
        <table className="w-full min-w-[740px] border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-[#edf2ef] bg-[#f8fbfa] text-[10px] font-bold tracking-wider text-[#7e9698] uppercase">
              <th className="px-4 py-3">Code & Name</th>
              <th className="px-4 py-3">Sub-Type</th>
              <th className="px-4 py-3">Parent Relationship</th>
              <th className="px-4 py-3">Dependencies</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {categoryItems.map((item) => {
              const deps = getMasterDependencies(item)
              return (
                <tr key={item.id} className="border-b border-[#f1f5f3] hover:bg-[#f8fcfb]">
                  <td className="px-4 py-3">
                    <div className="font-bold text-[#173f4a]">{item.name}</div>
                    <div className="text-[11px] font-mono text-[#7c9496]">{item.code}</div>
                  </td>
                  <td className="px-4 py-3">{item.subType}</td>
                  <td className="px-4 py-3">
                    {item.parentLabel ? (
                      <span className="inline-flex items-center gap-1 rounded bg-[#eef7f4] px-2 py-0.5 text-[11px] font-medium text-[#087e85]">
                        <Link2 size={11} /> {item.parentLabel}
                      </span>
                    ) : (
                      <span className="text-[#95abac]">Root master</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-[#5c787b]">
                    {deps.length > 0 ? `${deps.length} active link(s)` : 'None'}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={item.status} />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => setSelected(item)}
                        className="rounded-md border border-[#e3ece9] px-2 py-1 text-[11px] hover:bg-[#eef7f4]"
                      >
                        <Eye size={12} className="inline" /> Details
                      </button>
                      <button
                        type="button"
                        onClick={() => openEdit(item)}
                        className="rounded-md border border-[#e3ece9] px-2 py-1 text-[11px] hover:bg-[#eef7f4]"
                      >
                        <Edit3 size={12} className="inline" /> Edit
                      </button>
                    </div>
                  </td>
                </tr>
              )
            })}
            {!categoryItems.length && (
              <tr>
                <td colSpan={6} className="py-10 text-center text-[#7d9597]">
                  No master records match your filter.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </UiCard>

      {/* Master Details & Activity History Drawer */}
      <AnimatePresence>
        {selected && (
          <DrawerPanel
            title={selected.name}
            subtitle={`${selected.category.toUpperCase()} MASTER · ${selected.code}`}
            onClose={() => setSelected(null)}
          >
            <div className="space-y-4 text-xs">
              <div className="flex items-center justify-between rounded-xl border border-[#e5efec] bg-[#f7fbf9] p-3">
                <StatusBadge status={selected.status} />
                <div className="flex gap-2">
                  <button type="button" className="button-quiet" onClick={() => openEdit(selected)}>
                    Edit
                  </button>
                  <button type="button" className="button-primary" onClick={() => handleToggleStatus(selected)}>
                    {selected.status === 'Active' ? 'Deactivate' : 'Activate'}
                  </button>
                </div>
              </div>

              <div className="rounded-xl border border-[#ebf1ef] p-3">
                <div className="text-[10px] font-bold text-[#7d9597] uppercase">Description</div>
                <p className="mt-1 leading-relaxed text-[#35595e]">{selected.description}</p>
              </div>

              <div className="rounded-xl border border-[#ebf1ef] p-3">
                <div className="text-[10px] font-bold text-[#7d9597] uppercase">
                  Dependency Check ({getMasterDependencies(selected).length})
                </div>
                {getMasterDependencies(selected).length > 0 ? (
                  <ul className="mt-1.5 list-disc space-y-1 pl-4 text-[#4c6a6d]">
                    {getMasterDependencies(selected).map((dep) => (
                      <li key={dep}>{dep}</li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-1 text-[#7d9597]">No active records reference this master.</p>
                )}
              </div>

              <div>
                <div className="mb-2 flex items-center gap-1.5 text-[10px] font-bold tracking-wider text-[#6e8a8d] uppercase">
                  <History size={13} /> Activity History
                </div>
                <div className="space-y-2">
                  {selected.history.map((h) => (
                    <div key={h.id} className="rounded-lg border border-[#edf2ef] p-2.5">
                      <div className="flex justify-between font-semibold text-[#173f4a]">
                        <span>{h.action}</span>
                        <span className="text-[11px] text-[#7c9496]">{h.timestamp}</span>
                      </div>
                      <p className="mt-0.5 text-[#5b777a]">{h.summary}</p>
                      <div className="mt-1 text-[10px] text-[#8ba0a2]">By {h.actor}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </DrawerPanel>
        )}
      </AnimatePresence>

      {/* Add / Edit Modal */}
      <AnimatePresence>
        {formOpen && (
          <DrawerPanel
            title={editing ? `Edit ${editing.name}` : `Add ${activeCategory} master`}
            subtitle="MASTER REGISTRY FORM"
            onClose={() => setFormOpen(false)}
          >
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-3 text-xs">
              <label className="grid gap-1 font-semibold text-[#3f5f63]">
                Sub-Type
                <input
                  {...register('subType')}
                  placeholder="e.g. School Category, Subject, Competency Domain"
                  className="h-9 rounded-lg border border-[#dce8e4] px-2.5"
                />
                {errors.subType && <span className="text-[11px] text-[#c75b39]">{errors.subType.message}</span>}
              </label>

              <div className="grid grid-cols-2 gap-3">
                <label className="grid gap-1 font-semibold text-[#3f5f63]">
                  Master Code
                  <input
                    {...register('code')}
                    placeholder="e.g. CAT-SEC"
                    className="h-9 rounded-lg border border-[#dce8e4] px-2.5"
                  />
                  {errors.code && <span className="text-[11px] text-[#c75b39]">{errors.code.message}</span>}
                </label>
                <label className="grid gap-1 font-semibold text-[#3f5f63]">
                  Parent Master (Optional)
                  <select {...register('parentId')} className="h-9 rounded-lg border border-[#dce8e4] px-2.5">
                    <option value="">None (Root Master)</option>
                    {masters
                      .filter((m) => m.id !== editing?.id)
                      .map((m) => (
                        <option key={m.id} value={m.id}>
                          [{m.category}] {m.name}
                        </option>
                      ))}
                  </select>
                </label>
              </div>

              <label className="grid gap-1 font-semibold text-[#3f5f63]">
                Master Value / Name
                <input
                  {...register('name')}
                  placeholder="Display name used in dropdowns"
                  className="h-9 rounded-lg border border-[#dce8e4] px-2.5"
                />
                {errors.name && <span className="text-[11px] text-[#c75b39]">{errors.name.message}</span>}
              </label>

              <label className="grid gap-1 font-semibold text-[#3f5f63]">
                Description
                <textarea
                  {...register('description')}
                  rows={3}
                  className="rounded-lg border border-[#dce8e4] p-2.5"
                />
                {errors.description && (
                  <span className="text-[11px] text-[#c75b39]">{errors.description.message}</span>
                )}
              </label>

              <div className="flex justify-end gap-2 border-t border-[#ebf1ef] pt-3">
                <button type="button" className="button-quiet" onClick={() => setFormOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="button-primary">
                  {editing ? 'Save Master' : 'Create Master'}
                </button>
              </div>
            </form>
          </DrawerPanel>
        )}
      </AnimatePresence>

      {/* Import Preview Drawer */}
      <AnimatePresence>
        {importPreviewOpen && (
          <DrawerPanel
            title={`Import Preview · ${activeCategory}`}
            subtitle="BULK MASTER IMPORT"
            onClose={() => setImportPreviewOpen(false)}
          >
            <div className="space-y-3 text-xs">
              <p className="text-[#698487]">
                Paste CSV rows (`subType,code,name,description`) to preview and add into the active{' '}
                <strong>{activeCategory}</strong> master category.
              </p>
              <textarea
                value={sampleImportCsv}
                onChange={(e) => setSampleImportCsv(e.target.value)}
                rows={4}
                className="w-full rounded-xl border border-[#dce8e4] bg-[#f9fcfb] p-3 font-mono text-[11px]"
              />
              <div className="flex justify-end gap-2">
                <button type="button" className="button-quiet" onClick={() => setImportPreviewOpen(false)}>
                  Close
                </button>
                <button
                  type="button"
                  className="button-primary"
                  onClick={() => {
                    const lines = sampleImportCsv.trim().split(/\r?\n/).slice(1)
                    let added = 0
                    lines.forEach((line) => {
                      const [subType, code, name, description] = line.split(',').map((v) => v.trim())
                      if (subType && code && name) {
                        upsertMaster(
                          {
                            category: activeCategory,
                            subType,
                            code,
                            name,
                            description: description || name,
                            status: 'Active',
                          },
                          'Bulk Master Importer',
                        )
                        added++
                      }
                    })
                    notify(`Imported ${added} master record(s)`)
                    setImportPreviewOpen(false)
                  }}
                >
                  Commit Import
                </button>
              </div>
            </div>
          </DrawerPanel>
        )}
      </AnimatePresence>
    </div>
  )
}
