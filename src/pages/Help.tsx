import { AnimatePresence, motion } from 'framer-motion'
import { ChevronDown, LifeBuoy } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { Db } from '../components/Db'
import { PageHeader } from '../components/ui'

const Arrow = ({ c = '#6b7393', label }: { c?: string; label?: string }) => (
  <div className="flex flex-col items-center px-0.5">
    {label && <span className="text-[10px] font-bold">{label}</span>}
    <svg width="26" height="12" viewBox="0 0 26 12"><path d="M24 6H3m0 0l5-4M3 6l5 4" stroke={c} strokeWidth="2.5" fill="none" strokeLinecap="round" /></svg>
  </div>
)
const Tag = ({ children, c }: { children: ReactNode; c: string }) => <span className={`rounded-md border-2 border-ink px-1 text-xs font-bold ${c}`}>{children}</span>

const TERMS: { en: string; ar: string; def: string; art: ReactNode }[] = [
  { en: 'Leader', ar: 'القائد', def: 'النسخة الوحيدة التي تستقبل الكتابة.', art: <><span className="text-xl">✏️</span><Arrow /><Db kind="leader" size={46} /></> },
  { en: 'Follower', ar: 'التابع', def: 'نسخة تنسخ من القائد وتخدم القراءات.', art: <><Db kind="leader" size={40} /><Arrow /><Db kind="follower" size={40} /><span className="text-xl">👀</span></> },
  { en: 'Replication', ar: 'التكرار', def: 'إرسال كل تحديث من القائد إلى التابعين.', art: <><Db kind="leader" size={40} /><Arrow label="95" /><div className="flex gap-0.5"><Db kind="follower" size={32} /><Db kind="follower" size={32} /></div></> },
  { en: 'Replication Lag', ar: 'تأخير النسخ', def: 'الوقت بين الكتابة على القائد ووصولها للتابع.', art: <><Db kind="leader" size={40} /><Arrow c="#ffb03a" label="🐢 3s" /><Db kind="follower" mood="sleep" size={40} /></> },
  { en: 'Stale Read', ar: 'قراءة قديمة', def: 'قراءة ترجع قيمة أقدم من آخر كتابة.', art: <><div className="flex flex-col items-center"><Tag c="bg-white">95</Tag><Db kind="leader" size={36} /></div><span className="text-lg">≠</span><div className="flex flex-col items-center"><Tag c="bg-warn">87</Tag><Db kind="follower" mood="worried" size={36} /></div></> },
  { en: 'Read-Your-Writes', ar: 'اقرأ ما كتبت', def: 'بعد ما تكتب، قراءاتك تعطيك كتابتك أو أحدث.', art: <><span className="text-xl">🧑‍🎓</span><Arrow c="#6d5dfc" label="🛡️" /><Db kind="leader" size={40} /><span className="text-xs font-bold">95 ✅</span></> },
  { en: 'Crash Recovery', ar: 'الاستعادة بعد التوقف', def: 'تشغيل القائد من جديد ولحاق التابعين بما فاتهم.', art: <><Db kind="leader" mood="down" size={38} /><Arrow c="#22b573" label="🔄" /><Db kind="leader" size={38} /></> },
]

const FAQ = [
  { q: 'هل البيانات حقيقية؟', a: 'لا. أسماء ودرجات وهمية فقط — هذا مشروع تعليمي.' },
  { q: 'Python Notebook أو Docker؟', a: 'أيهما. Notebook أسهل، Docker أقرب للواقع.' },
  { q: 'ما الدليل المطلوب بالضبط؟', a: 'سجل قراءة/كتابة مع التأخير + لقطات شاشة + جدول قبل/بعد.' },
  { q: 'كم مدة العرض؟', a: '5 دقائق عرض حي، ثم أسئلة.' },
  { q: 'هل لازم كل الأعضاء يتكلمون؟', a: 'نعم. ودرجة العرض والعمل الجماعي (3) فردية لكل طالب.' },
  { q: 'أي أعطال لازم نجرب؟', a: 'المطلوب: التأخير (Lag). الباقي (Crash, Cut, Bad Release) إضافة.' },
  { q: 'هل يضيع تقدمي إذا حدّثت الصفحة؟', a: 'لا. التقدم والأدوار والتقرير محفوظة في متصفحك.' },
  { q: 'لمن هذا المشروع؟', a: 'Classes 21–24 · المجموعات 301-G3، 302-G4، 303-G5.' },
]

export default function Help() {
  const [open, setOpen] = useState<number | null>(0)
  return (
    <div className="grid gap-5">
      <PageHeader icon={<LifeBuoy />} ar="المساعدة" en="Help & FAQ" />

      <section>
        <h2 className="mb-3 font-display text-lg">📖 المصطلحات</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {TERMS.map((t, i) => (
            <motion.div key={t.en} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }} className="card flex flex-col gap-3 p-4">
              <div className="flex h-20 items-center justify-center gap-1 rounded-2xl bg-[#f6f7fc]" dir="ltr">{t.art}</div>
              <div>
                <div className="font-display text-lg leading-tight">{t.ar} <span className="en">{t.en}</span></div>
                <div className="text-sm font-semibold text-ink/80">{t.def}</div>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      <section>
        <h2 className="mb-3 font-display text-lg">❓ أسئلة شائعة</h2>
        <div className="grid gap-2">
          {FAQ.map((f, i) => {
            const on = open === i
            return (
              <div key={f.q} className={`card overflow-hidden transition ${on ? 'ring-2 ring-brand/30' : ''}`}>
                <button onClick={() => setOpen(on ? null : i)} className="flex w-full items-center justify-between gap-3 p-4 text-right font-bold" aria-expanded={on}>
                  {f.q}
                  <motion.span animate={{ rotate: on ? 180 : 0 }}><ChevronDown size={20} className="text-muted" /></motion.span>
                </button>
                <AnimatePresence initial={false}>
                  {on && (
                    <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} className="overflow-hidden">
                      <div className="px-4 pb-4 text-sm font-semibold text-muted">{f.a}</div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )
          })}
        </div>
      </section>
    </div>
  )
}
