import { motion } from 'framer-motion'
import { Award, UserRound } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { PageHeader } from '../components/ui'
import { RUBRIC, STEPS } from '../data/project'

const TOTAL = RUBRIC.reduce((a, r) => a + r.marks, 0) // 20

function Donut({ active, onHover }: { active: string | null; onHover: (id: string | null) => void }) {
  const r = 70, c = 2 * Math.PI * r
  let off = 0
  return (
    <svg viewBox="0 0 200 200" className="w-full max-w-[220px]">
      <g transform="rotate(-90 100 100)">
        {RUBRIC.map(x => {
          const len = (x.marks / TOTAL) * c
          const el = (
            <motion.circle key={x.id} cx="100" cy="100" r={r} fill="none" stroke={x.color}
              strokeWidth={active === x.id ? 34 : 26} strokeDasharray={`${len - 3} ${c - len + 3}`} strokeDashoffset={-off}
              onMouseEnter={() => onHover(x.id)} onMouseLeave={() => onHover(null)} onClick={() => onHover(active === x.id ? null : x.id)}
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="cursor-pointer transition-[stroke-width]"
            />
          )
          off += len
          return el
        })}
      </g>
      <text x="100" y="98" textAnchor="middle" fontSize="40" fontWeight="800" fill="#1f2a44" fontFamily="Baloo Bhaijaan 2">{active ? RUBRIC.find(x => x.id === active)!.marks : TOTAL}</text>
      <text x="100" y="122" textAnchor="middle" fontSize="13" fontWeight="700" fill="#6b7393">{active ? `من ${TOTAL}` : 'درجة'}</text>
    </svg>
  )
}

export default function Rubric() {
  const [active, setActive] = useState<string | null>(null)
  const [self, setSelf] = useState<Record<string, number>>({})
  const selfTotal = RUBRIC.reduce((a, r) => a + (self[r.id] || 0), 0)

  return (
    <div className="grid gap-5">
      <PageHeader icon={<Award />} ar="توزيع الدرجات" en="Grading Rubric (20 marks)" />

      <section className="card grid items-center gap-6 p-5 md:grid-cols-[auto_1fr]">
        <div className="justify-self-center"><Donut active={active} onHover={setActive} /></div>
        <div>
          <div className="flex h-12 overflow-hidden rounded-2xl">
            {RUBRIC.map(x => (
              <motion.button key={x.id} onMouseEnter={() => setActive(x.id)} onMouseLeave={() => setActive(null)} onClick={() => setActive(active === x.id ? null : x.id)}
                className="grid place-items-center font-display text-xl text-white transition"
                style={{ background: x.color, width: `${(x.marks / TOTAL) * 100}%`, opacity: active && active !== x.id ? 0.35 : 1 }}
                initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 0.5 }}>
                {x.marks}
              </motion.button>
            ))}
          </div>
          <div className="mt-4 grid gap-1.5">
            {RUBRIC.map(x => (
              <div key={x.id} onMouseEnter={() => setActive(x.id)} onMouseLeave={() => setActive(null)} className={`flex items-center gap-3 rounded-xl px-2 py-1.5 transition ${active === x.id ? 'bg-[#f6f7fc]' : ''}`}>
                <span className="size-4 shrink-0 rounded" style={{ background: x.color }} />
                <span className="flex-1 text-sm font-bold">{x.ar} <span className="en">{x.en}</span></span>
                <span className="ltr font-display text-lg" style={{ color: x.color }}>{x.marks} / {TOTAL}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="flex items-center gap-3 rounded-2xl border-2 border-r5/30 bg-[#fbeaea] p-3 font-bold text-r5">
        <UserRound className="shrink-0" /> درجة العرض والعمل الجماعي فردية لكل طالب <span className="en hidden text-r5/70 sm:inline">Presentation & teamwork marks are given to each student</span>
      </div>

      <section className="card p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-lg">🎯 قيّم فريقك <span className="en">Self-check</span></h2>
          <div className="flex items-center gap-2 rounded-2xl bg-ink px-4 py-2 text-white">
            <span className="text-sm font-semibold opacity-80">تقديرك</span>
            <span className="ltr font-display text-2xl">{selfTotal} / {TOTAL}</span>
          </div>
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          {RUBRIC.map(x => {
            const step = STEPS.find(s => s.id === x.step)!
            const v = self[x.id] || 0
            return (
              <div key={x.id} className="rounded-2xl border-2 p-3" style={{ borderColor: `${x.color}40` }}>
                <div className="mb-2 flex items-center justify-between gap-2">
                  <div className="font-bold" style={{ color: x.color }}>{x.ar}</div>
                  <Link to={`/journey/${step.id}`} className="chip bg-[#f1f2f8] text-ink">الخطوة {step.num}</Link>
                </div>
                <ul className="mb-3 grid gap-1 text-sm font-semibold text-ink/80">
                  {x.how.map(h => <li key={h}>✔ {h}</li>)}
                </ul>
                <div className="flex items-center gap-1.5">
                  {Array.from({ length: x.marks }, (_, i) => (
                    <motion.button key={i} whileTap={{ scale: 0.85 }} onClick={() => setSelf(s => ({ ...s, [x.id]: v === i + 1 ? i : i + 1 }))}
                      className="size-8 rounded-lg border-2 transition" aria-label={`${i + 1} من ${x.marks}`}
                      style={{ borderColor: x.color, background: i < v ? x.color : 'white' }} />
                  ))}
                  <span className="ltr ms-2 text-sm font-bold text-muted">{v}/{x.marks}</span>
                </div>
              </div>
            )
          })}
        </div>
      </section>
    </div>
  )
}
