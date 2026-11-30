import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import Icon from './Icon'
import Sheet from './Sheet'
import CourseFormSheet from './CourseFormSheet'
import MarkAttendanceSheet from './MarkAttendanceSheet'
import SlotSheet from './SlotSheet'
import ExamSheet from './ExamSheet'
import NoteEditorSheet from './NoteEditorSheet'

const tabs = [
  { path: '/', label: 'Home', icon: 'home' },
  { path: '/schedule', label: 'Schedule', icon: 'calendar' },
  { path: '/notes', label: 'Notes', icon: 'note' },
  { path: '/settings', label: 'Settings', icon: 'settings' },
]

type QuickAction = 'menu' | 'mark' | 'course' | 'slot' | 'exam' | 'note' | null

const actions: { key: Exclude<QuickAction, 'menu' | null>; label: string; hint: string; icon: string }[] = [
  { key: 'mark', label: 'Mark attendance', hint: 'Any course, any day', icon: 'check' },
  { key: 'course', label: 'New course', hint: 'Start tracking a subject', icon: 'cap' },
  { key: 'slot', label: 'Add a class', hint: 'Weekly timetable', icon: 'clock' },
  { key: 'exam', label: 'Add exam', hint: 'With countdown', icon: 'target' },
  { key: 'note', label: 'New note', hint: 'Quick jot', icon: 'note' },
]

/** True while a text field on the page has focus (the keyboard is up). */
function useTyping() {
  const [typing, setTyping] = useState(false)
  useEffect(() => {
    const isText = (el: EventTarget | null) =>
      el instanceof HTMLTextAreaElement ||
      (el instanceof HTMLInputElement && !['checkbox', 'radio', 'file', 'date', 'time', 'button', 'submit', 'range', 'color'].includes(el.type))
    const onIn = (e: FocusEvent) => isText(e.target) && setTyping(true)
    const onOut = (e: FocusEvent) => isText(e.target) && setTyping(false)
    document.addEventListener('focusin', onIn)
    document.addEventListener('focusout', onOut)
    return () => {
      document.removeEventListener('focusin', onIn)
      document.removeEventListener('focusout', onOut)
    }
  }, [])
  return typing
}

function BottomNav() {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const [open, setOpen] = useState<QuickAction>(null)
  const typing = useTyping()

  const isActive = (path: string) => (path === '/' ? pathname === '/' : pathname.startsWith(path))

  const renderTab = (t: (typeof tabs)[number]) => {
    const active = isActive(t.path)
    return (
      <button
        key={t.path}
        onClick={() => navigate(t.path)}
        aria-label={t.label}
        aria-current={active ? 'page' : undefined}
        className={`pressable flex h-12 min-w-12 shrink-0 items-center justify-center gap-1.5 rounded-full px-3 transition-all duration-300 ${
          active ? 'bg-ink text-bg' : 'text-ink-2'
        }`}
      >
        <Icon name={t.icon} size={21} strokeWidth={active ? 2.4 : 2} />
        {active && <span className="text-[13px] font-bold whitespace-nowrap max-[340px]:hidden">{t.label}</span>}
      </button>
    )
  }

  if (typing && !open) return null

  return (
    <>
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 bottom-0 z-40 h-[calc(env(safe-area-inset-bottom)+104px)] bg-gradient-to-t from-bg from-45% to-transparent"
      />
      <nav className="pb-safe pointer-events-none fixed inset-x-0 bottom-0 z-50 px-4">
        <div className="pointer-events-auto mx-auto mb-3 flex max-w-[26rem] items-center justify-between gap-1 rounded-full border border-line bg-surface/90 p-1.5 shadow-[var(--shadow-float)] backdrop-blur-xl">
          {renderTab(tabs[0])}
          {renderTab(tabs[1])}
          <button
            onClick={() => setOpen('menu')}
            aria-label="Quick add"
            className="pressable flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-accent text-on-accent shadow-[0_6px_20px_-6px_var(--c-accent)]"
          >
            <Icon name="plus" size={24} strokeWidth={2.6} />
          </button>
          {renderTab(tabs[2])}
          {renderTab(tabs[3])}
        </div>
      </nav>

      {open === 'menu' && (
        <Sheet title="Quick add" onClose={() => setOpen(null)}>
          <div className="grid grid-cols-2 gap-2.5 pb-2">
            {actions.map((a, i) => (
              <button
                key={a.key}
                onClick={() => setOpen(a.key)}
                className={`pressable flex flex-col items-start gap-3 rounded-3xl border border-line p-4 text-left ${
                  i === 0 ? 'hero-gradient col-span-2 border-transparent' : 'bg-surface-2'
                }`}
              >
                <span
                  className={`flex h-10 w-10 items-center justify-center rounded-2xl ${
                    i === 0 ? 'bg-black/10' : 'bg-surface text-accent-text'
                  }`}
                >
                  <Icon name={a.icon} size={20} strokeWidth={2.4} />
                </span>
                <span>
                  <span className="block text-[15px] font-bold">{a.label}</span>
                  <span className={`block text-[12.5px] ${i === 0 ? 'opacity-70' : 'text-ink-3'}`}>{a.hint}</span>
                </span>
              </button>
            ))}
          </div>
        </Sheet>
      )}
      {open === 'mark' && <MarkAttendanceSheet onClose={() => setOpen(null)} />}
      {open === 'course' && <CourseFormSheet onClose={() => setOpen(null)} />}
      {open === 'slot' && <SlotSheet onClose={() => setOpen(null)} />}
      {open === 'exam' && <ExamSheet onClose={() => setOpen(null)} />}
      {open === 'note' && <NoteEditorSheet onClose={() => setOpen(null)} />}
    </>
  )
}

export default BottomNav
