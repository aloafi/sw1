import { AnimatePresence, motion } from 'framer-motion'
import { Plus, UserRound, Users, X, CheckCircle2 } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { PageHeader } from '../components/ui'
import { ROLES, STEPS, TASKS } from '../data/project'
import { useStore } from '../store/AppStore'

const AVATAR = ['#6d5dfc', '#4fb6f5', '#34c995', '#ffb03a', '#f2545b', '#7a52a8', '#3f6aa6']

export default function Team() {
  const { members, roles, addMember, removeMember, toggleRole, done, toggleTask } = useStore()
  const [name, setName] = useState('')
  const color = (id: string) => AVATAR[Math.max(0, members.findIndex(m => m.id === id)) % AVATAR.length]
  const unassigned = ROLES.filter(r => !(roles[r.id] || []).length)

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) return
    addMember(name)
    setName('')
  }

  return (
    <div className="grid gap-5">
      <PageHeader icon={<Users />} ar="توزيع الأدوار" en="Team Roles" sub="أضف الفريق، ثم اضغط على اسم العضو داخل كل دور" />

      {/* members */}
      <section className="card p-4">
        <form onSubmit={submit} className="flex gap-2">
          <input value={name} onChange={e => setName(e.target.value)} placeholder="اسم العضو" className="input" maxLength={30} />
          <button className="btn-primary shrink-0" disabled={!name.trim()}><Plus size={18} /> إضافة</button>
        </form>
        <div className="mt-3 flex flex-wrap gap-2">
          <AnimatePresence>
            {members.map(m => (
              <motion.span key={m.id} layout initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.6, opacity: 0 }}
                className="flex items-center gap-2 rounded-full bg-[#f1f2f8] py-1 pe-1 ps-3 text-sm font-bold">
                <span className="grid size-6 place-items-center rounded-full text-xs text-white" style={{ background: color(m.id) }}>{m.name[0]}</span>
                {m.name}
                <button onClick={() => removeMember(m.id)} className="grid size-6 place-items-center rounded-full hover:bg-danger-soft hover:text-danger" aria-label={`حذف ${m.name}`}><X size={14} /></button>
              </motion.span>
            ))}
          </AnimatePresence>
          {!members.length && <span className="text-sm font-semibold text-muted">👆 ابدأ بإضافة أعضاء فريقك</span>}
        </div>
      </section>

      {/* roles */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {ROLES.map((r, i) => {
          const Icon = r.icon
          const ids = roles[r.id] || []
          const step = STEPS.find(s => s.id === r.steps[0])!
          const tasks = TASKS.filter(t => r.steps.includes(t.step))
          const doneCount = tasks.filter(t => done[t.id]).length
          return (
            <motion.div key={r.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }} className="card flex flex-col overflow-hidden">
              <div className="flex items-center gap-3 p-4" style={{ background: `${r.color}14` }}>
                <motion.div whileHover={{ rotate: -8, scale: 1.05 }} className="grid size-12 place-items-center rounded-2xl text-white shadow-md" style={{ background: r.color }}><Icon size={24} /></motion.div>
                <div className="flex-1">
                  <div className="font-display text-lg leading-tight">{r.ar}</div>
                  <div className="en">{r.en}</div>
                </div>
                <Link to={`/journey/${step.id}`} className="chip bg-white text-ink shadow-sm">{step.num}. {step.ar}</Link>
              </div>
              <div className="flex flex-1 flex-col gap-3 p-4">
                <div className="flex flex-wrap gap-1.5">
                  {r.does.map(d => <span key={d} className="chip bg-[#f1f2f8] text-ink/80">• {d}</span>)}
                </div>
                <div className="text-xs font-bold text-muted">مهام المرحلة: {doneCount}/{tasks.length}</div>
                <div className="mt-auto flex flex-wrap gap-1.5">
                  {members.length ? members.map(m => {
                    const on = ids.includes(m.id)
                    return (
                      <button key={m.id} onClick={() => toggleRole(r.id, m.id)} className={`flex items-center gap-1 rounded-full border-2 px-2.5 py-1 text-xs font-bold transition ${on ? 'text-white' : 'border-[#e1e4f0] bg-white text-muted hover:text-ink'}`} style={on ? { background: r.color, borderColor: r.color } : undefined}>
                        <UserRound size={12} /> {m.name}
                      </button>
                    )
                  }) : <span className="text-xs font-semibold text-muted">أضف أعضاء أولاً</span>}
                </div>
              </div>
            </motion.div>
          )
        })}
      </section>

      {/* summary */}
      {members.length > 0 && (
        <section className="card p-4">
          <h2 className="mb-3 font-display text-lg">🧑‍🤝‍🧑 مين يسوي إيش؟</h2>
          <div className="grid gap-2 sm:grid-cols-2">
            {members.map(m => {
              const mine = ROLES.filter(r => (roles[r.id] || []).includes(m.id))
              return (
                <div key={m.id} className="flex items-center gap-3 rounded-2xl bg-[#f6f7fc] p-2.5">
                  <span className="grid size-9 shrink-0 place-items-center rounded-full font-bold text-white" style={{ background: color(m.id) }}>{m.name[0]}</span>
                  <div className="min-w-0">
                    <div className="font-bold">{m.name}</div>
                    <div className="flex flex-wrap gap-1">
                      {mine.length ? mine.map(r => <span key={r.id} className="chip text-white" style={{ background: r.color }}>{r.ar}</span>) : <span className="text-xs font-semibold text-danger">بدون دور</span>}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            {unassigned.length ? (
              <span className="text-sm font-bold text-[#b06d00]">⚠️ أدوار بدون عضو: {unassigned.map(r => r.ar).join('، ')}</span>
            ) : done.p2 ? (
              <span className="flex items-center gap-1 text-sm font-bold text-ok"><CheckCircle2 size={18} /> تم توزيع الأدوار</span>
            ) : (
              <button onClick={() => toggleTask('p2', true)} className="btn-primary"><CheckCircle2 size={18} /> اعتمد التوزيع (مهمة الخطوة 1)</button>
            )}
          </div>
        </section>
      )}
    </div>
  )
}
