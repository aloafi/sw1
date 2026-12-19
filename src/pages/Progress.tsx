import { CheckCircle2, CircleDashed, LayoutDashboard, MapPin, RotateCcw, FileCheck2 } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Bar, PageHeader, Ring, TaskCheck } from '../components/ui'
import { STEPS, TASKS } from '../data/project'
import { useStore } from '../store/AppStore'

export default function Progress() {
  const { stats, done, missions, resetAll } = useStore()
  const [confirm, setConfirm] = useState(false)
  const current = STEPS.find(s => s.id === stats.currentStep)

  const evidence = [
    ...TASKS.filter(t => t.evidence).map(t => ({ label: t.text, ok: !!done[t.id] })),
    { label: 'قراءة قديمة ظهرت في المختبر', ok: !!missions.stale },
    { label: 'إصلاح RYW ظهر في المختبر', ok: !!missions.ryw },
    { label: 'تم تنزيل سجل CSV', ok: !!missions.csv },
  ]

  const kpis = [
    { icon: <CheckCircle2 />, label: 'مكتملة', value: stats.completed, c: 'bg-ok-soft text-ok' },
    { icon: <CircleDashed />, label: 'متبقية', value: stats.total - stats.completed, c: 'bg-warn-soft text-[#b06d00]' },
    { icon: <FileCheck2 />, label: 'أدلة موثقة', value: `${evidence.filter(e => e.ok).length}/${evidence.length}`, c: 'bg-brand-soft text-brand' },
  ]

  return (
    <div className="grid gap-5">
      <PageHeader icon={<LayoutDashboard />} ar="متابعة الإنجاز" en="Progress Dashboard" sub="يُحفظ تلقائياً في هذا المتصفح" />

      <div className="grid gap-4 lg:grid-cols-[auto_1fr]">
        <div className="card flex items-center gap-5 p-5">
          <Ring value={stats.percent} size={130}>
            <div>
              <div className="font-display text-3xl">{stats.percent}%</div>
              <div className="text-xs font-bold text-muted">إنجاز المشروع</div>
            </div>
          </Ring>
          <div>
            <div className="flex items-center gap-1 text-xs font-bold text-muted"><MapPin size={14} /> الخطوة الحالية</div>
            {current ? (
              <Link to={`/journey/${current.id}`} className="mt-1 flex items-center gap-2">
                <span className="grid size-10 place-items-center rounded-xl text-white" style={{ background: current.color }}><current.icon size={20} /></span>
                <span><span className="block font-display text-xl leading-tight">{current.num}. {current.ar}</span><span className="en">{current.en}</span></span>
              </Link>
            ) : <div className="mt-1 font-display text-xl text-ok">🎉 كل الخطوات مكتملة</div>}
          </div>
        </div>
        <div className="grid grid-cols-3 gap-3">
          {kpis.map(k => (
            <div key={k.label} className="card flex flex-col justify-center gap-2 p-4">
              <div className={`grid size-10 place-items-center rounded-xl ${k.c}`}>{k.icon}</div>
              <div className="font-display text-3xl leading-none">{k.value}</div>
              <div className="text-xs font-bold text-muted">{k.label}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="grid items-start gap-5 lg:grid-cols-[1fr_1fr]">
        <section className="card p-5">
          <h2 className="mb-4 font-display text-lg">📊 التقدم حسب الخطوة</h2>
          <div className="grid gap-3">
            {STEPS.map(s => (
              <Link key={s.id} to={`/journey/${s.id}`} className="grid grid-cols-[110px_1fr_40px] items-center gap-3 rounded-xl p-1 hover:bg-[#f6f7fc]">
                <span className="flex items-center gap-2 text-sm font-bold"><s.icon size={16} style={{ color: s.color }} />{s.ar}</span>
                <Bar value={stats.stepPercent[s.id]} color={s.color} />
                <span className="text-left text-xs font-bold text-muted">{stats.stepPercent[s.id]}%</span>
              </Link>
            ))}
          </div>

          <h2 className="mb-3 mt-6 font-display text-lg">📁 الأدلة</h2>
          <div className="grid gap-2">
            {evidence.map(e => (
              <div key={e.label} className={`flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-bold ${e.ok ? 'bg-ok-soft text-ok' : 'bg-[#f6f7fc] text-muted'}`}>
                {e.ok ? <CheckCircle2 size={17} /> : <CircleDashed size={17} />}{e.label}
              </div>
            ))}
          </div>
        </section>

        <section className="card p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-lg">☑️ كل المهام</h2>
            {confirm ? (
              <div className="flex gap-2">
                <button onClick={() => { resetAll(); setConfirm(false) }} className="btn !py-1.5 bg-danger text-white">تأكيد المسح</button>
                <button onClick={() => setConfirm(false)} className="btn-ghost !py-1.5">إلغاء</button>
              </div>
            ) : <button onClick={() => setConfirm(true)} className="btn-ghost !py-1.5"><RotateCcw size={15} /> تصفير</button>}
          </div>
          <div className="grid gap-4">
            {STEPS.map(s => (
              <div key={s.id}>
                <div className="mb-2 flex items-center gap-2 text-sm font-bold" style={{ color: s.color }}><s.icon size={16} /> {s.num}. {s.ar}</div>
                <div className="grid gap-1.5">
                  {TASKS.filter(t => t.step === s.id).map(t => <TaskCheck key={t.id} id={t.id} text={t.text} compact />)}
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  )
}
