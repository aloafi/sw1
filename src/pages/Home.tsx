import { motion } from 'framer-motion'
import { ArrowLeft, FlaskConical, Rocket, CalendarDays, Users2, FileSearch } from 'lucide-react'
import { Link } from 'react-router-dom'
import { SystemDiagram } from '../components/SystemDiagram'
import { PROJECT_CARD, STEPS } from '../data/project'
import { useStore } from '../store/AppStore'

export default function Home() {
  const { stats } = useStore()
  return (
    <div className="grid gap-6">
      {/* HERO */}
      <section className="card relative overflow-hidden p-5 sm:p-8">
        <div className="pointer-events-none absolute -left-16 -top-16 size-56 rounded-full bg-brand-soft" />
        <div className="pointer-events-none absolute -bottom-20 left-1/3 size-48 rounded-full bg-follower-soft" />
        <div className="relative grid items-center gap-6 lg:grid-cols-[1.05fr_1fr]">
          <div>
            <motion.span initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="chip mb-3 bg-warn-soft px-3 py-1 text-sm text-[#b06d00]">
              🎓 مشروع رقم {PROJECT_CARD.number}
            </motion.span>
            <h1 className="ltr text-right font-display text-4xl leading-[1.05] sm:text-5xl lg:text-6xl">
              Replicated<br /><span className="text-brand">Grades</span> Store
            </h1>
            <p className="ltr mt-3 text-right text-base font-semibold text-muted sm:text-lg">
              Build a replicated database, simulate failures, and discover how to keep data consistent.
            </p>
            <p className="mt-1 text-base font-bold">ابنِ قاعدة بيانات مكررة، اكسرها، ثم أصلحها 🔧</p>

            <div className="mt-6 flex flex-wrap gap-3">
              <Link to={`/journey/${stats.currentStep ?? 'plan'}`} className="btn-primary px-5 py-3 text-base">
                <Rocket size={19} /> Start Project
              </Link>
              <Link to="/lab" className="btn-ghost px-5 py-3 text-base">
                <FlaskConical size={19} /> Explore How It Works
              </Link>
            </div>
          </div>
          <SystemDiagram />
        </div>
      </section>

      {/* JOURNEY STRIP */}
      <section className="card p-5">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-xl">🗺️ رحلتك في 6 خطوات</h2>
          <Link to="/progress" className="text-sm font-bold text-brand">{stats.percent}% مكتمل</Link>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {STEPS.map((s, i) => {
            const Icon = s.icon
            const pct = stats.stepPercent[s.id]
            return (
              <motion.div key={s.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                <Link to={`/journey/${s.id}`} className="group flex h-full flex-col items-center gap-2 rounded-2xl border-2 border-[#eceef6] p-3 text-center transition hover:-translate-y-1 hover:border-transparent hover:shadow-lg">
                  <div className="relative grid size-14 place-items-center rounded-2xl text-white shadow-md transition group-hover:rotate-[-6deg]" style={{ background: s.color }}>
                    <Icon size={26} />
                    <span className="absolute -right-2 -top-2 grid size-6 place-items-center rounded-full border-2 border-white bg-ink text-xs font-bold">{s.num}</span>
                  </div>
                  <div className="font-display text-base leading-tight">{s.ar}</div>
                  <div className="en -mt-1.5">{s.en}</div>
                  <div className="mt-auto h-1.5 w-full overflow-hidden rounded-full bg-[#eceef6]">
                    <div className="h-full rounded-full" style={{ width: `${pct}%`, background: s.color }} />
                  </div>
                </Link>
              </motion.div>
            )
          })}
        </div>
      </section>

      {/* PROJECT CARD FACTS */}
      <section className="grid gap-4 sm:grid-cols-3">
        {[
          { icon: <CalendarDays />, label: 'المحاضرات', value: PROJECT_CARD.classes, color: 'bg-leader-soft text-[#1c86c6]' },
          { icon: <Users2 />, label: 'المجموعات', value: PROJECT_CARD.groups.join(' · '), color: 'bg-follower-soft text-[#16996b]' },
          { icon: <FileSearch />, label: 'الدليل المطلوب', value: PROJECT_CARD.evidence, color: 'bg-warn-soft text-[#b06d00]' },
        ].map(f => (
          <div key={f.label} className="card flex items-center gap-3 p-4">
            <div className={`grid size-12 shrink-0 place-items-center rounded-2xl ${f.color}`}>{f.icon}</div>
            <div className="min-w-0">
              <div className="text-xs font-bold text-muted">{f.label}</div>
              <div className="ltr truncate text-right font-bold">{f.value}</div>
            </div>
          </div>
        ))}
      </section>

      <Link to="/help" className="mx-auto flex items-center gap-1 text-sm font-bold text-muted hover:text-brand">
        مصطلح غير واضح؟ افتح المساعدة <ArrowLeft size={16} />
      </Link>
    </div>
  )
}
