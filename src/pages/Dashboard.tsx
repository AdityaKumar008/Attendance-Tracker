import { useState } from 'react'
import DashboardHeader from '../components/DashboardHeader'
import { useNavigate } from 'react-router-dom'
import CourseCard from '../components/CourseCard'
import AddCourseModal from '../components/AddCourseModal'
import { useCourses } from '../hooks/useCourses'
import { db } from '../db/db'
import HamburgerDrawer from '../components/HamburgerDrawer'
import ConfirmDialog from '../components/ConfirmDialog'
import { useProfile } from '../hooks/useProfile'

const colorThemes = ['blue', 'green', 'purple', 'red', 'orange'] as const

function Dashboard() {
    const courses = useCourses()
    const navigate = useNavigate()
    const [showAddCourse, setShowAddCourse] = useState(false)
    const [deleteCourseId, setDeleteCourseId] = useState<number | null>(null)
    const [showDrawer, setShowDrawer] = useState(false)
    const profile = useProfile()

    const handleMenuClick = () => {
        setShowDrawer((prev) => !prev)
    }

    const handleDeleteCourse = async () => {
        if (deleteCourseId === null) return

        await db.attendanceRecords.where('courseId').equals(deleteCourseId).delete()
        await db.courses.delete(deleteCourseId)

        setDeleteCourseId(null)
    }

    return (
        <div className="min-h-screen bg-bg-primary text-text-primary flex flex-col relative">
            <DashboardHeader
                name={profile?.name || 'Add your name'}
                branch={profile?.branch || 'Add your branch'}
                semester={profile?.semester || 'Semester'}
                onMenuClick={handleMenuClick}
                onHeaderBackgroundClick={() => setShowDrawer(false)}
                hideBorder={showDrawer}
            />

            <div className="flex-1 px-4 py-4 flex flex-col">
                {!courses || courses.length === 0 ? (
                    <div className="flex-1 flex items-center justify-center h-full">
                        <p className="text-text-secondary">No courses added</p>
                    </div>
                ) : (
                    courses.map((course, index) => (
                        <CourseCard
                            key={course.id}
                            name={course.name}
                            code={course.code ?? ''}
                            attendancePercent={course.stats.attendancePercent}
                            totalClasses={course.stats.totalClasses}
                            classesCanLeave={course.stats.classesCanLeave}
                            colorTheme={colorThemes[index % colorThemes.length]}
                            onClick={() => navigate(`/course/${course.id}`)}
                            onDeleteClick={() => setDeleteCourseId(course.id!)}
                        />
                    ))
                )}
            </div>

            <button
                onClick={() => setShowAddCourse(true)}
                className="fixed bottom-6 right-6 w-14 h-14 rounded-full bg-gradient-to-br from-blue-600 to-violet-600 text-white text-2xl flex items-center justify-center shadow-lg"
            >
                +
            </button>

            {showAddCourse && <AddCourseModal onClose={() => setShowAddCourse(false)} />}

            {deleteCourseId !== null && (
                <ConfirmDialog
                    title="Delete Course"
                    message="This will permanently delete this course and all its attendance records. This cannot be undone."
                    onConfirm={handleDeleteCourse}
                    onCancel={() => setDeleteCourseId(null)}
                />
            )}

            <HamburgerDrawer
                isOpen={showDrawer}
                onClose={() => setShowDrawer(false)}
                name={profile?.name || 'Add your name'}
                branch={profile?.branch || 'Add your branch'}
                semester={profile?.semester || 'Semester'}
                photoDataUrl={profile?.photoDataUrl}
            />
        </div>
    )
}

export default Dashboard