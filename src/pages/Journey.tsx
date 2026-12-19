import { motion } from 'framer-motion'
import { useEffect, useRef, type ComponentType } from 'react'
import { ArrowLeft, ArrowRight, Check } from 'lucide-react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { StepTasks } from '../components/ui'
import { STEPS, type StepId } from '../data/project'
import { useStore } from '../store/AppStore'
import PlanStep from './steps/PlanStep'
import BuildStep from './steps/BuildStep'
import BreakStep from './steps/BreakStep'
import EvidenceStep from './steps/EvidenceStep'
import ExplainStep from './steps/ExplainStep'
import PresentStep from './steps/PresentStep'

const CONTENT: Record<StepId, ComponentType> = {
  plan: PlanStep, build: BuildStep, break: BreakStep, evidence: EvidenceStep, explain: ExplainStep, present: PresentStep,
}

export default function Journey() {
  const { step } = useParams()
  const { stats } = useStore()
  const activeRef = useRef<HTMLAnchorElement>(null)
  useEffect(() => { activeRef.current?.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' }) }, [step])
  const idx = STEPS.findIndex(s => s.id === step)
  if (idx < 0) return <Navigate to="/journey/plan" replace />
  const s = STEPS[idx]
  const Icon = s.icon
  const Content = CONTENT[s.id]
  const prev = STEPS[idx - 1], next = STEPS[idx + 1]

  return (
    <div className="grid gap-5">
      {/* stepper */}
      <div className="card overflow-x-auto p-3">
        <div className="flex min-w-max items-center gap-1">
          {STEPS.map((st, i) => {
            const active = st.id === s.id
            const complete = stats.stepPercent[st.id] === 100
            const SIcon = st.icon
            return (
              <div key={st.id} className="flex items-center">
                <Link ref={active ? activeRef : undefined} to={`/journey/${st.id}`} className={`relative flex items-center gap-2 rounded-2xl px-3 py-2 text-sm font-bold transition ${active ? 'text-white' : 'text-ink/70 hover:bg-[#f1f2f8]'}`}>
                  {active && <motion.span layoutId="steppill" className="absolute inset-0 rounded-2xl" style={{ background: st.color }} transition={{ type: 'spring', stiffness: 400, damping: 34 }} />}
                  <span className={`relative grid size-7 place-items-center rounded-full text-xs ${active ? 'bg-white/25' : complete ? 'bg-ok text-white' : 'bg-[#eceef6]'}`}>
                    {complete && !active ? <Check size={14} strokeWidth={3} /> : <SIcon size={15} />}
                  </span>
                  <span className="relative">{st.num}. {st.ar}</span>
                </Link>
                {i < STEPS.length - 1 && <span className="mx-0.5 h-0.5 w-4 rounded bg-[#e1e4f0]" />}
              </div>
            )
          })}
        </div>
      </div>

      {/* step header */}
      <motion.div key={s.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="flex items-center gap-4">
        <div className="relative grid size-16 shrink-0 place-items-center rounded-3xl text-white shadow-lg" style={{ background: s.color }}>
          <Icon size={30} />
          <span className="absolute -right-2 -top-2 grid size-7 place-items-center rounded-full border-2 border-white bg-ink text-sm font-bold">{s.num}</span>
        </div>
        <div>
          <div className="ltr text-right text-xs font-bold uppercase tracking-widest" style={{ color: s.color }}>Step {s.num} – {s.en}</div>
          <h1 className="font-display text-3xl leading-tight">{s.ar}</h1>
          <p className="text-sm font-semibold text-muted">{s.goal}</p>
        </div>
      </motion.div>

      <div className="grid items-start gap-5 xl:grid-cols-[1fr_320px]">
        <div className="grid min-w-0 gap-5"><Content /></div>
        <div className="grid gap-4 xl:sticky xl:top-20">
          <StepTasks step={s.id} />
          <div className="flex gap-2">
            {prev && <Link to={`/journey/${prev.id}`} className="btn-ghost flex-1"><ArrowRight size={16} /> {prev.ar}</Link>}
            {next ? <Link to={`/journey/${next.id}`} className="btn-primary flex-1">{next.ar} <ArrowLeft size={16} /></Link>
              : <Link to="/progress" className="btn-primary flex-1">متابعة الإنجاز <ArrowLeft size={16} /></Link>}
          </div>
        </div>
      </div>
    </div>
  )
}
