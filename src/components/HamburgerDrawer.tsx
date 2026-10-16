import type { ReactNode } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useDrawer } from '../context/DrawerContext'
import { useProfile } from '../hooks/useProfile'

function Icon({ children }: { children: ReactNode }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      {children}
    </svg>
  )
}

const navItems = [
  {
    label: 'Dashboard',
    path: '/',
    icon: (
      <Icon>
        <rect x="3" y="3" width="7" height="9" rx="1" />
        <rect x="14" y="3" width="7" height="5" rx="1" />
        <rect x="14" y="12" width="7" height="9" rx="1" />
        <rect x="3" y="16" width="7" height="5" rx="1" />
      </Icon>
    ),
  },
  {
    label: 'Timetable',
    path: '/schedule/timetable',
    icon: (
      <Icon>
        <rect x="3" y="4" width="18" height="18" rx="2" />
        <line x1="16" y1="2" x2="16" y2="6" />
        <line x1="8" y1="2" x2="8" y2="6" />
        <line x1="3" y1="10" x2="21" y2="10" />
      </Icon>
    ),
  },
  {
    label: 'Exam Schedule',
    path: '/schedule/examSchedule',
    icon: (
      <Icon>
        <rect x="8" y="2" width="8" height="4" rx="1" />
        <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
        <line x1="9" y1="12" x2="15" y2="12" />
        <line x1="9" y1="16" x2="13" y2="16" />
      </Icon>
    ),
  },
  {
    label: 'Notes',
    path: '/notes',
    icon: (
      <Icon>
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <polyline points="14 2 14 8 20 8" />
        <line x1="8" y1="13" x2="16" y2="13" />
        <line x1="8" y1="17" x2="14" y2="17" />
      </Icon>
    ),
  },
  {
    label: 'Settings',
    path: '/settings',
    icon: (
      <Icon>
        <circle cx="12" cy="12" r="3" />
        <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
      </Icon>
    ),
  },
]

function HamburgerDrawer() {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const { isOpen, close } = useDrawer()
  const profile = useProfile()

  const name = profile?.name || 'Your name'
  const branch = profile?.branch || 'Branch'
  const semester = profile?.semester || 'Semester'
  const initials = profile?.name
    ? profile.name
        .split(' ')
        .filter(Boolean)
        .map((n) => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2)
    : '?'

  const isActive = (path: string) =>
    path === '/' ? pathname === '/' || pathname.startsWith('/course') : pathname === path

  const goTo = (path: string) => {
    navigate(path)
    close()
  }

  return (
    <div
      className={`fixed inset-0 z-50 flex transition-opacity duration-300 ${
        isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
      }`}
    >
      {/* Drawer panel */}
      <div
        className={`w-4/5 max-w-xs bg-bg-card border-r border-border h-full px-4 pb-5 pt-[88px] flex flex-col transform transition-transform duration-300 ease-out ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center gap-3 px-2 mb-6">
          <img src="/icon-192.png" alt="" className="w-9 h-9" />
          <p className="text-text-primary font-semibold text-base">Attendance Tracker</p>
        </div>

        <nav className="flex flex-col gap-1">
          {navItems.map((item) => (
            <button
              key={item.path}
              onClick={() => goTo(item.path)}
              className={`flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-medium text-left ${
                isActive(item.path) ? 'bg-nav-active text-accent-blue' : 'text-text-secondary'
              }`}
            >
              {item.icon}
              {item.label}
            </button>
          ))}
        </nav>

        <div className="flex-1" />

        <div className="flex items-center gap-3 border-t border-border pt-4 px-2">
          <div className="w-11 h-11 rounded-full bg-violet-600 flex items-center justify-center text-white font-bold text-sm overflow-hidden shrink-0">
            {profile?.photoDataUrl ? (
              <img src={profile.photoDataUrl} alt="Profile" className="w-full h-full object-cover" />
            ) : (
              initials
            )}
          </div>
          <div className="min-w-0">
            <p className="text-text-primary text-sm font-semibold truncate">{name}</p>
            <p className="text-text-secondary text-xs truncate">{branch}</p>
            <p className="text-text-secondary text-xs">{semester}</p>
          </div>
        </div>
      </div>

      {/* Backdrop */}
      <div className="flex-1 bg-black/60" onClick={close} />
    </div>
  )
}

export default HamburgerDrawer