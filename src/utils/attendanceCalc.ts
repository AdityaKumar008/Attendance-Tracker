import type { AttendanceRecord } from '../types/attendance'

export interface AttendanceStats {
    present: number
    absent: number
    proxy: number
    noClass: number
    noAttendance: number
    totalClasses: number
    attendancePercent: number
    classesCanLeave: number
    classesNeeded: number
    classesNeededTotal: number
}

export function calculateStats(records: AttendanceRecord[]): AttendanceStats {
    const present = records.filter((r) => r.status === 'Present').length
    const absent = records.filter((r) => r.status === 'Absent').length
    const proxy = records.filter((r) => r.status === 'Proxy').length
    const noClass = records.filter((r) => r.status === 'Class Cancelled').length
    const noAttendance = records.filter((r) => r.status === 'No Attendance').length

    const attended = present + proxy
    const totalClasses = present + proxy + absent

    const attendancePercent = totalClasses === 0 ? 0 : (attended / totalClasses) * 100

    // Classes I Can Leave: max classes that can still be missed while keeping attendance > 75%
    // maxAllowedAbsences such that attended / (attended + maxAllowedAbsences) > 0.75
    // solving: maxAllowedAbsences < attended / 0.75 - attended
    const maxAllowedAbsences = Math.floor(attended / 0.75 - attended - 0.0001) // small epsilon to handle strict >
    const classesCanLeave = Math.max(0, maxAllowedAbsences - absent)

    // Classes Needed to reach 75%: smallest x (consecutive Present classes attended)
    // such that (attended + x) / (totalClasses + x) >= 0.75
    // solving: x >= 3 * totalClasses - 4 * attended
    let classesNeeded = 0
    if (attendancePercent < 75) {
        classesNeeded = Math.max(0, Math.ceil(3 * totalClasses - 4 * attended))
    }
    const classesNeededTotal = totalClasses + classesNeeded

    return {
        present,
        absent,
        proxy,
        noClass,
        noAttendance,
        totalClasses,
        attendancePercent: Math.round(attendancePercent * 10) / 10, // round to 1 decimal
        classesCanLeave,
        classesNeeded,
        classesNeededTotal,
    }
}