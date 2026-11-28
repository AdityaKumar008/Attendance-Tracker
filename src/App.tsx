import { useEffect, useLayoutEffect, useRef } from 'react'
import { Navigate, Route, Routes, useLocation, useNavigationType, useParams } from 'react-router-dom'
import Dashboard from './pages/Dashboard'
import CourseDetail from './pages/CourseDetail'
import Settings from './pages/Settings'
import Schedule from './pages/Schedule'
import Notes from './pages/Notes'
import BottomNav from './components/BottomNav'

/** Old v2 links (/schedule/timetable, /schedule/examSchedule) still work. */
function LegacySchedule() {
  const { kind } = useParams()
  return <Navigate to={kind === 'examSchedule' ? '/schedule?tab=exams' : '/schedule'} replace />
}

const scrollPositions = new Map<string, number>()

/**
 * New pages start at the top; going Back returns to where you were
 * (content loads from the database a moment later, so retry briefly).
 */
function ScrollManager() {
  const location = useLocation()
  const navType = useNavigationType()
  const key = location.key

  // The page currently on screen; updated synchronously when the route changes
  // so late scroll events are never recorded against the previous page.
  const shownKey = useRef(key)

  useEffect(() => {
    if ('scrollRestoration' in window.history) window.history.scrollRestoration = 'manual'
    const save = () => scrollPositions.set(shownKey.current, window.scrollY)
    window.addEventListener('scroll', save, { passive: true })
    return () => window.removeEventListener('scroll', save)
  }, [])

  useLayoutEffect(() => {
    shownKey.current = key
    const target = navType === 'POP' ? scrollPositions.get(key) : undefined
    if (!target) {
      window.scrollTo(0, 0)
      return
    }
    let frame = 0
    let tries = 0
    const restore = () => {
      window.scrollTo(0, target)
      if (Math.abs(window.scrollY - target) > 2 && tries++ < 40) frame = requestAnimationFrame(restore)
    }
    restore()
    return () => cancelAnimationFrame(frame)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])

  return null
}

function App() {
  const { pathname } = useLocation()
  const showNav = !pathname.startsWith('/course/')

  return (
    <>
      <ScrollManager />
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/course/:courseId" element={<CourseDetail />} />
        <Route path="/schedule" element={<Schedule />} />
        <Route path="/schedule/:kind" element={<LegacySchedule />} />
        <Route path="/notes" element={<Notes />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      {showNav && <BottomNav />}
    </>
  )
}

export default App
