import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { db } from '../db/db'
import { useTheme } from '../context/ThemeContext'

const semesters = Array.from({ length: 8 }, (_, i) => `Semester ${i + 1}`)

function Settings() {
    const navigate = useNavigate()
    const { theme, toggleTheme } = useTheme()

    const [profileId, setProfileId] = useState<number | null>(null)
    const [name, setName] = useState('')
    const [branch, setBranch] = useState('')
    const [semester, setSemester] = useState('Semester 1')
    const [photoDataUrl, setPhotoDataUrl] = useState<string | undefined>(undefined)
    const [saved, setSaved] = useState(false)

    useEffect(() => {
        async function loadProfile() {
            const existing = await db.profile.toCollection().first()
            if (existing) {
                setProfileId(existing.id ?? null)
                setName(existing.name)
                setBranch(existing.branch)
                setSemester(existing.semester)
                setPhotoDataUrl(existing.photoDataUrl)
            }
        }
        loadProfile()
    }, [])

    const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (!file) return
        const reader = new FileReader()
        reader.onload = () => setPhotoDataUrl(reader.result as string)
        reader.readAsDataURL(file)
    }

    const handleSave = async () => {
        const data = { name, branch, semester, photoDataUrl }

        if (profileId !== null) {
            await db.profile.update(profileId, data)
        } else {
            const id = await db.profile.add(data)
            setProfileId(id)
        }

        setSaved(true)
        setTimeout(() => setSaved(false), 2000)
    }

    const initials = name
        ? name.split(' ').filter(Boolean).map((n) => n[0]).join('').toUpperCase().slice(0, 2)
        : '?'

    return (
        <div className="min-h-screen bg-bg-primary text-text-primary pb-8">
            <header className="sticky top-0 z-40 flex items-center gap-3 px-4 h-[72px] bg-bg-primary border-b border-border">
                <button onClick={() => navigate('/')} className="p-2 -ml-2 text-text-primary">
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <polyline points="15 18 9 12 15 6" />
                    </svg>
                </button>
                <div>
                    <p className="font-semibold text-base">Settings</p>
                    <p className="text-text-secondary text-xs">Profile, appearance and app info</p>
                </div>
            </header>

            {/* Profile */}
            <div className="mx-4 mt-5 bg-bg-card border border-border rounded-2xl p-4">
                <p className="text-text-primary font-semibold text-sm mb-4">Profile</p>

                <div className="flex flex-col items-center mb-4">
                    <div className="w-24 h-24 rounded-full bg-violet-500/20 border border-violet-500/40 flex items-center justify-center text-2xl font-bold text-violet-300 overflow-hidden">
                        {photoDataUrl ? (
                            <img src={photoDataUrl} alt="Profile" className="w-full h-full object-cover" />
                        ) : (
                            initials
                        )}
                    </div>
                    <div className="flex gap-3 mt-3">
                        <label className="text-accent-blue text-sm font-medium border border-accent-blue/40 rounded-lg px-4 py-1.5 cursor-pointer">
                            Change Photo
                            <input type="file" accept="image/*" onChange={handlePhotoChange} className="hidden" />
                        </label>
                        {photoDataUrl && (
                            <button
                                onClick={() => setPhotoDataUrl(undefined)}
                                className="text-rose-400 text-sm font-medium border border-rose-500/40 rounded-lg px-4 py-1.5"
                            >
                                Remove
                            </button>
                        )}
                    </div>
                </div>

                <div className="mb-3">
                    <label className="text-text-primary text-sm font-medium">Name</label>
                    <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Your name"
                        className="w-full mt-1 bg-bg-elevated border border-border rounded-xl px-3 py-2.5 text-text-primary text-sm outline-none focus:border-accent-blue"
                    />
                </div>

                <div className="mb-3">
                    <label className="text-text-primary text-sm font-medium">Branch</label>
                    <input
                        type="text"
                        value={branch}
                        onChange={(e) => setBranch(e.target.value)}
                        placeholder="Your branch"
                        className="w-full mt-1 bg-bg-elevated border border-border rounded-xl px-3 py-2.5 text-text-primary text-sm outline-none focus:border-accent-blue"
                    />
                </div>

                <div className="mb-4">
                    <label className="text-text-primary text-sm font-medium">Semester</label>
                    <select
                        value={semester}
                        onChange={(e) => setSemester(e.target.value)}
                        className="w-full mt-1 bg-bg-elevated border border-border rounded-xl px-3 py-2.5 text-text-primary text-sm outline-none focus:border-accent-blue"
                    >
                        {semesters.map((s) => (
                            <option key={s} value={s}>
                                {s}
                            </option>
                        ))}
                    </select>
                </div>

                <button
                    onClick={handleSave}
                    className="w-full bg-gradient-to-r from-blue-600 to-violet-600 text-white font-semibold py-2.5 rounded-xl text-sm"
                >
                    {saved ? 'Saved' : 'Save'}
                </button>
            </div>

            {/* Appearance */}
            <div className="mx-4 mt-4 bg-bg-card border border-border rounded-2xl p-4">
                <p className="text-text-primary font-semibold text-sm mb-3">Appearance</p>
                <div className="flex items-center justify-between">
                    <div>
                        <p className="text-text-primary text-sm font-medium">Theme</p>
                        <p className="text-text-secondary text-xs">
                            {theme === 'dark' ? 'Dark mode' : 'Light mode'}
                        </p>
                    </div>
                    <button
                        onClick={toggleTheme}
                        className={`w-11 h-6 rounded-full relative transition-colors ${
                            theme === 'dark' ? 'bg-violet-600' : 'bg-gray-300'
                        }`}
                    >
                        <span
                            className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full transition-transform ${
                                theme === 'dark' ? 'translate-x-5' : 'translate-x-0'
                            }`}
                        />
                    </button>
                </div>
            </div>

            {/* About */}
            <div className="mx-4 mt-4 bg-bg-card border border-border rounded-2xl p-4">
                <p className="text-text-primary font-semibold text-sm mb-3">About</p>
                <div className="flex justify-between text-sm">
                    <span className="text-text-secondary">App</span>
                    <span className="text-text-primary">Attendance Tracker</span>
                </div>
                <div className="flex justify-between text-sm mt-2">
                    <span className="text-text-secondary">Version</span>
                    <span className="text-text-primary">2.0</span>
                </div>
            </div>

            <p className="text-text-muted text-xs text-center mt-4 px-4">
                Your data is stored only on your device.
            </p>
        </div>
    )
}

export default Settings