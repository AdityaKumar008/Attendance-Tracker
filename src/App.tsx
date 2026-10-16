import { Routes, Route } from 'react-router-dom'
import Dashboard from './pages/Dashboard'
import CourseDetail from './pages/CourseDetail'
import Settings from './pages/Settings'
import Schedule from './pages/Schedule'
import Notes from './pages/Notes'
import HamburgerDrawer from './components/HamburgerDrawer'
import { DrawerProvider } from './context/DrawerContext'

function App() {
  return (
    <DrawerProvider>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/course/:courseId" element={<CourseDetail />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="/schedule/:kind" element={<Schedule />} />
        <Route path="/notes" element={<Notes />} />
      </Routes>
      <HamburgerDrawer />
    </DrawerProvider>
  )
}

export default App