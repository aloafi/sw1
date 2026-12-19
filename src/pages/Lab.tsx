import { AnimatePresence, motion } from 'framer-motion'
import {
  FlaskConical, PencilLine, Timer, Power, RotateCcw, Eye, EyeOff, ShieldCheck, Download, Trash2,
  Check, AlertTriangle, ArrowLeftRight, Info,
} from 'lucide-react'
import { useEffect, useReducer, useRef, useState } from 'react'
import { Db, type Mood } from '../components/Db'
import { PageHeader } from '../components/ui'
import {
  reducer, initialState, STUDENTS, NODE_NAME, SLOW_LAG, BASE_LAG, studentName, toCSV, download, lagOf,
  type NodeKey, type FollowerKey, type LabState, type ReadResult,
} from '../lab/engine'
import { useStore, type LabMission } from '../store/AppStore'

// diagram geometry, in a 400 x 280 box (RTL: follower 1 on the right)
const GEO: Record<NodeKey, { x: number; y: number; w: number }> = {
  L: { x: 200, y: 4, w: 92 },
  F1: { x: 322, y: 166, w: 80 },
  F2: { x: 78, y: 166, w: 80 },
}
const LINE: Record<FollowerKey, [number, number, number, number]> = {
  F1: [214, 130, 302, 166],
  F2: [186, 130, 98, 166],
}

const MISSIONS: { id: LabMission; text: string }[] = [
  { id: 'write', text: 'اكتب درجة جديدة' },
  { id: 'lag', text: 'فعّل التأخير ثم اكتب' },
  { id: 'stale', text: 'اقرأ قيمة قديمة من التابع 2' },
  { id: 'ryw', text: 'فعّل Read-Your-Writes وأعد القراءة' },
  { id: 'recover', text: 'أوقف القائد ثم أعد النظام' },
  { id: 'csv', text: 'نزّل السجل كدليل' },
]

export default function Lab() {
  const [s, dispatch] = useReducer(reducer, undefined, initialState)
  const t0 = useRef(performance.now())
  const now = () => performance.now() - t0.current
  const { missions, completeMission } = useStore()

  const [student, setStudent] = useState('s1')
  const [grade, setGrade] = useState(95)
  const [follower, setFollower] = useState<FollowerKey>('F2')
  const [flash, setFlash] = useState<{ node: NodeKey; emoji: string; n: number } | null>(null)
  const crashedOnce = useRef(false)

  // animation / delivery loop
  useEffect(() => {
    let raf = 0
    const loop = () => { dispatch({ type: 'tick', now: now() }); raf = requestAnimationFrame(loop) }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [])

  // mission detection from the log
  const lastLen = useRef(0)
  useEffect(() => {
    const fresh = s.log.slice(lastLen.current)
    lastLen.current = s.log.length
    for (const e of fresh) {
      if (e.kind === 'write') {
        completeMission('write')
        if (s.lagOn) completeMission('lag')
      }
      if (e.kind === 'read' && e.stale) completeMission('stale')
      if (e.kind === 'read' && e.redirected) completeMission('ryw')
      if (e.kind === 'crash') crashedOnce.current = true
      if (e.kind === 'recover' && crashedOnce.current) completeMission('recover')
    }
  }, [s.log, s.lagOn, completeMission])

  const ping = (node: NodeKey, emoji: string) => setFlash({ node, emoji, n: Date.now() })

  const doWrite = () => {
    const val = Math.max(0, Math.min(100, Math.round(grade || 0)))
    dispatch({ type: 'write', now: now(), k: student, val })
    if (s.nodes.L.up) {
      ping('L', '✏️')
      setGrade(60 + Math.floor(Math.random() * 41))
    }
  }
  const doRead = (target: NodeKey) => {
    dispatch({ type: 'read', now: now(), target, k: student })
    const willRedirect = target !== 'L' && s.ryw && s.nodes[target].data[student].v < (s.lastWrite[student] || 0) && s.nodes.L.up
    ping(willRedirect ? 'L' : target, '👀')
  }
  const reset = () => { dispatch({ type: 'reset' }); t0.current = performance.now(); lastLen.current = 0; crashedOnce.current = false }
  const exportCsv = () => { download('replication-trace.csv', toCSV(s.log), 'text/csv;charset=utf-8'); completeMission('csv') }

  const mood = (k: NodeKey): Mood => {
    if (k === 'L') return s.nodes.L.up ? 'happy' : 'down'
    return s.nodes[k].data[student].v < s.nodes.L.data[student].v ? 'worried' : 'happy'
  }
  const done = MISSIONS.filter(m => missions[m.id]).length

  return (
    <div className="grid gap-5">
      <PageHeader
        icon={<FlaskConical />}
        ar="مختبر التكرار التفاعلي"
        en="Interactive Replication Lab"
        sub="القائد يرسل كل تحديث للتابعين — جرّب واكسر وأصلح"
        right={<span className="chip bg-warn-soft px-3 py-1.5 text-sm text-[#b06d00]"><Info size={15} /> محاكاة تعليمية ببيانات تجريبية</span>}
      />

      {/* MISSIONS */}
      <div className="card p-4">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-display text-lg">🎯 مهام المختبر</h2>
          <span className="chip bg-brand-soft text-brand">{done}/{MISSIONS.length}</span>
        </div>
        <div className="flex gap-2 overflow-x-auto pb-1">
          {MISSIONS.map((m, i) => {
            const ok = !!missions[m.id]
            return (
              <motion.div key={m.id} layout className={`flex shrink-0 items-center gap-2 rounded-2xl border-2 px-3 py-2 text-sm font-bold ${ok ? 'border-ok/30 bg-ok-soft text-ok' : 'border-[#eceef6] bg-white'}`}>
                <span className={`grid size-6 place-items-center rounded-full text-xs ${ok ? 'bg-ok text-white' : 'bg-[#eceef6]'}`}>{ok ? <Check size={14} strokeWidth={3} /> : i + 1}</span>
                {m.text}
              </motion.div>
            )
          })}
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-[1.6fr_1fr]">
        {/* STAGE */}
        <div className="card p-4">
          <Stage s={s} student={student} mood={mood} flash={flash} />
          <Compare s={s} student={student} />
        </div>

        {/* CONTROLS */}
        <div className="card grid content-start gap-4 p-4">
          <div>
            <div className="mb-2 text-xs font-bold text-muted">الطالب</div>
            <div className="flex flex-wrap gap-2">
              {STUDENTS.map(st => (
                <button key={st.k} onClick={() => setStudent(st.k)} className={`btn !px-3 !py-1.5 ${student === st.k ? 'bg-ink text-white' : 'bg-[#f1f2f8]'}`}>{st.name}</button>
              ))}
            </div>
          </div>

          <div className="flex items-stretch gap-2">
            <input type="number" min={0} max={100} value={grade} onChange={e => setGrade(+e.target.value)} className="input w-20 text-center text-lg" aria-label="الدرجة" />
            <button onClick={doWrite} className="btn-primary flex-1"><PencilLine size={18} /> <span className="ltr">Write New Grade</span></button>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button onClick={() => dispatch({ type: 'toggleLag', now: now() })} className={`btn border-2 ${s.lagOn ? 'border-warn bg-warn text-ink' : 'border-warn/40 bg-warn-soft text-[#a36500]'}`}>
              <Timer size={18} /> <span className="ltr">{s.lagOn ? 'Lag: ON' : 'Simulate Lag'}</span>
            </button>
            {s.nodes.L.up ? (
              <button onClick={() => dispatch({ type: 'crash', now: now() })} className="btn border-2 border-danger/30 bg-danger-soft text-danger"><Power size={18} /> <span className="ltr">Crash Leader</span></button>
            ) : (
              <button disabled className="btn border-2 border-danger bg-danger text-white"><Power size={18} /> <span className="ltr">Leader Down</span></button>
            )}
            <button onClick={() => dispatch({ type: 'recover', now: now() })} disabled={s.nodes.L.up && !s.lagOn} className="btn col-span-2 border-2 border-ok/30 bg-ok-soft text-ok">
              <RotateCcw size={18} /> <span className="ltr">Recover System</span>
            </button>
          </div>

          <div className="rounded-2xl bg-[#f6f7fc] p-3">
            <div className="mb-2 flex items-center justify-between text-xs font-bold text-muted">
              <span>القراءة</span>
              <div className="flex gap-1 rounded-xl bg-white p-1">
                {(['F1', 'F2'] as FollowerKey[]).map(f => (
                  <button key={f} onClick={() => setFollower(f)} className={`rounded-lg px-2 py-0.5 ${follower === f ? 'bg-follower text-white' : ''}`}>{NODE_NAME[f]}</button>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button onClick={() => doRead('L')} className="btn bg-leader text-white shadow-[0_4px_0_#2b8fcf]"><Eye size={18} /> <span className="ltr">Read From Leader</span></button>
              <button onClick={() => doRead(follower)} className="btn bg-follower text-white shadow-[0_4px_0_#1d9a6e]"><Eye size={18} /> <span className="ltr">Read From Follower</span></button>
            </div>
          </div>

          <label className={`flex cursor-pointer items-center justify-between gap-3 rounded-2xl border-2 p-3 transition ${s.ryw ? 'border-brand bg-brand-soft' : 'border-[#eceef6]'}`}>
            <div>
              <div className="flex items-center gap-2 font-bold"><ShieldCheck size={18} className="text-brand" /> <span className="ltr">Read-Your-Writes</span></div>
              <div className="text-xs font-semibold text-muted">إذا التابع متأخر عن كتابتك ← اقرأ من القائد</div>
            </div>
            <input type="checkbox" className="peer sr-only" checked={s.ryw} onChange={e => dispatch({ type: 'setRyw', now: now(), on: e.target.checked })} />
            <span className={`relative h-7 w-12 shrink-0 rounded-full transition ${s.ryw ? 'bg-brand' : 'bg-[#d4d7e6]'}`}>
              <span className={`absolute top-1 size-5 rounded-full bg-white shadow transition-all ${s.ryw ? 'right-6' : 'right-1'}`} />
            </span>
          </label>
        </div>
      </div>

      <ResultCard r={s.result} onTryRyw={() => dispatch({ type: 'setRyw', now: now(), on: true })} ryw={s.ryw} />
      <Evidence s={s} onCsv={exportCsv} onReset={reset} />
    </div>
  )
}

/* ---------------------------------------------------------------- stage */

function Stage({ s, student, mood, flash }: { s: LabState; student: string; mood: (k: NodeKey) => Mood; flash: { node: NodeKey; emoji: string; n: number } | null }) {
  return (
    <div className="relative mx-auto aspect-[400/280] w-full max-w-[560px]">
      <svg viewBox="0 0 400 280" className="absolute inset-0 size-full" aria-hidden>
        <defs>
          <marker id="la" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="4.5" markerHeight="4.5" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#6b7393" /></marker>
        </defs>
        {(['F1', 'F2'] as FollowerKey[]).map(f => {
          const [x1, y1, x2, y2] = LINE[f]
          const slow = lagOf(s, f) > BASE_LAG
          return (
            <g key={f}>
              <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={slow ? '#ffb03a' : '#6b7393'} strokeWidth="5" strokeLinecap="round" strokeDasharray={slow ? '2 9' : undefined} markerEnd="url(#la)" />
              {slow && <text x={(x1 + x2) / 2 + (x2 < x1 ? -30 : 30)} y={(y1 + y2) / 2 - 4} textAnchor="middle" fontSize="12" fontWeight="800" fill="#a36500" style={{ paintOrder: 'stroke', stroke: '#fff', strokeWidth: 4 }}>⏱ {SLOW_LAG / 1000}s</text>}
            </g>
          )
        })}
        {s.packets.map(p => {
          const [x1, y1, x2, y2] = LINE[p.to]
          const t = Math.min(1, Math.max(0, (s.now - p.start) / Math.max(1, p.arrive - p.start)))
          return (
            <g key={p.id} transform={`translate(${x1 + (x2 - x1) * t},${y1 + (y2 - y1) * t})`}>
              <circle r="11" fill="#ffb03a" stroke="#1f2a44" strokeWidth="2.5" />
              <text y="4" textAnchor="middle" fontSize="10" fontWeight="800" fill="#1f2a44">{p.val}</text>
            </g>
          )
        })}
      </svg>

      {(Object.keys(GEO) as NodeKey[]).map(k => {
        const g = GEO[k]
        const n = s.nodes[k]
        const cell = n.data[student]
        const stale = k !== 'L' && cell.v < s.nodes.L.data[student].v
        return (
          <div key={k} className="absolute -translate-x-1/2" style={{ left: `${(g.x / 400) * 100}%`, top: `${(g.y / 280) * 100}%`, width: `${(g.w / 400) * 100}%` }}>
            <div className="relative">
              <Db kind={k === 'L' ? 'leader' : 'follower'} mood={mood(k)} fluid pulse={flash?.node === k} key={flash?.node === k ? flash.n : undefined} />
              <motion.div
                key={`${k}-${cell.val}-${cell.v}`}
                initial={{ scale: 0.4 }} animate={{ scale: 1 }}
                className={`absolute -left-3 -top-2 grid min-w-9 place-items-center rounded-xl border-2 border-ink px-1.5 font-display text-base shadow sm:text-lg ${stale ? 'bg-warn' : 'bg-white'}`}
              >
                {cell.val}
              </motion.div>
              {k === 'L' && !n.up && <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-danger px-2 text-[10px] font-bold text-white sm:text-xs">متوقف</span>}
              <AnimatePresence>
                {flash?.node === k && (
                  <motion.span key={flash.n} className="absolute -top-6 left-1/2 text-2xl" initial={{ opacity: 1, y: 0, x: '-50%' }} animate={{ opacity: 0, y: -28, x: '-50%' }} transition={{ duration: 1.1 }}>{flash.emoji}</motion.span>
                )}
              </AnimatePresence>
            </div>
            <div className="mt-0.5 text-center text-[11px] font-bold leading-tight sm:text-xs">
              {NODE_NAME[k]} <span className="ltr text-muted">v{n.ver}</span>
            </div>
          </div>
        )
      })}
    </div>
  )
}

function Compare({ s, student }: { s: LabState; student: string }) {
  const truth = s.nodes.L.data[student]
  return (
    <div className="mt-4 grid grid-cols-3 gap-2">
      {(['L', 'F1', 'F2'] as NodeKey[]).map(k => {
        const c = s.nodes[k].data[student]
        const stale = c.v < truth.v
        return (
          <div key={k} className={`rounded-2xl border-2 p-2 text-center ${stale ? 'border-warn bg-warn-soft' : k === 'L' ? 'border-leader/40 bg-leader-soft' : 'border-follower/40 bg-follower-soft'}`}>
            <div className="ltr text-[11px] font-bold text-muted sm:text-xs">{k === 'L' ? 'Leader' : `Follower ${k[1]}`}</div>
            <div className="font-display text-2xl sm:text-3xl">{c.val}</div>
            <div className="text-[11px] font-bold">{stale ? '⏳ قديمة' : '✅ محدّثة'}</div>
          </div>
        )
      })}
      <div className="col-span-3 text-center text-xs font-semibold text-muted">درجة {studentName(student)} في كل نسخة</div>
    </div>
  )
}

/* --------------------------------------------------------------- result */

function ResultCard({ r, onTryRyw, ryw }: { r: ReadResult | null; onTryRyw: () => void; ryw: boolean }) {
  if (!r) {
    return (
      <div className="card flex items-center gap-4 p-4">
        <div className="text-4xl">🧪</div>
        <div className="font-bold">ابدأ: اضغط <span className="ltr text-warn">Simulate Lag</span> ← <span className="ltr text-brand">Write New Grade</span> ← <span className="ltr text-follower">Read From Follower</span></div>
      </div>
    )
  }
  const name = studentName(r.k)
  const style = {
    fresh: { bg: 'bg-ok-soft border-ok/40', emo: '✅', title: `قراءة حديثة: ${name} = ${r.val}` },
    redirect: { bg: 'bg-brand-soft border-brand/40', emo: '🛡️', title: `Read-Your-Writes: ${name} = ${r.val}` },
    stale: { bg: 'bg-warn-soft border-warn', emo: '🥶', title: `قراءة قديمة! حصلت ${r.val} والصحيح ${r.truth}` },
    error: { bg: 'bg-danger-soft border-danger/40', emo: '💥', title: r.message ?? '' },
    wait: { bg: 'bg-[#f1f2f8] border-[#d4d7e6]', emo: '⏳', title: r.message ?? '' },
  }[r.kind]

  return (
    <AnimatePresence mode="wait">
      <motion.div key={r.id} initial={{ opacity: 0, scale: 0.97, y: 8 }} animate={{ opacity: 1, scale: 1, y: 0 }} className={`rounded-3xl border-2 p-4 ${style.bg}`}>
        <div className="flex items-center gap-4">
          <div className="text-4xl">{style.emo}</div>
          <div>
            <div className="font-display text-xl leading-tight">{style.title}</div>
            {(r.kind === 'fresh' || r.kind === 'stale') && <div className="text-sm font-semibold text-muted">من {NODE_NAME[r.node]} · <span className="ltr">v{r.v}</span></div>}
            {r.kind === 'redirect' && <div className="flex items-center gap-1 text-sm font-semibold text-muted"><ArrowLeftRight size={14} /> {NODE_NAME[r.asked]} ما وصله تحديثك (v{r.truthV}) ← القراءة ذهبت للقائد</div>}
          </div>
        </div>

        {r.kind === 'stale' && (
          <div className="mt-4">
            <div className="mb-2 flex items-center gap-1.5 text-sm font-bold"><AlertTriangle size={16} className="text-warn" /> ليش صارت قراءة قديمة؟</div>
            <div className="grid gap-2 sm:grid-cols-3">
              {[
                { n: 1, icon: '✏️', t: `الكتابة وصلت القائد: ${r.truth}`, c: 'bg-leader-soft' },
                { n: 2, icon: '🐢', t: `التحديث ما وصل ${NODE_NAME[r.node]} بسبب التأخير`, c: 'bg-warn-soft' },
                { n: 3, icon: '👀', t: `القراءة من ${NODE_NAME[r.node]} رجّعت ${r.val}`, c: 'bg-danger-soft' },
              ].map((f, i) => (
                <motion.div key={f.n} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.15 + i * 0.2 }} className={`flex items-center gap-2 rounded-2xl border-2 border-white p-2.5 text-sm font-bold ${f.c}`}>
                  <span className="text-2xl">{f.icon}</span>{f.t}
                </motion.div>
              ))}
            </div>
            {!ryw && <button onClick={onTryRyw} className="btn-primary mt-3"><ShieldCheck size={18} /> فعّل Read-Your-Writes وأعد القراءة</button>}
          </div>
        )}
      </motion.div>
    </AnimatePresence>
  )
}

/* ------------------------------------------------------------- evidence */

const KIND_LABEL: Record<string, { t: string; c: string }> = {
  write: { t: '✏️ كتابة', c: 'bg-warn-soft' },
  repl: { t: '📋 نسخ', c: 'bg-brand-soft' },
  read: { t: '👀 قراءة', c: 'bg-leader-soft' },
  error: { t: '⛔ فشل', c: 'bg-danger-soft' },
  crash: { t: '💥 توقف', c: 'bg-danger-soft' },
  recover: { t: '🔄 استعادة', c: 'bg-ok-soft' },
  lag: { t: '⏱ تأخير', c: 'bg-warn-soft' },
}

function Evidence({ s, onCsv, onReset }: { s: LabState; onCsv: () => void; onReset: () => void }) {
  const reads = s.log.filter(e => e.kind === 'read' && e.asked && e.asked !== 'L' && e.val != null)
  const before = reads.filter(e => !e.ryw), after = reads.filter(e => e.ryw)
  const row = (arr: typeof reads) => ({ n: arr.length, stale: arr.filter(e => e.stale).length })
  const b = row(before), a = row(after)

  return (
    <div className="card p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-display text-lg">📒 الدليل <span className="en">Read/write trace with lag</span></h2>
        <div className="flex gap-2">
          <button onClick={onCsv} disabled={!s.log.length} className="btn-soft"><Download size={16} /> CSV</button>
          <button onClick={onReset} className="btn-ghost"><Trash2 size={16} /> من جديد</button>
        </div>
      </div>

      <div className="mb-4 overflow-hidden rounded-2xl border-2 border-[#eceef6]">
        <table className="w-full text-center text-sm">
          <thead className="bg-[#f6f7fc] text-xs text-muted">
            <tr><th className="p-2">قراءات من التابعين</th><th className="p-2">العدد</th><th className="p-2">قديمة</th><th className="p-2">النسبة</th></tr>
          </thead>
          <tbody className="font-bold">
            <tr className="border-t-2 border-[#eceef6]"><td className="p-2"><EyeOff size={14} className="inline" /> قبل (بدون RYW)</td><td>{b.n}</td><td className="text-danger">{b.stale}</td><td>{b.n ? Math.round((b.stale / b.n) * 100) : 0}%</td></tr>
            <tr className="border-t-2 border-[#eceef6]"><td className="p-2"><ShieldCheck size={14} className="inline text-brand" /> بعد (مع RYW)</td><td>{a.n}</td><td className="text-ok">{a.stale}</td><td>{a.n ? Math.round((a.stale / a.n) * 100) : 0}%</td></tr>
          </tbody>
        </table>
      </div>

      <div className="max-h-80 overflow-auto rounded-2xl border-2 border-[#eceef6]">
        {s.log.length === 0 ? (
          <div className="p-6 text-center text-sm font-semibold text-muted">السجل فاضي — كل عملية في المختبر تظهر هنا ✨</div>
        ) : (
          <table className="w-full whitespace-nowrap text-center text-xs sm:text-sm">
            <thead className="sticky top-0 bg-ink text-white">
              <tr><th className="p-2">الوقت</th><th className="p-2">الحدث</th><th className="p-2">العقدة</th><th className="p-2">الطالب</th><th className="p-2">القيمة</th><th className="p-2">النتيجة</th></tr>
            </thead>
            <tbody>
              {[...s.log].reverse().map(e => (
                <tr key={e.id} className="border-t border-[#eceef6] font-semibold">
                  <td className="ltr p-2 text-muted">{(e.t / 1000).toFixed(2)}s</td>
                  <td className="p-2"><span className={`chip ${KIND_LABEL[e.kind].c}`}>{KIND_LABEL[e.kind].t}</span></td>
                  <td className="p-2">{e.redirected && e.asked ? `${NODE_NAME[e.asked]} ↪ القائد` : NODE_NAME[e.node]}</td>
                  <td className="p-2">{e.k ? studentName(e.k) : '—'}</td>
                  <td className="p-2"><span className="ltr">{e.val ?? '—'}{e.v != null && <span className="text-muted"> · v{e.v}</span>}</span></td>
                  <td className="p-2">
                    {e.kind === 'read' && e.val != null && (e.stale ? <span className="chip bg-danger-soft text-danger">قديمة (الصحيح {e.truth})</span> : <span className="chip bg-ok-soft text-ok">حديثة</span>)}
                    {e.kind === 'read' && e.ryw && <span className="chip ms-1 bg-brand text-white">RYW</span>}
                    {e.kind === 'repl' && e.delay != null && <span className="ltr text-muted">+{(e.delay / 1000).toFixed(2)}s</span>}
                    {(e.kind === 'lag' || e.kind === 'crash' || e.kind === 'recover' || e.kind === 'error' || e.note === 'waiting for follower') && <span className="ltr text-muted">{e.note}</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
