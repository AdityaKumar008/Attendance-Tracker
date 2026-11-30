import type { AttendanceStatus } from '../types/attendance'
import { STATUSES, STATUS_META } from '../utils/status'
import Icon from './Icon'

const ICONS: Record<AttendanceStatus, string> = {
  Present: 'check',
  Absent: 'x',
  Proxy: 'user',
  'Class Cancelled': 'minus',
  'No Attendance': 'info',
}

interface StatusPickerProps {
  value: AttendanceStatus | ''
  onChange: (s: AttendanceStatus) => void
}

/** Big tap targets instead of a dropdown – Present/Absent first since they're used most. */
function StatusPicker({ value, onChange }: StatusPickerProps) {
  return (
    <div className="grid grid-cols-2 gap-2">
      {STATUSES.map((s, i) => {
        const meta = STATUS_META[s]
        const selected = value === s
        return (
          <button
            key={s}
            type="button"
            onClick={() => onChange(s)}
            aria-pressed={selected}
            className={`pressable flex min-w-0 items-center gap-2 rounded-2xl border p-2.5 text-left transition-colors ${
              i < 2 ? 'min-h-[60px]' : 'min-h-[54px]'
            } ${i === 4 ? 'col-span-2' : ''} ${selected ? `${meta.soft} border-current ${meta.text}` : 'border-line bg-surface-2'}`}
          >
            <span
              className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${
                selected ? `${meta.fill} text-white` : `${meta.soft} ${meta.text}`
              }`}
            >
              <Icon name={ICONS[s]} size={16} strokeWidth={2.5} />
            </span>
            <span className="min-w-0">
              <span className={`block text-sm font-bold ${selected ? meta.text : 'text-ink'}`}>{meta.label}</span>
              <span className="block text-[11.5px] leading-snug text-ink-3">{meta.hint}</span>
            </span>
          </button>
        )
      })}
    </div>
  )
}

export default StatusPicker
