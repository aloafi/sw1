import { AnimatePresence, motion } from 'framer-motion'
import { Power, Timer, Unplug, Bug, Zap, Wrench, FlaskConical, Star } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Db, type Mood } from '../../components/Db'
import { SectionTitle } from '../../components/ui'

type FailId = 'crash' | 'lag' | 'cut' | 'bad'

interface Scene { L: [Mood, string]; F1: [Mood, string]; F2: [Mood, string]; cut1?: boolean; cut2?: boolean; slow2?: boolean }

const FAILURES: Record<FailId, {
  en: string; ar: string; icon: typeof Power; color: string; required?: boolean
  see: string; evidence: string; fixLabel: string; fixNote: string; lab?: boolean
  normal: Scene; broken: Scene; fixed: Scene
}> = {
  lag: {
    en: 'Replication Lag', ar: 'تأخير النسخ', icon: Timer, color: '#ffb03a', required: true, lab: true,
    see: 'القائد والتابع 1 = 95 لكن التابع 2 = 87', evidence: 'سطر READ فيه STALE في السجل', fixLabel: 'Read-Your-Writes', fixNote: 'إذا التابع متأخر عن كتابتك ← اقرأ من القائد',
    normal: { L: ['happy', '87'], F1: ['happy', '87'], F2: ['happy', '87'] },
    broken: { L: ['happy', '95'], F1: ['happy', '95'], F2: ['worried', '87'], slow2: true },
    fixed: { L: ['happy', '95'], F1: ['happy', '95'], F2: ['sleep', '87 → 👀 95'], slow2: true },
  },
  crash: {
    en: 'Crash', ar: 'توقف القائد', icon: Power, color: '#f2545b', lab: true,
    see: 'الكتابة تفشل ❌ والقراءة من التابعين تستمر', evidence: 'رسالة فشل الكتابة + وقت التوقف والعودة', fixLabel: 'Crash Recovery', fixNote: 'أعد تشغيل القائد والتابعون يلحقون',
    normal: { L: ['happy', '95'], F1: ['happy', '95'], F2: ['happy', '95'] },
    broken: { L: ['down', '✖'], F1: ['happy', '95'], F2: ['happy', '95'] },
    fixed: { L: ['happy', '97'], F1: ['happy', '97'], F2: ['happy', '97'] },
  },
  cut: {
    en: 'Network Cut', ar: 'انقطاع الشبكة', icon: Unplug, color: '#7a52a8',
    see: 'التابع 2 معزول ولا يستلم أي تحديث', evidence: 'الفرق بين قيم التابع 2 والقائد مع الوقت', fixLabel: 'Reconnect & catch up', fixNote: 'أعد الاتصال ← يطبق كل التحديثات الفائتة بالترتيب',
    normal: { L: ['happy', '95'], F1: ['happy', '95'], F2: ['happy', '95'] },
    broken: { L: ['happy', '99'], F1: ['happy', '99'], F2: ['cut', '95'], cut2: true },
    fixed: { L: ['happy', '99'], F1: ['happy', '99'], F2: ['happy', '99'] },
  },
  bad: {
    en: 'Bad Release', ar: 'إصدار معطوب', icon: Bug, color: '#3f6aa6',
    see: 'نسخة جديدة من كود التابع 1 تكتب قيمة خاطئة', evidence: 'رقم الإصدار + القيمة الخاطئة قبل/بعد', fixLabel: 'Rollback', fixNote: 'ارجع للإصدار السابق وأعد النسخ من القائد',
    normal: { L: ['happy', '95'], F1: ['happy', '95'], F2: ['happy', '95'] },
    broken: { L: ['happy', '95'], F1: ['bug', '950'], F2: ['happy', '95'] },
    fixed: { L: ['happy', '95'], F1: ['happy', '95'], F2: ['happy', '95'] },
  },
}

const ORDER: FailId[] = ['lag', 'crash', 'cut', 'bad']

function MiniScene({ scene, color }: { scene: Scene; color: string }) {
  const node = (k: 'L' | 'F1' | 'F2') => {
    const [mood, val] = scene[k]
    const bad = mood !== 'happy'
    return (
      <div className="flex flex-col items-center">
        <div className="relative">
          <Db kind={k === 'L' ? 'leader' : 'follower'} mood={mood} size={k === 'L' ? 74 : 62} />
          <motion.span key={val} initial={{ scale: 0.5 }} animate={{ scale: 1 }} className={`absolute -left-4 -top-1 whitespace-nowrap rounded-lg border-2 border-ink px-1.5 font-display text-sm ${bad ? 'bg-warn' : 'bg-white'}`}>{val}</motion.span>
        </div>
        <span className="ltr text-xs font-bold text-muted">{k === 'L' ? 'Leader' : `Follower ${k[1]}`}</span>
      </div>
    )
  }
  const line = (cut?: boolean, slow?: boolean) => (
    <div className="relative h-12 w-0.5">
      <div className="absolute inset-0 rounded" style={{ background: cut ? 'transparent' : slow ? color : '#c3c8da', borderLeft: cut ? '3px dashed #f2545b' : undefined }} />
      {cut && <span className="absolute -left-2.5 top-3 text-base">✂️</span>}
      {slow && <span className="absolute -left-2.5 top-3 text-base">🐢</span>}
    </div>
  )
  return (
    <div className="flex flex-col items-center">
      {node('L')}
      <div className="flex w-full max-w-[280px] justify-around">{line(scene.cut1)}{line(scene.cut2, scene.slow2)}</div>
      <div className="flex w-full max-w-[300px] justify-around">{node('F1')}{node('F2')}</div>
    </div>
  )
}

export default function BreakStep() {
  const [sel, setSel] = useState<FailId>('lag')
  const [phase, setPhase] = useState<'normal' | 'broken' | 'fixed'>('normal')
  const f = FAILURES[sel]
  const choose = (id: FailId) => { setSel(id); setPhase('normal') }

  return (
    <>
      <section className="card p-5">
        <SectionTitle>💥 اختر نوع العطل <span className="en">Choose a failure</span></SectionTitle>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {ORDER.map(id => {
            const x = FAILURES[id]
            const Icon = x.icon
            const on = sel === id
            return (
              <motion.button key={id} whileTap={{ scale: 0.96 }} onClick={() => choose(id)}
                className={`relative flex flex-col items-center gap-2 rounded-2xl border-2 p-3 text-center transition ${on ? 'shadow-lg' : 'border-[#eceef6] hover:-translate-y-0.5'}`}
                style={on ? { borderColor: x.color, background: `${x.color}14` } : undefined}
              >
                {x.required && <span className="absolute -top-2.5 chip bg-ink text-white"><Star size={11} /> مطلوب</span>}
                <div className="grid size-12 place-items-center rounded-2xl text-white" style={{ background: x.color }}><Icon size={22} /></div>
                <div className="text-sm font-bold leading-tight">{x.ar}</div>
                <div className="en -mt-1">{x.en}</div>
              </motion.button>
            )
          })}
        </div>
      </section>

      <section className="card p-5">
        <div className="mb-4 flex flex-wrap items-center gap-2">
          {(['normal', 'broken', 'fixed'] as const).map((p, i) => (
            <span key={p} className={`chip px-3 py-1 text-sm ${phase === p ? 'bg-ink text-white' : 'bg-[#f1f2f8] text-muted'}`}>{i + 1}. {p === 'normal' ? 'طبيعي' : p === 'broken' ? 'العطل' : 'الإصلاح'}</span>
          ))}
        </div>

        <div className="grid items-center gap-5 md:grid-cols-[1fr_1fr]">
          <div className="rounded-3xl bg-[#f6f7fc] p-4">
            <AnimatePresence mode="wait">
              <motion.div key={sel + phase} initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}>
                <MiniScene scene={f[phase]} color={f.color} />
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="grid gap-3">
            <div className="rounded-2xl border-2 border-[#eceef6] p-3">
              <div className="text-xs font-bold text-muted">👀 ماذا تلاحظ؟</div>
              <div className="font-bold">{f.see}</div>
            </div>
            <div className="rounded-2xl border-2 border-[#eceef6] p-3">
              <div className="text-xs font-bold text-muted">📸 الدليل</div>
              <div className="font-bold">{f.evidence}</div>
            </div>
            <div className="rounded-2xl border-2 border-dashed p-3" style={{ borderColor: f.color }}>
              <div className="text-xs font-bold text-muted">🔧 الإصلاح · <span className="ltr">{f.fixLabel}</span></div>
              <div className="font-bold">{f.fixNote}</div>
            </div>
            <div className="flex flex-wrap gap-2">
              {phase === 'normal' && <button onClick={() => setPhase('broken')} className="btn text-white" style={{ background: f.color }}><Zap size={17} /> أدخل العطل</button>}
              {phase === 'broken' && <button onClick={() => setPhase('fixed')} className="btn-primary"><Wrench size={17} /> طبّق الإصلاح</button>}
              {phase === 'fixed' && <button onClick={() => setPhase('normal')} className="btn-soft">↺ أعد التجربة</button>}
              {f.lab && <Link to="/lab" className="btn-ghost"><FlaskConical size={17} /> جرّبه في المختبر</Link>}
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
