/** Replication engine for the lab — pure reducer, made-up data only. */

export type NodeKey = 'L' | 'F1' | 'F2'
export type FollowerKey = 'F1' | 'F2'
export interface Cell { val: number; v: number }
export interface DbNode { data: Record<string, Cell>; ver: number; up: boolean }

export interface Packet {
  id: number; to: FollowerKey; k: string; val: number; v: number
  sentAt: number; start: number; arrive: number
}

export type LogKind = 'write' | 'repl' | 'read' | 'error' | 'crash' | 'recover' | 'lag'
export interface LogEntry {
  id: number; t: number; kind: LogKind; node: NodeKey
  asked?: NodeKey; k?: string; val?: number; v?: number
  truth?: number; truthV?: number; stale?: boolean; ryw?: boolean; redirected?: boolean; note?: string; delay?: number
}

export type ReadKind = 'fresh' | 'stale' | 'redirect' | 'error' | 'wait'
export interface ReadResult {
  id: number; kind: ReadKind; asked: NodeKey; node: NodeKey; k: string
  val?: number; v?: number; truth: number; truthV: number; message?: string
}

export interface LabState {
  nodes: Record<NodeKey, DbNode>
  packets: Packet[]
  lagOn: boolean
  ryw: boolean
  lastWrite: Record<string, number>
  seq: number
  log: LogEntry[]
  result: ReadResult | null
  now: number
  ids: number
}

export const STUDENTS = [
  { k: 's1', name: 'سارة', id: 'ST-101' },
  { k: 's2', name: 'خالد', id: 'ST-102' },
  { k: 's3', name: 'نورة', id: 'ST-103' },
]
export const INIT_GRADES: Record<string, number> = { s1: 87, s2: 78, s3: 91 }
export const BASE_LAG = 700
export const SLOW_LAG = 6000
export const NODE_NAME: Record<NodeKey, string> = { L: 'القائد', F1: 'التابع 1', F2: 'التابع 2' }
export const NODE_EN: Record<NodeKey, string> = { L: 'Leader', F1: 'Follower 1', F2: 'Follower 2' }
export const studentName = (k: string) => STUDENTS.find(s => s.k === k)?.name ?? k

const freshNode = (): DbNode => ({
  data: Object.fromEntries(Object.entries(INIT_GRADES).map(([k, val]) => [k, { val, v: 0 }])),
  ver: 0,
  up: true,
})

export const initialState = (): LabState => ({
  nodes: { L: freshNode(), F1: freshNode(), F2: freshNode() },
  packets: [], lagOn: false, ryw: false, lastWrite: {}, seq: 0, log: [], result: null, now: 0, ids: 1,
})

export const lagOf = (s: Pick<LabState, 'lagOn'>, f: FollowerKey) => (f === 'F2' && s.lagOn ? SLOW_LAG : BASE_LAG)

export type Action =
  | { type: 'tick'; now: number }
  | { type: 'write'; now: number; k: string; val: number }
  | { type: 'read'; now: number; target: NodeKey; k: string }
  | { type: 'toggleLag'; now: number }
  | { type: 'crash'; now: number }
  | { type: 'recover'; now: number }
  | { type: 'setRyw'; now: number; on: boolean }
  | { type: 'reset' }

function addLog(s: LabState, e: Omit<LogEntry, 'id'>): LabState {
  return { ...s, ids: s.ids + 1, log: [...s.log, { ...e, id: s.ids }].slice(-400) }
}

export function reducer(s: LabState, a: Action): LabState {
  switch (a.type) {
    case 'reset':
      return initialState()

    case 'tick': {
      if (!s.packets.length) return s
      const due = s.packets.filter(p => p.arrive <= a.now)
      let next: LabState = { ...s, now: a.now }
      if (!due.length) return next
      next.packets = s.packets.filter(p => p.arrive > a.now)
      for (const p of due) {
        const n = next.nodes[p.to]
        const cell = n.data[p.k]
        next = {
          ...next,
          nodes: {
            ...next.nodes,
            [p.to]: { ...n, ver: Math.max(n.ver, p.v), data: { ...n.data, [p.k]: p.v > cell.v ? { val: p.val, v: p.v } : cell } },
          },
        }
        next = addLog(next, { t: p.arrive, kind: 'repl', node: p.to, k: p.k, val: p.val, v: p.v, delay: p.arrive - p.sentAt })
      }
      return next
    }

    case 'write': {
      const L = s.nodes.L
      if (!L.up) {
        const r: ReadResult = { id: s.ids, kind: 'error', asked: 'L', node: 'L', k: a.k, truth: L.data[a.k].val, truthV: L.data[a.k].v, message: 'القائد متوقف — لا يمكن الكتابة الآن' }
        return addLog({ ...s, result: r }, { t: a.now, kind: 'error', node: 'L', k: a.k, val: a.val, note: 'write rejected: leader down' })
      }
      const v = s.seq + 1
      let next: LabState = {
        ...s,
        seq: v,
        now: a.now,
        lastWrite: { ...s.lastWrite, [a.k]: v },
        nodes: { ...s.nodes, L: { ...L, ver: v, data: { ...L.data, [a.k]: { val: a.val, v } } } },
      }
      next = addLog(next, { t: a.now, kind: 'write', node: 'L', k: a.k, val: a.val, v })
      const packets = [...next.packets]
      for (const f of ['F1', 'F2'] as FollowerKey[]) {
        const prev = Math.max(0, ...packets.filter(p => p.to === f).map(p => p.arrive))
        const arrive = Math.max(a.now + lagOf(next, f), prev + 1) // keep order
        packets.push({ id: next.ids + packets.length, to: f, k: a.k, val: a.val, v, sentAt: a.now, start: a.now, arrive })
      }
      return { ...next, packets }
    }

    case 'read': {
      const L = s.nodes.L
      const truth = L.data[a.k]
      const base = { id: s.ids, asked: a.target, k: a.k, truth: truth.val, truthV: truth.v }
      if (a.target === 'L') {
        if (!L.up) {
          const r: ReadResult = { ...base, kind: 'error', node: 'L', message: 'القائد متوقف — جرّب القراءة من تابع أو اضغط Recover System' }
          return addLog({ ...s, result: r }, { t: a.now, kind: 'error', node: 'L', k: a.k, note: 'read failed: leader down' })
        }
        const r: ReadResult = { ...base, kind: 'fresh', node: 'L', val: truth.val, v: truth.v }
        return addLog({ ...s, result: r }, { t: a.now, kind: 'read', node: 'L', asked: 'L', k: a.k, val: truth.val, v: truth.v, truth: truth.val, truthV: truth.v, stale: false, ryw: s.ryw })
      }
      const f = s.nodes[a.target]
      const cell = f.data[a.k]
      const mine = s.lastWrite[a.k] || 0
      if (s.ryw && cell.v < mine) {
        if (L.up) {
          const r: ReadResult = { ...base, kind: 'redirect', node: 'L', val: truth.val, v: truth.v }
          return addLog({ ...s, result: r }, { t: a.now, kind: 'read', node: 'L', asked: a.target, redirected: true, k: a.k, val: truth.val, v: truth.v, truth: truth.val, truthV: truth.v, stale: false, ryw: true })
        }
        const r: ReadResult = { ...base, kind: 'wait', node: a.target, message: 'التابع لم يصله تحديثك والقائد متوقف — ننتظر بدل إرجاع قيمة قديمة' }
        return addLog({ ...s, result: r }, { t: a.now, kind: 'read', node: a.target, asked: a.target, k: a.k, truth: truth.val, truthV: truth.v, ryw: true, note: 'waiting for follower' })
      }
      const stale = cell.v < truth.v
      const r: ReadResult = { ...base, kind: stale ? 'stale' : 'fresh', node: a.target, val: cell.val, v: cell.v }
      return addLog({ ...s, result: r }, { t: a.now, kind: 'read', node: a.target, asked: a.target, k: a.k, val: cell.val, v: cell.v, truth: truth.val, truthV: truth.v, stale, ryw: s.ryw })
    }

    case 'toggleLag': {
      const lagOn = !s.lagOn
      return addLog({ ...s, lagOn }, { t: a.now, kind: 'lag', node: 'F2', note: lagOn ? `lag ON (${SLOW_LAG / 1000}s)` : 'lag OFF' })
    }

    case 'crash':
      if (!s.nodes.L.up) return s
      return addLog({ ...s, nodes: { ...s.nodes, L: { ...s.nodes.L, up: false } } }, { t: a.now, kind: 'crash', node: 'L', note: 'leader crashed' })

    case 'recover': {
      // leader back up, lag removed, followers catch up quickly (in order)
      const packets: Packet[] = []
      for (const f of ['F1', 'F2'] as FollowerKey[]) {
        let prev = a.now
        for (const p of s.packets.filter(x => x.to === f).sort((x, y) => x.arrive - y.arrive)) {
          const arrive = Math.min(p.arrive, Math.max(prev + 150, a.now + 500))
          packets.push({ ...p, start: a.now, arrive })
          prev = arrive
        }
      }
      return addLog(
        { ...s, lagOn: false, packets, nodes: { ...s.nodes, L: { ...s.nodes.L, up: true } } },
        { t: a.now, kind: 'recover', node: 'L', note: 'system recovered' },
      )
    }

    case 'setRyw':
      return { ...s, ryw: a.on }
  }
}

export function toCSV(log: LogEntry[]) {
  const head = ['time_s', 'event', 'node', 'asked', 'student', 'value', 'version', 'leader_value', 'leader_version', 'result', 'read_your_writes', 'replication_delay_s', 'note']
  const rows = log.map(e => [
    (e.t / 1000).toFixed(3), e.kind, NODE_EN[e.node], e.asked ? NODE_EN[e.asked] : '',
    e.k ? studentName(e.k) : '', e.val ?? '', e.v ?? '', e.truth ?? '', e.truthV ?? '',
    e.kind === 'read' ? (e.redirected ? 'REDIRECTED→FRESH' : e.stale ? 'STALE' : e.val != null ? 'FRESH' : 'WAIT') : '',
    e.kind === 'read' ? (e.ryw ? 'on' : 'off') : '',
    e.delay != null ? (e.delay / 1000).toFixed(3) : '', e.note ?? '',
  ])
  return '\ufeff' + [head, ...rows].map(r => r.join(',')).join('\n')
}

export function download(name: string, content: string, type: string) {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([content], { type }))
  a.download = name
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
}
