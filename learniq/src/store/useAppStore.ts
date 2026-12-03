import { create } from 'zustand'
import type { HierarchyLevelId, LanguageCode } from '../types/gov'

export interface AppScopeFilter {
  level: HierarchyLevelId
  stateId: string
  districtId: string
  blockId: string
  clusterId: string
  schoolId: string
}

interface AppState {
  roleId: string
  dark: boolean
  lowBandwidth: boolean
  language: LanguageCode
  session: string
  workspaceName: string
  collapsed: boolean
  mobileMenu: boolean
  assistantOpen: boolean
  notificationsOpen: boolean
  commandOpen: boolean
  modal: string
  toast: string
  unreadNotifications: number
  studentQuests: { id: string; label: string; done: boolean }[]
  scope: AppScopeFilter
  setRoleId: (id: string) => void
  toggleDark: () => void
  toggleLowBandwidth: () => void
  setLanguage: (lang: LanguageCode) => void
  setSession: (session: string) => void
  setWorkspaceName: (name: string) => void
  toggleCollapsed: () => void
  setMobileMenu: (v: boolean) => void
  setAssistantOpen: (v: boolean) => void
  setNotificationsOpen: (v: boolean) => void
  setCommandOpen: (v: boolean) => void
  setModal: (m: string) => void
  notify: (msg: string) => void
  clearToast: () => void
  markAllNotificationsRead: () => void
  toggleStudentQuest: (id: string) => void
  setScope: (next: Partial<AppScopeFilter>) => void
  resetScope: () => void
}

const DEFAULT_SCOPE: AppScopeFilter = {
  level: 'state',
  stateId: 'state-cp',
  districtId: '',
  blockId: '',
  clusterId: '',
  schoolId: '',
}

export const useAppStore = create<AppState>((set) => ({
  roleId: 'student',
  dark: false,
  lowBandwidth: false,
  language: 'en',
  session: '2024–25',
  workspaceName: 'Coastal Pradesh Education Dept.',
  collapsed: false,
  mobileMenu: false,
  assistantOpen: false,
  notificationsOpen: false,
  commandOpen: false,
  modal: '',
  toast: '',
  unreadNotifications: 3,
  studentQuests: [
    { id: 'q1', label: 'Warm up', done: true },
    { id: 'q2', label: 'Learn something new', done: false },
    { id: 'q3', label: 'Practice 5 questions', done: false },
  ],
  scope: DEFAULT_SCOPE,
  setRoleId: (roleId) => set({ roleId }),
  toggleDark: () => set((s) => ({ dark: !s.dark })),
  toggleLowBandwidth: () =>
    set((s) => ({
      lowBandwidth: !s.lowBandwidth,
      toast: !s.lowBandwidth
        ? 'Low-bandwidth mode enabled (animations & heavy visuals reduced)'
        : 'Standard visual mode restored',
    })),
  setLanguage: (language) => set({ language }),
  setSession: (session) => set({ session }),
  setWorkspaceName: (workspaceName) => set({ workspaceName }),
  toggleCollapsed: () => set((s) => ({ collapsed: !s.collapsed })),
  setMobileMenu: (mobileMenu) => set({ mobileMenu }),
  setAssistantOpen: (assistantOpen) => set({ assistantOpen }),
  setNotificationsOpen: (notificationsOpen) => set({ notificationsOpen }),
  setCommandOpen: (commandOpen) => set({ commandOpen }),
  setModal: (modal) => set({ modal }),
  notify: (toast) => set({ toast, modal: '' }),
  clearToast: () => set({ toast: '' }),
  markAllNotificationsRead: () =>
    set({
      unreadNotifications: 0,
      notificationsOpen: false,
      toast: 'All notifications marked as read',
    }),
  toggleStudentQuest: (id) =>
    set((s) => ({
      studentQuests: s.studentQuests.map((q) => (q.id === id ? { ...q, done: !q.done } : q)),
    })),
  setScope: (next) => set((s) => ({ scope: { ...s.scope, ...next } })),
  resetScope: () => set({ scope: DEFAULT_SCOPE }),
}))
