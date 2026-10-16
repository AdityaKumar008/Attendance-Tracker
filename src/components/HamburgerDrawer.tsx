import { useNavigate } from 'react-router-dom'
import { useTheme } from '../context/ThemeContext'

interface HamburgerDrawerProps {
    isOpen: boolean
    onClose: () => void
    name: string
    branch: string
    semester: string
    photoDataUrl?: string
}

function HamburgerDrawer({ isOpen, onClose, name, branch, semester, photoDataUrl }: HamburgerDrawerProps) {
    const navigate = useNavigate()
    const { theme, toggleTheme } = useTheme()

    const initials = name
        .split(' ')
        .map((n) => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2)

    const goTo = (path: string) => {
        navigate(path)
        onClose()
    }

    return (
        <div
            className={`fixed inset-0 z-50 flex transition-opacity duration-300 ${isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
                }`}
        >
            {/* Drawer panel */}
            <div
                className={`w-4/5 max-w-xs bg-bg-primary h-full p-5 pt-26 flex flex-col transform transition-transform duration-300 ease-out ${isOpen ? 'translate-x-0' : '-translate-x-full'
                    }`}
            >
                <div className="flex items-start gap-3 mb-4">
                    <div className="relative shrink-0">
                        <div className="w-14 h-14 rounded-full bg-violet-600 flex items-center justify-center text-white font-bold text-lg overflow-hidden">
                            {photoDataUrl ? (
                                <img src={photoDataUrl} alt="Profile" className="w-full h-full object-cover" />
                            ) : (
                                initials
                            )}
                        </div>
                        <button
                            onClick={() => goTo('/profile')}
                            className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-bg-card border border-border flex items-center justify-center text-[10px]"
                        >
                            ✏️
                        </button>
                    </div>
                    <div className="pt-1">
                        <p className="text-text-primary font-semibold text-lg leading-tight">{name}</p>
                        <p className="text-text-secondary text-sm flex items-center gap-1 mt-1">🎓 {branch}</p>
                        <p className="text-violet-400 text-sm mt-0.5">📖 {semester}</p>
                    </div>
                </div>

                <div className="border-t border-border mb-4" />

                <button
                    onClick={() => goTo('/schedule/timetable')}
                    className="flex items-center gap-3 py-3 text-left"
                >
                    <span className="text-lg">🗓️</span>
                    <div>
                        <p className="text-text-primary text-sm font-medium">Timetable</p>
                        <p className="text-text-secondary text-xs">View your class timetable</p>
                    </div>
                </button>

                <button
                    onClick={() => goTo('/schedule/examSchedule')}
                    className="flex items-center gap-3 py-3 text-left"
                >
                    <span className="text-lg">📅</span>
                    <div>
                        <p className="text-text-primary text-sm font-medium">Exam Schedule</p>
                        <p className="text-text-secondary text-xs">View upcoming exam dates</p>
                    </div>
                </button>
                        <button
          onClick={() => goTo('/notes')}
          className="flex items-center gap-3 py-3 text-left"
        >
          <span className="text-lg">📝</span>
          <div>
            <p className="text-text-primary text-sm font-medium">Notes</p>
            <p className="text-text-secondary text-xs">Write quick notes</p>
          </div>
        </button>

                <div className="flex items-center justify-between py-3">
                    <div className="flex items-center gap-3">
                        <span className="text-lg">{theme === 'dark' ? '🌙' : '☀️'}</span>
                        <div>
                            <p className="text-text-primary text-sm font-medium">Theme</p>
                            <p className="text-text-secondary text-xs">Switch between light & dark</p>
                        </div>
                    </div>
                    <button
                        onClick={toggleTheme}
                        className={`w-11 h-6 rounded-full relative transition-colors ${theme === 'dark' ? 'bg-violet-600' : 'bg-gray-300'
                            }`}
                    >
                        <span
                            className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full transition-transform ${theme === 'dark' ? 'translate-x-5' : 'translate-x-0'
                                }`}
                        />
                    </button>
                </div>

                <div className="flex-1" />

                <div className="bg-bg-card border border-border rounded-xl p-3 flex items-center gap-3">
                    <span className="text-lg">📖</span>
                    <div>
                        <p className="text-text-primary text-sm font-medium">Attendance Tracker</p>
                        <p className="text-text-secondary text-xs">Stay consistent, stay ahead.</p>
                        <p className="text-text-muted text-[10px] mt-0.5">v1.0.0</p>
                    </div>
                </div>
            </div>

            {/* Backdrop */}
            <div className="flex-1 bg-black/60" onClick={onClose} />
        </div>
    )
}

export default HamburgerDrawer