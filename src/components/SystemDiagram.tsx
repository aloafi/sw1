import { AnimatePresence, motion } from 'framer-motion'
import { useState } from 'react'
import { Db } from './Db'

type NodeKey = 'L' | 'F1' | 'F2'

const INFO: Record<NodeKey, { title: string; en: string; points: string[]; color: string }> = {
  L: { title: 'القائد', en: 'Leader Database', color: '#4fb6f5', points: ['يستقبل كل الكتابات ✏️', 'يرسل كل تحديث للتابعين 📤', 'عنده دائماً أحدث نسخة'] },
  F1: { title: 'التابع 1', en: 'Follower Database 1', color: '#34c995', points: ['ينسخ من القائد 📋', 'يخدم القراءات 👀', 'قد يتأخر قليلاً'] },
  F2: { title: 'التابع 2', en: 'Follower Database 2', color: '#34c995', points: ['ينسخ من القائد 📋', 'يخدم القراءات 👀', 'سنضيف عليه التأخير ⏱'] },
}

const POS: Record<NodeKey, { left: string; top: string }> = {
  L: { left: '50%', top: '4%' },
  F1: { left: '80%', top: '58%' },
  F2: { left: '20%', top: '58%' },
}

function Packet({ x2, delay }: { x2: number; delay: number }) {
  return (
    <motion.circle
      r="7" fill="#ffb03a" stroke="#1f2a44" strokeWidth="2.5"
      initial={{ cx: 200, cy: 112, opacity: 0 }}
      animate={{ cx: [200, x2], cy: [112, 196], opacity: [0, 1, 1, 0] }}
      transition={{ duration: 1.8, repeat: Infinity, delay, repeatDelay: 0.6, ease: 'easeInOut' }}
    />
  )
}

export function SystemDiagram({ interactive = true }: { interactive?: boolean }) {
  const [sel, setSel] = useState<NodeKey | null>(interactive ? 'L' : null)

  return (
    <div>
      <div className="relative mx-auto aspect-[4/3] w-full max-w-[460px]">
        <svg viewBox="0 0 400 300" className="absolute inset-0 size-full" aria-hidden>
          <defs>
            <marker id="arr" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
              <path d="M0 0L10 5L0 10z" fill="#6b7393" />
            </marker>
          </defs>
          <line x1="185" y1="112" x2="92" y2="190" stroke="#6b7393" strokeWidth="5" strokeLinecap="round" markerEnd="url(#arr)" />
          <line x1="215" y1="112" x2="308" y2="190" stroke="#6b7393" strokeWidth="5" strokeLinecap="round" markerEnd="url(#arr)" />
          <Packet x2={310} delay={0} />
          <Packet x2={90} delay={0.3} />
        </svg>

        {(Object.keys(POS) as NodeKey[]).map(k => (
          <motion.button
            key={k}
            type="button"
            disabled={!interactive}
            onClick={() => setSel(k)}
            whileHover={interactive ? { scale: 1.06 } : undefined}
            whileTap={interactive ? { scale: 0.95 } : undefined}
            className={`absolute -translate-x-1/2 rounded-3xl p-1.5 transition ${sel === k ? 'bg-warn-soft ring-4 ring-warn/60' : ''} ${interactive ? 'cursor-pointer' : 'cursor-default'}`}
            style={{ left: POS[k].left, top: POS[k].top }}
            aria-label={INFO[k].en}
          >
            <Db kind={k === 'L' ? 'leader' : 'follower'} size={k === 'L' ? 92 : 78} />
            <div className="ltr mt-0.5 text-center text-xs font-bold sm:text-sm">{k === 'L' ? 'Leader' : `Follower ${k[1]}`}</div>
          </motion.button>
        ))}
      </div>

      {interactive && (
        <div className="mt-2 min-h-[118px]">
          <AnimatePresence mode="wait">
            {sel && (
              <motion.div
                key={sel}
                initial={{ opacity: 0, y: 8, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -6 }}
                className="rounded-2xl border-2 p-3"
                style={{ borderColor: INFO[sel].color, background: `${INFO[sel].color}14` }}
              >
                <div className="mb-1.5 font-display text-lg">{INFO[sel].title} <span className="en">{INFO[sel].en}</span></div>
                <div className="flex flex-wrap gap-2">
                  {INFO[sel].points.map(p => <span key={p} className="chip bg-white px-3 py-1 text-sm text-ink shadow-sm">{p}</span>)}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
          <p className="mt-2 text-center text-xs font-semibold text-muted">👆 اضغط على أي قاعدة بيانات لترى وظيفتها</p>
        </div>
      )}
    </div>
  )
}
