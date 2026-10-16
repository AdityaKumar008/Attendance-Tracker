import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import PageHeader from '../components/PageHeader'
import CourseCard from '../components/CourseCard'
import AddCourseModal from '../components/AddCourseModal'
import ConfirmDialog from '../components/ConfirmDialog'
import { useCourses } from '../hooks/useCourses'
import { db } from '../db/db'

function Dashboard() {
    const courses = useCourses()
    const navigate = useNavigate()
    const [showAddCourse, setShowAddCourse] = useState(false)
    const [deleteCourseId, setDeleteCourseId] = useState<number | null>(null)
    const [showSearch, setShowSearch] = useState(false)
    const [searchQuery, setSearchQuery] = useState('')

    const closeSearch = () => {
        setShowSearch(false)
        setSearchQuery('')
    }

    const handleSearchClick = () => {
        if (showSearch) {
            closeSearch()
        } else {
            setShowSearch(true)
        }
    }

    const handleDeleteCourse = async () => {
        if (deleteCourseId === null) return

        await db.attendanceRecords.where('courseId').equals(deleteCourseId).delete()
        await db.courses.delete(deleteCourseId)

        setDeleteCourseId(null)
    }

    const query = searchQuery.trim().toLowerCase()
    const visibleCourses = (courses ?? [])
        .map((course, index) => ({ course, index }))
        .filter(
            ({ course }) =>
                !query ||
                course.name.toLowerCase().includes(query) ||
                (course.code ?? '').toLowerCase().includes(query)
        )

    const searchButton = (
        <button
            onClick={(e) => {
                e.stopPropagation()
                handleSearchClick()
            }}
            className="w-10 h-10 shrink-0 rounded-xl bg-bg-card border border-border flex items-center justify-center text-text-primary shadow-sm"
        >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <circle cx="11" cy="11" r="7" />
                <line x1="21" y1="21" x2="16.5" y2="16.5" />
            </svg>
        </button>
    )

    return (
        <div className="min-h-screen bg-bg-primary text-text-primary flex flex-col relative">
            <PageHeader
                title="Dashboard"
                subtitle="Track and manage your attendance easily."
                right={searchButton}
            />

            <div className="flex-1 px-4 pt-2 pb-28 flex flex-col">
                {showSearch && (
                    <div className="relative mb-3">
                        <input
                            type="text"
                            autoFocus
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Search courses..."
                            className="w-full bg-bg-card border border-border rounded-xl pl-3 pr-10 py-2.5 text-text-primary text-sm outline-none focus:border-accent-blue"
                        />
                        <button
                            onClick={closeSearch}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-text-secondary text-lg leading-none"
                        >
                            ✕
                        </button>
                    </div>
                )}

                {!courses || courses.length === 0 ? (
                    <div className="flex-1 flex items-center justify-center h-full">
                        <p className="text-text-secondary">No courses added</p>
                    </div>
                ) : visibleCourses.length === 0 ? (
                    <div className="flex-1 flex items-center justify-center h-full">
                        <p className="text-text-secondary">No courses found</p>
                    </div>
                ) : (
                    visibleCourses.map(({ course, index }) => (
                        <CourseCard
                            key={course.id}
                            name={course.name}
                            code={course.code ?? ''}
                            attendancePercent={course.stats.attendancePercent}
                            totalClasses={course.stats.totalClasses}
                            classesCanLeave={course.stats.classesCanLeave}
                            colorIndex={index}
                            onClick={() => navigate(`/course/${course.id}`)}
                            onDeleteClick={() => setDeleteCourseId(course.id!)}
                        />
                    ))
                )}
            </div>

            <button
                onClick={() => setShowAddCourse(true)}
                aria-label="Add course"
                className="fixed bottom-6 right-5 w-14 h-14 rounded-full bg-blue-600 text-white flex items-center justify-center shadow-lg shadow-blue-600/30"
            >
                <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                    <line x1="12" y1="5" x2="12" y2="19" />
                    <line x1="5" y1="12" x2="19" y2="12" />
                </svg>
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
        </div>
    )
}

export default Dashboard