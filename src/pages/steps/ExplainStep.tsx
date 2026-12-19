import { Check, Copy, Download, Lightbulb } from 'lucide-react'
import { useState } from 'react'
import { SectionTitle } from '../../components/ui'
import { download } from '../../lab/engine'
import { useStore, type Report } from '../../store/AppStore'

const QS: { key: keyof Report; en: string; ar: string; emoji: string; hint: string; color: string }[] = [
  { key: 'what', en: 'What happened?', ar: 'ماذا حدث؟', emoji: '🔍', color: '#4fb6f5', hint: 'كتبنا 95 على القائد، والقراءة من التابع 2 بعد ثانية رجّعت 87.' },
  { key: 'why', en: 'Why did it happen?', ar: 'لماذا حدث؟', emoji: '🤔', color: '#ffb03a', hint: 'النسخ غير متزامن، والتابع 2 عليه تأخير 3 ثوانٍ فما وصله التحديث.' },
  { key: 'fix', en: 'What was the solution?', ar: 'ما الحل؟', emoji: '🛡️', color: '#34c995', hint: 'Read-Your-Writes: نحفظ إصدار آخر كتابة، وإذا التابع أقدم نقرأ من القائد.' },
  { key: 'concepts', en: 'Which course concepts were used?', ar: 'أي مفاهيم من المقرر؟', emoji: '📚', color: '#7a52a8', hint: 'اختر من المصطلحات تحت 👇' },
]

const TERMS = ['Leader-Follower Replication', 'Asynchronous Replication', 'Replication Lag', 'Stale Read', 'Eventual Consistency', 'Read-Your-Writes', 'Crash Recovery', 'Versioning']
const ONE_PAGE = 450

export default function ExplainStep() {
  const { report, setReport } = useStore()
  const [hint, setHint] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)

  const words = Object.values(report).join(' ').trim().split(/\s+/).filter(Boolean).length
  const pct = Math.min(100, Math.round((words / ONE_PAGE) * 100))
  const over = words > ONE_PAGE

  const md = `# Replicated Grades Store — Report\n\n` + QS.map(q => `## ${q.en} · ${q.ar}\n${report[q.key] || '-'}\n`).join('\n')

  const addTerm = (t: string) => {
    const cur = report.concepts
    if (cur.includes(t)) return
    setReport({ concepts: cur ? `${cur}، ${t}` : t })
  }
  const copy = async () => {
    try { await navigator.clipboard.writeText(md) } catch { /* ignore */ }
    setCopied(true); setTimeout(() => setCopied(false), 1500)
  }

  return (
    <section className="card p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <SectionTitle>📝 تقرير صفحة واحدة <span className="en">One-page report</span></SectionTitle>
        <div className="min-w-[180px]">
          <div className="mb-1 flex justify-between text-xs font-bold"><span className={over ? 'text-danger' : 'text-muted'}>{words} كلمة</span><span className="text-muted">≈ صفحة = {ONE_PAGE}</span></div>
          <div className="h-2 overflow-hidden rounded-full bg-[#eceef6]"><div className={`h-full rounded-full transition-all ${over ? 'bg-danger' : 'bg-follower'}`} style={{ width: `${pct}%` }} /></div>
        </div>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        {QS.map((q, i) => (
          <div key={q.key} className="rounded-2xl border-2 p-3" style={{ borderColor: `${q.color}55`, background: `${q.color}0d` }}>
            <div className="mb-2 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="grid size-8 place-items-center rounded-xl text-lg text-white" style={{ background: q.color }}>{q.emoji}</span>
                <div className="leading-tight">
                  <div className="font-bold">{i + 1}. {q.ar}</div>
                  <div className="en">{q.en}</div>
                </div>
              </div>
              <button onClick={() => setHint(hint === q.key ? null : q.key)} className="flex items-center gap-1 rounded-lg bg-white px-2 py-1 text-xs font-bold text-muted hover:text-ink"><Lightbulb size={13} /> مثال</button>
            </div>
            {hint === q.key && <div className="mb-2 rounded-xl bg-white p-2 text-xs font-semibold text-muted">{q.hint}</div>}
            <textarea
              value={report[q.key]}
              onChange={e => setReport({ [q.key]: e.target.value })}
              rows={3}
              className="input resize-y text-sm"
              placeholder="اكتب جملتين أو ثلاث..."
            />
            {q.key === 'concepts' && (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {TERMS.map(t => {
                  const used = report.concepts.includes(t)
                  return <button key={t} onClick={() => addTerm(t)} className={`ltr chip border-2 ${used ? 'border-r4 bg-r4 text-white' : 'border-r4/30 bg-white text-r4'}`}>{used ? '✓ ' : '+ '}{t}</button>
                })}
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <button onClick={copy} className="btn-primary">{copied ? <><Check size={16} /> تم النسخ</> : <><Copy size={16} /> انسخ التقرير</>}</button>
        <button onClick={() => download('report.md', md, 'text/markdown;charset=utf-8')} className="btn-ghost"><Download size={16} /> تنزيل .md</button>
        <span className="self-center text-xs font-semibold text-muted">يُحفظ تلقائياً في المتصفح</span>
      </div>
    </section>
  )
}
