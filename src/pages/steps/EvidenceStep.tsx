import { FlaskConical, ScrollText, Image, Table2 } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Db } from '../../components/Db'
import { SectionTitle } from '../../components/ui'
import { SAMPLE_LOG } from '../../data/code'

const TABS = [
  { id: 'logs', ar: 'السجلات', en: 'Logs', icon: ScrollText },
  { id: 'shots', ar: 'لقطات الشاشة', en: 'Screenshots', icon: Image },
  { id: 'table', ar: 'جدول قبل/بعد', en: 'Before / After', icon: Table2 },
] as const

function Shot({ title, f2, ok, file }: { title: string; f2: string; ok: boolean; file: string }) {
  return (
    <figure className="overflow-hidden rounded-2xl border-2 border-[#e1e4f0] bg-white">
      <div className="flex items-center gap-1 border-b-2 border-[#eceef6] bg-[#f6f7fc] px-2 py-1.5">
        <span className="size-2 rounded-full bg-[#ff6b6b]" /><span className="size-2 rounded-full bg-[#ffd166]" /><span className="size-2 rounded-full bg-[#06d6a0]" />
        <span className="ltr ms-1 text-[11px] font-semibold text-muted">{file}</span>
      </div>
      <div className="flex items-end justify-center gap-3 p-3">
        {[['leader', '95'], ['follower', '95'], ['follower', f2]].map(([k, v], i) => (
          <div key={i} className="relative">
            <Db kind={k as 'leader' | 'follower'} mood={i === 2 && !ok ? 'worried' : 'happy'} size={i === 0 ? 54 : 44} />
            <span className={`absolute -left-2 -top-1 rounded-md border-2 border-ink px-1 text-xs font-bold ${i === 2 && !ok ? 'bg-warn' : 'bg-white'}`}>{v}</span>
          </div>
        ))}
      </div>
      <figcaption className={`p-2 text-center text-sm font-bold ${ok ? 'bg-ok-soft text-ok' : 'bg-danger-soft text-danger'}`}>{title}</figcaption>
    </figure>
  )
}

export default function EvidenceStep() {
  const [tab, setTab] = useState<(typeof TABS)[number]['id']>('logs')

  return (
    <>
      <section className="card p-5">
        <SectionTitle>📸 الأدلة المطلوبة <span className="en">Required evidence</span></SectionTitle>
        <div className="mb-4 grid grid-cols-3 gap-2">
          {TABS.map(t => {
            const Icon = t.icon
            const on = tab === t.id
            return (
              <button key={t.id} onClick={() => setTab(t.id)} className={`flex flex-col items-center gap-1 rounded-2xl border-2 p-3 transition ${on ? 'border-follower bg-follower-soft' : 'border-[#eceef6]'}`}>
                <Icon size={22} className={on ? 'text-follower' : 'text-muted'} />
                <span className="text-sm font-bold">{t.ar}</span>
                <span className="en">{t.en}</span>
              </button>
            )
          })}
        </div>

        {tab === 'logs' && (
          <div>
            <div className="overflow-x-auto rounded-2xl bg-[#1f2a44] p-4">
              {SAMPLE_LOG.map(l => (
                <div key={l.t} className="ltr whitespace-nowrap text-left font-mono text-xs leading-6"><span className="text-white/40">{l.t}  </span><span className={l.c}>{l.s}</span></div>
              ))}
            </div>
            <div className="mt-3 flex flex-wrap gap-2 text-xs font-bold">
              <span className="chip bg-warn-soft">✏️ كل كتابة</span><span className="chip bg-brand-soft">📋 وقت وصول النسخ</span><span className="chip bg-danger-soft">🥶 القراءة القديمة</span><span className="chip bg-ok-soft">🛡️ القراءة بعد الإصلاح</span>
            </div>
          </div>
        )}

        {tab === 'shots' && (
          <div>
            <div className="grid gap-3 sm:grid-cols-2">
              <Shot title="قبل: قراءة قديمة 87" f2="87" ok={false} file="01-before-stale.png" />
              <Shot title="بعد: Read-Your-Writes = 95" f2="95" ok file="02-after-ryw.png" />
            </div>
            <div className="mt-3 text-sm font-bold text-muted">💡 سمِّ اللقطات بالترتيب، وخلّ الوقت ظاهر فيها</div>
          </div>
        )}

        {tab === 'table' && (
          <div className="overflow-x-auto rounded-2xl border-2 border-[#eceef6]">
            <table className="w-full whitespace-nowrap text-center text-sm">
              <thead className="bg-[#f6f7fc] text-xs text-muted">
                <tr><th className="p-2">التجربة</th><th className="p-2">التأخير</th><th className="p-2">قراءات</th><th className="p-2">قديمة</th><th className="p-2">النتيجة</th></tr>
              </thead>
              <tbody className="font-bold">
                <tr className="border-t-2 border-[#eceef6]"><td className="p-2">قبل (بدون RYW)</td><td className="ltr">3s</td><td>10</td><td className="text-danger">6</td><td><span className="chip bg-danger-soft text-danger">60% قديمة</span></td></tr>
                <tr className="border-t-2 border-[#eceef6]"><td className="p-2">بعد (مع RYW)</td><td className="ltr">3s</td><td>10</td><td className="text-ok">0</td><td><span className="chip bg-ok-soft text-ok">0% قديمة</span></td></tr>
              </tbody>
            </table>
            <div className="p-2 text-center text-xs font-semibold text-muted">أرقام توضيحية — استبدلها بنتائجكم</div>
          </div>
        )}
      </section>

      <Link to="/lab" className="card flex items-center gap-4 p-4 transition hover:-translate-y-0.5 hover:shadow-lg">
        <div className="grid size-12 place-items-center rounded-2xl bg-brand text-white"><FlaskConical /></div>
        <div className="flex-1">
          <div className="font-bold">ولّد سجلاً حقيقياً من المختبر</div>
          <div className="text-sm font-semibold text-muted">جدول قبل/بعد يُحسب تلقائياً + تنزيل CSV</div>
        </div>
        <span className="text-2xl">←</span>
      </Link>
    </>
  )
}
