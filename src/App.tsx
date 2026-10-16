import { Routes, Route } from 'react-router-dom'
import Dashboard from './pages/Dashboard'
import CourseDetail from './pages/CourseDetail'
import Profile from './pages/Profile'
import Schedule from './pages/Schedule'
import Notes from './pages/Notes'

function App() {
  return (
    <Routes>
      <Route path="/" element={<Dashboard />} />
      <Route path="/course/:courseId" element={<CourseDetail />} />
      <Route path="/profile" element={<Profile />} />
      <Route path="/schedule/:kind" element={<Schedule />} />
      <Route path="/notes" element={<Notes />} />
    </Routes>
  )
}

export default App