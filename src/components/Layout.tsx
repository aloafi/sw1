import { AnimatePresence, motion } from 'framer-motion'
import { Home, Map, FlaskConical, Users, LayoutDashboard, Award, LifeBuoy, Menu, X } from 'lucide-react'
import { useEffect, useState, type ReactNode } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { useStore } from '../store/AppStore'
import { Db } from './Db'

export const NAV = [
  { to: '/', ar: 'الرئيسية', en: 'Home', icon: Home },
  { to: '/journey/plan', match: '/journey', ar: 'رحلة المشروع', en: 'Project Journey', icon: Map },
  { to: '/lab', ar: 'مختبر التكرار', en: 'Replication Lab', icon: FlaskConical },
  { to: '/team', ar: 'الأدوار', en: 'Team Roles', icon: Users },
  { to: '/progress', ar: 'متابعة الإنجاز', en: 'Progress', icon: LayoutDashboard },
  { to: '/rubric', ar: 'توزيع الدرجات', en: 'Grading Rubric', icon: Award },
  { to: '/help', ar: 'المساعدة', en: 'Help & FAQ', icon: LifeBuoy },
]

function isActive(path: string, item: (typeof NAV)[number]) {
  if (item.to === '/') return path === '/'
  return path.startsWith(item.match ?? item.to)
}

function NavList({ onNavigate }: { onNavigate?: () => void }) {
  const { pathname } = useLocation()
  return (
    <nav className="grid gap-1">
      {NAV.map(item => {
        const active = isActive(pathname, item)
        const Icon = item.icon
        return (
          <NavLink
            key={item.to}
            to={item.to}
            onClick={onNavigate}
            className={`relative flex items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-bold transition ${active ? 'text-brand' : 'text-ink/75 hover:bg-[#f1f2f8]'}`}
          >
            {active && <motion.span layoutId="navpill" className="absolute inset-0 rounded-2xl bg-brand-soft" transition={{ type: 'spring', stiffness: 400, damping: 32 }} />}
            <Icon size={19} className="relative" />
            <span className="relative flex flex-col leading-tight">
              {item.ar}
              <span className="en">{item.en}</span>
            </span>
          </NavLink>
        )
      })}
    </nav>
  )
}

function Brand() {
  return (
    <NavLink to="/" className="flex items-center gap-2.5">
      <Db kind="leader" size={38} />
      <div className="leading-tight">
        <div className="font-display text-lg">مخزن الدرجات</div>
        <div className="en">Replicated Grades Store</div>
      </div>
    </NavLink>
  )
}

export function Layout({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()
  const { stats } = useStore()
  const current = NAV.find(n => isActive(pathname, n)) ?? NAV[0]

  useEffect(() => { window.scrollTo({ top: 0 }) }, [pathname])

  return (
    <div className="min-h-dvh lg:flex">
      {/* desktop sidebar */}
      <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col gap-6 border-l border-[#e6e8f2] bg-white/80 p-4 backdrop-blur lg:flex">
        <Brand />
        <NavList />
        <NavLink to="/progress" className="mt-auto rounded-2xl bg-gradient-to-br from-brand to-[#8f7bff] p-4 text-white">
          <div className="text-xs font-semibold opacity-80">إنجاز الفريق</div>
          <div className="font-display text-3xl">{stats.percent}%</div>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/25">
            <div className="h-full rounded-full bg-white transition-all" style={{ width: `${stats.percent}%` }} />
          </div>
        </NavLink>
      </aside>

      <div className="min-w-0 flex-1">
        {/* top bar */}
        <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-[#e6e8f2] bg-white/80 px-4 py-3 backdrop-blur sm:px-6">
          <button className="btn-ghost !p-2 lg:hidden" onClick={() => setOpen(true)} aria-label="القائمة"><Menu size={20} /></button>
          <div className="text-sm font-semibold text-muted">
            <span className="hidden sm:inline">مخزن الدرجات / </span>
            <span className="text-ink">{current.ar}</span>
          </div>
          <NavLink to="/progress" className="ms-auto flex items-center gap-2 rounded-full bg-brand-soft px-3 py-1.5 text-xs font-bold text-brand">
            <span className="size-2 rounded-full bg-brand" /> {stats.completed}/{stats.total} مهمة · {stats.percent}%
          </NavLink>
        </header>

        <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
          <AnimatePresence mode="wait">
            <motion.div key={pathname} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.22 }}>
              {children}
            </motion.div>
          </AnimatePresence>
        </main>
        <footer className="pb-8 text-center text-xs font-semibold text-muted">
          <span className="ltr">Classes 21–24 · Groups: 301-G3, 302-G4, 303-G5</span> · محاكاة تعليمية ببيانات تجريبية
        </footer>
      </div>

      {/* mobile drawer */}
      <AnimatePresence>
        {open && (
          <>
            <motion.div className="fixed inset-0 z-40 bg-ink/30 lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(false)} />
            <motion.aside
              className="fixed inset-y-0 right-0 z-50 flex w-72 flex-col gap-6 bg-white p-4 shadow-2xl lg:hidden"
              initial={{ x: 300 }} animate={{ x: 0 }} exit={{ x: 300 }} transition={{ type: 'spring', stiffness: 380, damping: 36 }}
            >
              <div className="flex items-center justify-between">
                <Brand />
                <button className="btn-ghost !p-2" onClick={() => setOpen(false)} aria-label="إغلاق"><X size={18} /></button>
              </div>
              <NavList onNavigate={() => setOpen(false)} />
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </div>
  )
}
