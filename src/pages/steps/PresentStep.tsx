import { AnimatePresence, motion } from 'framer-motion'
import { Pause, Play, RotateCcw, Users } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { SectionTitle } from '../../components/ui'
import { useStore } from '../../store/AppStore'

const SEGMENTS = [
  { sec: 45, t: 'المشكلة والمخطط', e: '🗄️', c: '#6d5dfc' },
  { sec: 60, t: 'عرض حي: الكتابة والنسخ', e: '💻', c: '#4fb6f5' },
  { sec: 75, t: 'نكسرها: قراءة قديمة', e: '💥', c: '#ffb03a' },
  { sec: 60, t: 'الإصلاح + الدليل', e: '🛡️', c: '#34c995' },
  { sec: 60, t: 'المفاهيم والخلاصة', e: '📚', c: '#7a52a8' },
]
const TOTAL = SEGMENTS.reduce((a, s) => a + s.sec, 0) // 300s

const QA = [
  { q: 'ليش ما نقرأ دائماً من القائد؟', a: 'يصير عليه ضغط كبير وتضيع فائدة التابعين في توزيع القراءات.' },
  { q: 'هل Read-Your-Writes يحل كل التأخير؟', a: 'لا، يضمن أنك تشوف كتاباتك أنت فقط، مو كتابات غيرك.' },
  { q: 'وش يصير إذا توقف القائد؟', a: 'الكتابة تتوقف حتى يرجع أو نرقّي تابعاً ليصير قائداً.' },
  { q: 'كيف عرفتوا أن القراءة قديمة؟', a: 'قارنا رقم الإصدار عند التابع مع رقم الإصدار عند القائد.' },
]

const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`

export default function PresentStep() {
  const { members } = useStore()
  const [elapsed, setElapsed] = useState(0)
  const [running, setRunning] = useState(false)
  const [flipped, setFlipped] = useState<number | null>(null)
  const last = useRef(0)

  useEffect(() => {
    if (!running) return
    last.current = performance.now()
    const id = setInterval(() => {
      const n = performance.now()
      const d = (n - last.current) / 1000
      last.current = n
      setElapsed(e => Math.min(TOTAL, e + d))
    }, 200)
    return () => clearInterval(id)
  }, [running])

  useEffect(() => { if (elapsed >= TOTAL) setRunning(false) }, [elapsed])

  let acc = 0
  const segs = SEGMENTS.map((s, i) => {
    const start = acc; acc += s.sec
    return { ...s, start, end: acc, who: members.length ? members[i % members.length].name : null }
  })
  const cur = segs.findIndex(s => elapsed < s.end)
  const remaining = TOTAL - elapsed

  return (
    <>
      <section className="card p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <SectionTitle>⏱️ خطة العرض (5 دقائق) <span className="en">5-minute demo</span></SectionTitle>
          {!members.length && <Link to="/team" className="btn-soft !py-1.5"><Users size={15} /> أضف أعضاء الفريق</Link>}
        </div>

        <div className="mb-4 flex h-4 overflow-hidden rounded-full">
          {segs.map((s, i) => (
            <div key={s.t} className="relative h-full" style={{ width: `${(s.sec / TOTAL) * 100}%`, background: `${s.c}33` }}>
              <div className="h-full transition-all" style={{ background: s.c, width: `${Math.max(0, Math.min(1, (elapsed - s.start) / s.sec)) * 100}%` }} />
              {i < segs.length - 1 && <span className="absolute inset-y-0 left-0 w-0.5 bg-white" />}
            </div>
          ))}
        </div>

        <div className="grid gap-2">
          {segs.map((s, i) => {
            const active = running || elapsed > 0 ? i === cur : false
            const done = elapsed >= s.end
            return (
              <motion.div key={s.t} animate={{ scale: active ? 1.015 : 1 }} className={`flex items-center gap-3 rounded-2xl border-2 p-2.5 ${active ? 'shadow-md' : 'border-[#eceef6]'} ${done ? 'opacity-50' : ''}`} style={active ? { borderColor: s.c, background: `${s.c}12` } : undefined}>
                <span className="grid size-10 shrink-0 place-items-center rounded-xl text-xl" style={{ background: `${s.c}22` }}>{s.e}</span>
                <div className="min-w-0 flex-1">
                  <div className="font-bold">{s.t}</div>
                  <div className="text-xs font-semibold text-muted">🎤 {s.who ?? 'عضو من الفريق'}</div>
                </div>
                <span className="ltr text-sm font-bold text-muted">{fmt(s.sec)}</span>
              </motion.div>
            )
          })}
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-3 rounded-2xl bg-ink p-3 text-white">
          <div className="ltr font-display text-4xl tabular-nums">{fmt(remaining)}</div>
          <div className="text-sm font-semibold opacity-80">{elapsed >= TOTAL ? '⏰ انتهى الوقت — وقت الأسئلة' : cur >= 0 && (running || elapsed > 0) ? `الآن: ${segs[cur].t}` : 'بروفة مع المؤقت'}</div>
          <div className="ms-auto flex gap-2">
            <button onClick={() => setRunning(r => !r)} disabled={elapsed >= TOTAL} className="btn bg-white text-ink">{running ? <><Pause size={16} /> إيقاف</> : <><Play size={16} /> ابدأ</>}</button>
            <button onClick={() => { setRunning(false); setElapsed(0) }} className="btn bg-white/15 text-white"><RotateCcw size={16} /></button>
          </div>
        </div>
      </section>

      <section className="card p-5">
        <SectionTitle>🙋 أسئلة متوقعة <span className="en">Q&A practice</span></SectionTitle>
        <div className="grid gap-3 sm:grid-cols-2">
          {QA.map((x, i) => (
            <button key={x.q} onClick={() => setFlipped(flipped === i ? null : i)} className="min-h-[96px] rounded-2xl border-2 border-[#eceef6] p-3 text-right transition hover:border-danger/40">
              <AnimatePresence mode="wait">
                {flipped === i ? (
                  <motion.div key="a" initial={{ rotateX: 90, opacity: 0 }} animate={{ rotateX: 0, opacity: 1 }} exit={{ rotateX: -90, opacity: 0 }} transition={{ duration: 0.2 }}>
                    <div className="mb-1 text-xs font-bold text-ok">💡 إجابة مقترحة</div>
                    <div className="text-sm font-bold">{x.a}</div>
                  </motion.div>
                ) : (
                  <motion.div key="q" initial={{ rotateX: 90, opacity: 0 }} animate={{ rotateX: 0, opacity: 1 }} exit={{ rotateX: -90, opacity: 0 }} transition={{ duration: 0.2 }}>
                    <div className="mb-1 text-xs font-bold text-danger">❓ سؤال · اضغط للإجابة</div>
                    <div className="font-bold">{x.q}</div>
                  </motion.div>
                )}
              </AnimatePresence>
            </button>
          ))}
        </div>
      </section>
    </>
  )
}
