import { motion } from 'framer-motion'
import { Check } from 'lucide-react'
import type { ReactNode } from 'react'
import { TASKS, type StepId } from '../data/project'
import { useStore } from '../store/AppStore'

export function PageHeader({ en, ar, sub, icon, right }: { en: string; ar: string; sub?: string; icon?: ReactNode; right?: ReactNode }) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
      <div className="flex items-center gap-3">
        {icon && <div className="grid size-12 place-items-center rounded-2xl bg-brand-soft text-brand">{icon}</div>}
        <div>
          <h1 className="font-display text-2xl leading-tight sm:text-3xl">{ar} <span className="en text-base">{en}</span></h1>
          {sub && <p className="mt-0.5 text-sm font-medium text-muted">{sub}</p>}
        </div>
      </div>
      {right}
    </div>
  )
}

export function SectionTitle({ children, icon }: { children: ReactNode; icon?: ReactNode }) {
  return <h2 className="mb-3 flex items-center gap-2 font-display text-lg">{icon}{children}</h2>
}

export function TaskCheck({ id, text, compact = false }: { id: string; text: string; compact?: boolean }) {
  const { done, toggleTask } = useStore()
  const on = !!done[id]
  return (
    <button
      onClick={() => toggleTask(id)}
      className={`flex w-full items-center gap-3 rounded-2xl border-2 text-right transition ${compact ? 'px-3 py-2' : 'px-3.5 py-2.5'} ${on ? 'border-ok/40 bg-ok-soft' : 'border-[#e6e8f2] bg-white hover:border-brand/40'}`}
      role="checkbox"
      aria-checked={on}
    >
      <motion.span
        animate={{ scale: on ? [1, 1.25, 1] : 1 }}
        className={`grid size-6 shrink-0 place-items-center rounded-lg border-2 ${on ? 'border-ok bg-ok text-white' : 'border-[#c9cde0] bg-white'}`}
      >
        {on && <Check size={16} strokeWidth={3.5} />}
      </motion.span>
      <span className={`text-sm font-semibold ${on ? 'text-ok line-through decoration-2' : ''}`}>{text}</span>
    </button>
  )
}

export function StepTasks({ step }: { step: StepId }) {
  const tasks = TASKS.filter(t => t.step === step)
  const { stats } = useStore()
  return (
    <div className="card p-4">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="font-display text-lg">✅ مهام هذه الخطوة</h3>
        <span className="chip bg-ok-soft text-ok">{stats.stepPercent[step]}%</span>
      </div>
      <div className="grid gap-2">
        {tasks.map(t => <TaskCheck key={t.id} id={t.id} text={t.text} />)}
      </div>
    </div>
  )
}

export function Ring({ value, size = 120, stroke = 12, color = '#6d5dfc', children }: { value: number; size?: number; stroke?: number; color?: string; children?: ReactNode }) {
  const r = (size - stroke) / 2
  const c = 2 * Math.PI * r
  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} stroke="#eceef6" strokeWidth={stroke} fill="none" />
        <motion.circle
          cx={size / 2} cy={size / 2} r={r} stroke={color} strokeWidth={stroke} fill="none" strokeLinecap="round"
          strokeDasharray={c}
          initial={{ strokeDashoffset: c }}
          animate={{ strokeDashoffset: c - (c * value) / 100 }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
        />
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center">{children}</div>
    </div>
  )
}

export function Bar({ value, color = '#6d5dfc' }: { value: number; color?: string }) {
  return (
    <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#eceef6]">
      <motion.div className="h-full rounded-full" style={{ background: color }} initial={{ width: 0 }} animate={{ width: `${value}%` }} transition={{ duration: 0.6 }} />
    </div>
  )
}
