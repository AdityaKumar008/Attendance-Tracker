import { useState } from 'react'
import { db } from '../db/db'

interface AddCourseModalProps {
    onClose: () => void
}

function AddCourseModal({ onClose }: AddCourseModalProps) {
    const [courseName, setCourseName] = useState('')
    const [courseCode, setCourseCode] = useState('')

    const handleCreate = async () => {
        if (!courseName.trim()) return

        await db.courses.add({
            name: courseName.trim(),
            code: courseCode.trim() || undefined,
            semesterId: 1,
            attendanceCriteria: 75,
        })

        onClose()
    }

    return (
        <div className="dialog-overlay fixed inset-0 bg-black/60 flex items-center justify-center z-[70] px-4 pt-20 pb-6">
            <div className="dialog-card bg-bg-card border border-border w-full max-w-md rounded-3xl p-4 max-h-full overflow-y-auto">
                <div className="flex items-center justify-between mb-2">
                    <button onClick={onClose} className="text-text-secondary text-lg leading-none">
                        ✕
                    </button>
                    <h2 className="text-text-primary font-semibold text-sm">Add Course</h2>
                    <div className="w-4" />
                </div>

                <div className="flex flex-col items-center mb-3">
                    <div className="w-9 h-9 rounded-full bg-violet-500/20 flex items-center justify-center mb-1.5">
                        <span className="text-base">🎓</span>
                    </div>
                    <p className="text-text-primary font-semibold text-base">Create a New Course</p>
                    <p className="text-text-secondary text-[11px] text-center">
                        Enter course details to create a new course card
                    </p>
                </div>

                <div className="mb-3">
                    <label className="text-text-primary text-xs font-medium">
                        Course Name <span className="text-red-500">*</span>
                    </label>
                    <input
                        type="text"
                        value={courseName}
                        onChange={(e) => setCourseName(e.target.value.slice(0, 50))}
                        placeholder="e.g. Mathematics"
                        className="w-full mt-1 bg-bg-elevated border border-border rounded-lg px-3 py-2 text-text-primary text-sm outline-none focus:border-accent-blue"
                    />
                    <p className="text-text-muted text-[10px] text-right mt-0.5">{courseName.length}/50</p>
                </div>

                <div className="mb-3">
                    <label className="text-text-primary text-xs font-medium">
                        Course Code <span className="text-text-muted font-normal">(Optional)</span>
                    </label>
                    <input
                        type="text"
                        value={courseCode}
                        onChange={(e) => setCourseCode(e.target.value.slice(0, 20))}
                        placeholder="e.g. MATH101"
                        className="w-full mt-1 bg-bg-elevated border border-border rounded-lg px-3 py-2 text-text-primary text-sm outline-none focus:border-accent-blue"
                    />
                    <p className="text-text-muted text-[10px] text-right mt-0.5">{courseCode.length}/20</p>
                </div>

                <div className="mb-3">
                    <label className="text-text-primary text-xs font-medium">Attendance Requirement</label>
                    <div className="mt-1 bg-bg-elevated border border-border rounded-lg px-3 py-2 text-text-primary text-sm">
                        75%
                    </div>
                </div>

                <div className="bg-bg-elevated rounded-lg p-2 mb-5 flex gap-2">
                    <span className="text-accent-blue text-xs">ℹ️</span>
                    <p className="text-text-secondary text-[11px]">
                        Attendance is calculated against a 75% requirement.
                    </p>
                </div>

                <button
                    onClick={handleCreate}
                    className="w-full bg-gradient-to-r from-blue-600 to-violet-600 text-white font-semibold py-2.5 rounded-lg text-sm mb-1"
                >
                    Create Course
                </button>
                <button onClick={onClose} className="w-full text-accent-blue text-xs py-1.5">
                    Cancel
                </button>
            </div>
        </div>
    )
}

export default AddCourseModal