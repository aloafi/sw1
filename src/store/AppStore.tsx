import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { STEPS, TASKS, type StepId } from '../data/project'

export interface Member { id: string; name: string }
export interface Report { what: string; why: string; fix: string; concepts: string }
export type LabMission = 'write' | 'lag' | 'stale' | 'ryw' | 'recover' | 'csv'

interface State {
  done: Record<string, boolean>
  members: Member[]
  roles: Record<string, string[]> // roleId -> memberIds
  report: Report
  missions: Partial<Record<LabMission, boolean>>
}

const EMPTY: State = {
  done: {},
  members: [],
  roles: {},
  report: { what: '', why: '', fix: '', concepts: '' },
  missions: {},
}
const KEY = 'rgs-progress-v1'

function load(): State {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return EMPTY
    const p = JSON.parse(raw)
    return { ...EMPTY, ...p, report: { ...EMPTY.report, ...(p.report || {}) } }
  } catch {
    return EMPTY
  }
}

interface Store extends State {
  toggleTask: (id: string, value?: boolean) => void
  addMember: (name: string) => void
  removeMember: (id: string) => void
  toggleRole: (roleId: string, memberId: string) => void
  setReport: (r: Partial<Report>) => void
  completeMission: (m: LabMission) => void
  resetAll: () => void
  stats: {
    total: number
    completed: number
    percent: number
    currentStep: StepId | null
    stepPercent: Record<StepId, number>
  }
}

const Ctx = createContext<Store | null>(null)

export function AppStoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<State>(load)

  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(state)) } catch { /* storage unavailable */ }
  }, [state])

  const stats = useMemo(() => {
    const completed = TASKS.filter(t => state.done[t.id]).length
    const stepPercent = {} as Record<StepId, number>
    for (const s of STEPS) {
      const ts = TASKS.filter(t => t.step === s.id)
      stepPercent[s.id] = Math.round((ts.filter(t => state.done[t.id]).length / ts.length) * 100)
    }
    const current = STEPS.find(s => stepPercent[s.id] < 100)?.id ?? null
    return { total: TASKS.length, completed, percent: Math.round((completed / TASKS.length) * 100), currentStep: current, stepPercent }
  }, [state.done])

  const store: Store = {
    ...state,
    stats,
    toggleTask: (id, value) => setState(s => ({ ...s, done: { ...s.done, [id]: value ?? !s.done[id] } })),
    addMember: name => setState(s => ({ ...s, members: [...s.members, { id: Math.random().toString(36).slice(2, 10), name: name.trim() }] })),
    removeMember: id => setState(s => ({
      ...s,
      members: s.members.filter(m => m.id !== id),
      roles: Object.fromEntries(Object.entries(s.roles).map(([r, ids]) => [r, ids.filter(x => x !== id)])),
    })),
    toggleRole: (roleId, memberId) => setState(s => {
      const cur = s.roles[roleId] || []
      const next = cur.includes(memberId) ? cur.filter(x => x !== memberId) : [...cur, memberId]
      return { ...s, roles: { ...s.roles, [roleId]: next } }
    }),
    setReport: r => setState(s => ({ ...s, report: { ...s.report, ...r } })),
    completeMission: m => setState(s => (s.missions[m] ? s : { ...s, missions: { ...s.missions, [m]: true } })),
    resetAll: () => setState(EMPTY),
  }

  return <Ctx.Provider value={store}>{children}</Ctx.Provider>
}

export function useStore() {
  const s = useContext(Ctx)
  if (!s) throw new Error('useStore outside provider')
  return s
}
