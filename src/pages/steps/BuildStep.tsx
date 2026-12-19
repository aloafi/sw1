import { AnimatePresence, motion } from 'framer-motion'
import { BookOpen, Container, Play, RotateCcw } from 'lucide-react'
import { useState } from 'react'
import { CodeBlock } from '../../components/CodeBlock'
import { Db } from '../../components/Db'
import { SectionTitle } from '../../components/ui'
import { DOCKER_COMPOSE, DOCKER_LAG, PY_RUN, PY_STORE, SAMPLE_JSON, SAMPLE_ROWS } from '../../data/code'

const TOOLS = {
  python: { icon: BookOpen, name: 'Python Notebook', need: ['Python 3.10+', 'Jupyter أو Google Colab', 'مكتبات أساسية فقط (threading)'] },
  docker: { icon: Container, name: 'Docker', need: ['Docker Desktop', 'docker compose', '3 حاويات: leader + 2 followers'] },
}

const FRAMES = [
  { t: 'الطالب/المعلم يرسل درجة', code: 'write("ST-101", 95)', active: 'client' },
  { t: 'القائد يحفظها فوراً ويعطيها رقم إصدار', code: 'leader: ST-101 = 95 (v1)', active: 'L' },
  { t: 'القائد يرسل التحديث للتابعين', code: 'replicate → follower1, follower2', active: 'send' },
  { t: 'التابعون يطبقون التحديث', code: 'follower1 = 95 · follower2 = 95', active: 'F' },
] as const

export default function BuildStep() {
  const [tool, setTool] = useState<'python' | 'docker'>('python')
  const [frame, setFrame] = useState(0)
  const T = TOOLS[tool]

  return (
    <>
      {/* tools */}
      <section className="card p-5">
        <SectionTitle>🧰 الأدوات <span className="en">Tools</span></SectionTitle>
        <div className="mb-4 grid grid-cols-2 gap-3">
          {(Object.keys(TOOLS) as (keyof typeof TOOLS)[]).map(k => {
            const Icon = TOOLS[k].icon
            const on = tool === k
            return (
              <button key={k} onClick={() => setTool(k)} className={`flex items-center gap-3 rounded-2xl border-2 p-3 text-right transition ${on ? 'border-leader bg-leader-soft' : 'border-[#eceef6] hover:border-leader/50'}`}>
                <div className={`grid size-11 place-items-center rounded-xl ${on ? 'bg-leader text-white' : 'bg-[#f1f2f8]'}`}><Icon size={22} /></div>
                <div>
                  <div className="ltr font-bold">{TOOLS[k].name}</div>
                  <div className="text-xs font-semibold text-muted">{k === 'python' ? 'الأسهل للبداية' : 'أقرب للواقع'}</div>
                </div>
              </button>
            )
          })}
        </div>
        <div className="mb-4 flex flex-wrap gap-2">
          {T.need.map(n => <span key={n} className="chip bg-[#f1f2f8] px-3 py-1 text-sm">✔ {n}</span>)}
        </div>
        <AnimatePresence mode="wait">
          <motion.div key={tool} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="grid gap-3">
            {tool === 'python' ? (
              <>
                <CodeBlock title="replicated_store.py — Leader & Followers" code={PY_STORE} />
                <CodeBlock title="run.py — lag → stale read → read-your-writes" code={PY_RUN} />
              </>
            ) : (
              <>
                <CodeBlock title="docker-compose.yml" code={DOCKER_COMPOSE} />
                <CodeBlock title="terminal" code={DOCKER_LAG} />
              </>
            )}
          </motion.div>
        </AnimatePresence>
      </section>

      {/* data shape */}
      <section className="card p-5">
        <SectionTitle>🧾 شكل البيانات <span className="en">Made-up data</span></SectionTitle>
        <div className="overflow-x-auto rounded-2xl border-2 border-[#eceef6]">
          <table className="w-full whitespace-nowrap text-center text-sm">
            <thead className="ltr bg-[#f6f7fc] text-xs text-muted">
              <tr><th className="p-2">student_id</th><th className="p-2">name</th><th className="p-2">course</th><th className="p-2">grade</th><th className="p-2">version</th></tr>
            </thead>
            <tbody className="font-bold">
              {SAMPLE_ROWS.map(r => (
                <tr key={r.id} className="border-t-2 border-[#eceef6]">
                  <td className="ltr p-2">{r.id}</td><td className="p-2">{r.name}</td><td className="ltr p-2">{r.course}</td>
                  <td className="p-2"><span className="chip bg-leader-soft text-[#1c86c6]">{r.grade}</span></td><td className="p-2 text-muted">v{r.v}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs font-bold text-muted">
          <span>كل سجل:</span><code className="ltr rounded-lg bg-[#1f2a44] px-2 py-1 text-[#e6e9f5]">{SAMPLE_JSON}</code>
        </div>
        <div className="mt-2 text-xs font-bold text-[#b06d00]">⚠️ أسماء ودرجات وهمية فقط — لا تستخدم بيانات طلاب حقيقية</div>
      </section>

      {/* visual example */}
      <section className="card p-5">
        <div className="mb-3 flex items-center justify-between">
          <SectionTitle>🎬 كيف يعمل النظام؟ <span className="en">Visual example</span></SectionTitle>
          <span className="chip bg-[#f1f2f8]">{frame + 1}/{FRAMES.length}</span>
        </div>
        <div className="grid items-center gap-4 rounded-2xl bg-[#f6f7fc] p-4 sm:grid-cols-[auto_1fr_auto]">
          <motion.div animate={{ scale: FRAMES[frame].active === 'client' ? 1.15 : 1 }} className={`grid size-16 place-items-center justify-self-center rounded-2xl text-3xl ${FRAMES[frame].active === 'client' ? 'bg-warn shadow-lg' : 'bg-white'}`}>🧑‍🏫</motion.div>
          <div className="flex items-center justify-center gap-3">
            <motion.div animate={{ scale: FRAMES[frame].active === 'L' ? 1.12 : 1 }} className={`rounded-2xl p-1 ${FRAMES[frame].active === 'L' ? 'bg-leader-soft ring-4 ring-leader/40' : ''}`}><Db kind="leader" size={70} /></motion.div>
            <div className="relative h-1 w-16 rounded bg-[#d4d7e6]">
              {FRAMES[frame].active === 'send' && (
                <motion.span className="absolute -top-2.5 size-6 rounded-full border-2 border-ink bg-warn" initial={{ right: 0 }} animate={{ right: '75%' }} transition={{ repeat: Infinity, duration: 1 }} />
              )}
            </div>
            <div className={`flex gap-1 rounded-2xl p-1 ${FRAMES[frame].active === 'F' ? 'bg-follower-soft ring-4 ring-follower/40' : ''}`}>
              <Db kind="follower" size={52} pulse={FRAMES[frame].active === 'F'} />
              <Db kind="follower" size={52} pulse={FRAMES[frame].active === 'F'} />
            </div>
          </div>
          <div className="hidden sm:block" />
        </div>
        <AnimatePresence mode="wait">
          <motion.div key={frame} initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} className="mt-3 flex flex-wrap items-center justify-between gap-2">
            <div className="font-bold">{frame + 1}. {FRAMES[frame].t}</div>
            <code className="ltr rounded-lg bg-[#1f2a44] px-2 py-1 text-xs text-[#e6e9f5]">{FRAMES[frame].code}</code>
          </motion.div>
        </AnimatePresence>
        <div className="mt-3 flex gap-2">
          {frame < FRAMES.length - 1
            ? <button onClick={() => setFrame(f => f + 1)} className="btn-primary"><Play size={16} /> الخطوة التالية</button>
            : <button onClick={() => setFrame(0)} className="btn-soft"><RotateCcw size={16} /> من البداية</button>}
        </div>
      </section>
    </>
  )
}
