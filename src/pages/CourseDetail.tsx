import { useState, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db/db'
import { calculateStats } from '../utils/attendanceCalc'
import type { AttendanceStatus } from '../types/attendance'
import ConfirmDialog from '../components/ConfirmDialog'

const statusOptions: AttendanceStatus[] = [
    'Present',
    'Absent',
    'Proxy',
    'Class Cancelled',
    'No Attendance',
]

const filterOptions: (AttendanceStatus | 'All')[] = [
    'All',
    'Present',
    'Absent',
    'Proxy',
    'Class Cancelled',
    'No Attendance',
]

const statusColors: Record<AttendanceStatus, string> = {
    Present: 'text-emerald-600 bg-emerald-500/20 border-emerald-500/40',
    Absent: 'text-rose-600 bg-rose-500/20 border-rose-500/40',
    Proxy: 'text-blue-600 bg-blue-500/20 border-blue-500/40',
    'Class Cancelled': 'text-amber-600 bg-amber-500/20 border-amber-500/40',
    'No Attendance': 'text-violet-600 bg-violet-500/20 border-violet-500/40',
}

function CourseDetail() {
    const { courseId } = useParams()
    const navigate = useNavigate()
    const id = Number(courseId)

    const course = useLiveQuery(() => db.courses.get(id), [id])
    const records = useLiveQuery(
        () => db.attendanceRecords.where('courseId').equals(id).reverse().sortBy('date'),
        [id]
    )

    const [date, setDate] = useState(new Date().toISOString().slice(0, 10))
    const [status, setStatus] = useState<AttendanceStatus | ''>('')
    const [note, setNote] = useState('')
    const [deleteTargetId, setDeleteTargetId] = useState<number | null>(null)
    const [showDeleteCourse, setShowDeleteCourse] = useState(false)
    const dateInputRef = useRef<HTMLInputElement>(null)
    const [filter, setFilter] = useState<AttendanceStatus | 'All'>('All')
    const [showFilter, setShowFilter] = useState(false)

    const stats = records ? calculateStats(records) : null

    const filteredRecords = records?.filter((r) => filter === 'All' || r.status === filter)

    const handleSave = async () => {
        if (!status) return

        await db.attendanceRecords.add({
            courseId: id,
            date,
            status,
            note: note.trim() || undefined,
        })

        setStatus('')
        setNote('')
    }

    const handleDeleteRecord = async () => {
        if (deleteTargetId === null) return
        await db.attendanceRecords.delete(deleteTargetId)
        setDeleteTargetId(null)
    }

    const handleDeleteCourse = async () => {
        await db.attendanceRecords.where('courseId').equals(id).delete()
        await db.courses.delete(id)
        navigate('/')
    }

    if (!course || !stats) {
        return (
            <div className="min-h-screen bg-bg-primary flex items-center justify-center">
                <p className="text-text-secondary">Loading...</p>
            </div>
        )
    }

    const circumference = 2 * Math.PI * 30
    const offset = circumference - (stats.attendancePercent / 100) * circumference

    const canLeaveBox =
        stats.totalClasses === 0
            ? 'border-border bg-bg-elevated'
            : stats.classesCanLeave >= 2
              ? 'border-emerald-500/30 bg-emerald-500/10'
              : stats.classesCanLeave === 1
                ? 'border-amber-500/30 bg-amber-500/10'
                : 'border-rose-500/30 bg-rose-500/10'

    const canLeaveLabel =
        stats.totalClasses === 0
            ? 'text-text-secondary'
            : stats.classesCanLeave >= 2
              ? 'text-emerald-600'
              : stats.classesCanLeave === 1
                ? 'text-amber-600'
                : 'text-rose-600'

    return (
        <div className="min-h-screen bg-bg-primary text-text-primary pb-8">
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-4 border-b border-border">
                <button onClick={() => navigate(-1)} className="text-text-primary">
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <polyline points="15 18 9 12 15 6" />
                    </svg>
                </button>
                <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-xl bg-violet-500/20 flex items-center justify-center text-lg">
                        📖
                    </div>
                    <div>
                        <p className="font-semibold text-base leading-tight">{course.name}</p>
                        <p className="text-text-secondary text-xs">{course.code}</p>
                    </div>
                </div>
                <button onClick={() => setShowDeleteCourse(true)} className="text-text-secondary text-lg">⋮</button>
            </div>

            {/* Stats block */}
            <div className="mx-4 mt-5 bg-bg-card border border-border rounded-2xl p-4 shadow-sm">
                <div className="flex items-center gap-4 mb-4">
                    <svg width="76" height="76" viewBox="0 0 76 76">
                        <circle
                            cx="38"
                            cy="38"
                            r="30"
                            fill="none"
                            strokeWidth="6"
                            style={{ stroke: 'var(--color-border)' }}
                        />
                        <circle
                            cx="38"
                            cy="38"
                            r="30"
                            fill="none"
                            stroke="#3b82f6"
                            strokeWidth="6"
                            strokeDasharray={circumference}
                            strokeDashoffset={offset}
                            strokeLinecap="round"
                            transform="rotate(-90 38 38)"
                        />
                        <text
                            x="38"
                            y="43"
                            textAnchor="middle"
                            fontSize="15"
                            fontWeight="700"
                            style={{ fill: 'var(--color-text-primary)' }}
                        >
                            {stats.attendancePercent}%
                        </text>
                    </svg>
                    <div>
                        <p className="text-accent-blue text-xs font-medium">Attendance</p>
                        <p className="text-2xl font-bold">{stats.attendancePercent}%</p>
                        <p className="text-text-secondary text-xs mt-1">Total Classes</p>
                        <p className="text-lg font-bold">{stats.totalClasses}</p>
                    </div>
                </div>

                <div className="grid grid-cols-3 gap-2">
                    <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-2 py-2">
                        <p className="text-emerald-600 text-[11px]">Present</p>
                        <p className="font-bold text-base">{stats.present}</p>
                    </div>
                    <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-2 py-2">
                        <p className="text-rose-600 text-[11px]">Absent</p>
                        <p className="font-bold text-base">{stats.absent}</p>
                    </div>
                    <div className="rounded-xl border border-blue-500/30 bg-blue-500/10 px-2 py-2">
                        <p className="text-blue-600 text-[11px]">Proxy</p>
                        <p className="font-bold text-base">{stats.proxy}</p>
                    </div>
                    <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-2 py-2">
                        <p className="text-amber-600 text-[11px]">No Class</p>
                        <p className="font-bold text-base">{stats.noClass}</p>
                    </div>
                    <div className="rounded-xl border border-violet-500/30 bg-violet-500/10 px-2 py-2">
                        <p className="text-violet-600 text-[11px]">No Attendance</p>
                        <p className="font-bold text-base">{stats.noAttendance}</p>
                    </div>
                    <div className={`rounded-xl border px-2 py-2 ${canLeaveBox}`}>
                        <p className={`text-[11px] ${canLeaveLabel}`}>Can Leave</p>
                        <p className="font-bold text-base">{stats.classesCanLeave}</p>
                    </div>
                </div>

                {stats.attendancePercent < 75 && stats.classesNeeded > 0 && (
                    <div className="mt-3 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-2.5">
                        <p className="text-amber-600 text-xs font-medium">
                            🔴 Attend the next <span className="font-bold">{stats.classesNeeded}</span> {stats.classesNeeded === 1 ? 'class' : 'classes'} to reach 75% (out of {stats.classesNeededTotal} total classes)
                        </p>
                    </div>
                )}
            </div>

            {/* Mark Attendance */}
            <div className="mx-4 mt-5 bg-bg-card border border-border rounded-2xl p-4 shadow-sm">
                <p className="text-accent-blue font-semibold text-sm mb-3">MARK ATTENDANCE</p>

                <label className="text-text-secondary text-xs">Date</label>
                <input
                    ref={dateInputRef}
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    onClick={() => dateInputRef.current?.showPicker?.()}
                    className="w-full mt-1 mb-3 bg-bg-elevated border border-border rounded-lg px-3 py-2 text-text-primary text-sm outline-none focus:border-accent-blue cursor-pointer"
                />

                <label className="text-text-secondary text-xs">Status</label>
                <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as AttendanceStatus)}
                    className="w-full mt-1 mb-3 bg-bg-elevated border border-border rounded-lg px-3 py-2 text-text-primary text-sm outline-none focus:border-accent-blue"
                >
                    <option value="">Select Attendance Status</option>
                    {statusOptions.map((s) => (
                        <option key={s} value={s}>
                            {s === 'Class Cancelled' ? 'Class Cancelled (No Class)' : s}
                        </option>
                    ))}
                </select>

                <label className="text-text-secondary text-xs">Note (Optional)</label>
                <textarea
                    value={note}
                    onChange={(e) => setNote(e.target.value.slice(0, 120))}
                    placeholder="Add a note..."
                    rows={3}
                    className="w-full mt-1 bg-bg-elevated border border-border rounded-lg px-3 py-2 text-text-primary text-sm outline-none focus:border-accent-blue resize-none"
                />
                <p className="text-text-muted text-[10px] text-right mb-3">{note.length}/120</p>

                <button
                    onClick={handleSave}
                    disabled={!status}
                    className="w-full bg-gradient-to-r from-blue-600 to-violet-600 text-white font-semibold py-2.5 rounded-lg text-sm disabled:opacity-40"
                >
                    Save Attendance
                </button>
            </div>

            {/* Attendance History */}
            <div className="mx-4 mt-5 bg-bg-card border border-border rounded-2xl p-4 shadow-sm">
                <div className="flex items-center justify-between mb-3">
                    <p className="text-accent-blue font-semibold text-sm">ATTENDANCE HISTORY</p>
                    <button
                        onClick={() => setShowFilter((prev) => !prev)}
                        className={`w-9 h-9 rounded-lg border flex items-center justify-center ${
                            filter !== 'All'
                                ? 'border-accent-blue bg-accent-blue/10 text-accent-blue'
                                : 'border-border text-text-secondary'
                        }`}
                    >
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
                        </svg>
                    </button>
                </div>

                {showFilter && (
                    <div className="flex flex-wrap gap-2 mb-3">
                        {filterOptions.map((opt) => (
                            <button
                                key={opt}
                                onClick={() => setFilter(opt)}
                                className={`px-3 py-1 rounded-full text-xs font-medium border ${
                                    filter === opt
                                        ? 'bg-violet-600 text-white border-violet-600'
                                        : 'bg-bg-elevated text-text-secondary border-border'
                                }`}
                            >
                                {opt === 'Class Cancelled' ? 'No Class' : opt}
                            </button>
                        ))}
                    </div>
                )}

                {!records || records.length === 0 ? (
                    <p className="text-text-secondary text-sm text-center py-4">No records yet</p>
                ) : !filteredRecords || filteredRecords.length === 0 ? (
                    <p className="text-text-secondary text-sm text-center py-4">No records for this filter</p>
                ) : (
                    filteredRecords.map((r) => {
                        const d = new Date(r.date)
                        const day = d.toLocaleDateString('en-US', { weekday: 'long' })
                        const dayNum = d.getDate()
                        const month = d.toLocaleDateString('en-US', { month: 'short' }).toUpperCase()

                        return (
                            <div key={r.id} className="flex items-start gap-3 py-2.5 border-b border-border last:border-0">
                                <div className="bg-bg-elevated rounded-lg px-2 py-1 text-center min-w-[42px]">
                                    <p className="text-sm font-bold leading-none">{dayNum}</p>
                                    <p className="text-[9px] text-text-secondary">{month}</p>
                                </div>
                                <div className="flex-1">
                                    <p className="text-sm font-medium">{day}</p>
                                    {r.note && <p className="text-text-secondary text-xs">Note: {r.note}</p>}
                                </div>
                                <span className={`text-[10px] font-semibold px-2.5 py-1 rounded-full border whitespace-nowrap self-start ${statusColors[r.status]}`}>
                                    {r.status === 'Class Cancelled' ? 'NO CLASS' : r.status.toUpperCase()}
                                </span>
                                <button
                                    onClick={() => setDeleteTargetId(r.id!)}
                                    className="text-text-muted hover:text-rose-400 text-sm self-start"
                                >
                                    🗑
                                </button>
                            </div>
                        )
                    })
                )}
            </div>

            {deleteTargetId !== null && (
                <ConfirmDialog
                    title="Delete Attendance Record"
                    message="This will permanently remove this attendance entry and update your stats. This cannot be undone."
                    onConfirm={handleDeleteRecord}
                    onCancel={() => setDeleteTargetId(null)}
                />
            )}

            {showDeleteCourse && (
                <ConfirmDialog
                    title="Delete Course"
                    message="This will permanently delete this course and all its attendance records. This cannot be undone."
                    onConfirm={handleDeleteCourse}
                    onCancel={() => setShowDeleteCourse(false)}
                />
            )}
        </div>
    )
}

export default CourseDetail