import { ArrowLeft, Crown, Copy, Timer, Snowflake, ShieldCheck, FileSearch } from 'lucide-react'
import { Link } from 'react-router-dom'
import { SystemDiagram } from '../../components/SystemDiagram'
import { SectionTitle } from '../../components/ui'
import { PROJECT_CARD, ROLES } from '../../data/project'
import { useStore } from '../../store/AppStore'

const REQS = [
  { icon: Crown, t: 'قائد واحد', en: 'One leader', c: '#4fb6f5' },
  { icon: Copy, t: 'تابعان', en: 'Two followers', c: '#34c995' },
  { icon: Timer, t: 'أضف تأخيراً', en: 'Add lag', c: '#ffb03a' },
  { icon: Snowflake, t: 'أظهر قراءة قديمة', en: 'Show a stale read', c: '#f2545b' },
  { icon: ShieldCheck, t: 'أصلحها', en: 'Fix with read-your-writes', c: '#6d5dfc' },
  { icon: FileSearch, t: 'الدليل', en: 'Read/write trace with lag', c: '#7a52a8' },
]

export default function PlanStep() {
  const { members, roles } = useStore()
  const assigned = ROLES.filter(r => (roles[r.id] || []).length).length

  return (
    <>
      {/* requirements */}
      <section className="card p-5">
        <SectionTitle>📋 متطلبات المشروع <span className="en">Project Requirements</span></SectionTitle>
        <div className="mb-4 flex items-center gap-3 rounded-2xl bg-[#3f8f7a] p-3 text-white">
          <span className="grid size-11 shrink-0 place-items-center rounded-full bg-white font-display text-2xl text-[#3f8f7a]">{PROJECT_CARD.number}</span>
          <div>
            <div className="font-display text-lg leading-tight">{PROJECT_CARD.ar} <span className="ltr text-sm opacity-80">· {PROJECT_CARD.en}</span></div>
            <div className="ltr text-right text-xs font-semibold opacity-90">{PROJECT_CARD.brief}</div>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {REQS.map((r, i) => {
            const Icon = r.icon
            return (
              <div key={r.en} className="flex items-center gap-3 rounded-2xl border-2 border-[#eceef6] p-3">
                <div className="relative grid size-11 shrink-0 place-items-center rounded-xl text-white" style={{ background: r.c }}>
                  <Icon size={20} />
                  <span className="absolute -right-1.5 -top-1.5 grid size-5 place-items-center rounded-full bg-ink text-[10px] font-bold text-white">{i + 1}</span>
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-bold leading-tight">{r.t}</div>
                  <div className="en block truncate">{r.en}</div>
                </div>
              </div>
            )
          })}
        </div>
      </section>

      {/* roles */}
      <section className="card p-5">
        <div className="mb-3 flex items-center justify-between">
          <SectionTitle>👥 أدوار الفريق <span className="en">Team Roles</span></SectionTitle>
          <span className="chip bg-brand-soft text-brand">{assigned}/{ROLES.length} موزّعة · {members.length} أعضاء</span>
        </div>
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
          {ROLES.map(r => {
            const Icon = r.icon
            const has = (roles[r.id] || []).length > 0
            return (
              <div key={r.id} className={`flex flex-col items-center gap-1.5 rounded-2xl p-2 text-center ${has ? 'bg-ok-soft' : 'bg-[#f6f7fc]'}`}>
                <div className="grid size-10 place-items-center rounded-xl text-white" style={{ background: r.color }}><Icon size={19} /></div>
                <div className="text-xs font-bold leading-tight">{r.ar}</div>
              </div>
            )
          })}
        </div>
        <Link to="/team" className="btn-primary mt-4 w-full sm:w-auto">وزّع الأدوار الآن <ArrowLeft size={16} /></Link>
      </section>

      {/* architecture */}
      <section className="card p-5">
        <SectionTitle>🗄️ مخطط النظام <span className="en">System Architecture</span></SectionTitle>
        <div className="grid items-center gap-4 md:grid-cols-[1fr_220px]">
          <SystemDiagram interactive={false} />
          <div className="grid gap-2">
            <div className="text-sm font-bold text-muted">مخططك لازم يوضح:</div>
            {[
              ['✏️', 'الكتابة تروح للقائد فقط'],
              ['➡️', 'سهم نسخ لكل تابع'],
              ['👀', 'القراءة من أي نسخة'],
              ['⏱️', 'مكان التأخير (التابع 2)'],
            ].map(([e, t]) => (
              <div key={t} className="flex items-center gap-2 rounded-xl bg-[#f6f7fc] px-3 py-2 text-sm font-bold"><span className="text-lg">{e}</span>{t}</div>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
