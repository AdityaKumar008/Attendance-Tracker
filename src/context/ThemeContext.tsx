import { useEffect, useState, type ReactNode } from 'react'
import { ThemeContext, type ThemeMode, type ResolvedTheme } from './theme'
import { readPref, writePref } from '../utils/prefs'

const THEME_COLORS: Record<ResolvedTheme, string> = { dark: '#0b0c0e', light: '#f3f3ef' }

function readMode(): ThemeMode {
  const saved = readPref('theme')
  if (saved === 'light' || saved === 'dark' || saved === 'system') return saved
  return 'dark'
}

const media = () => window.matchMedia('(prefers-color-scheme: dark)')

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [mode, setMode] = useState<ThemeMode>(readMode)
  const [systemDark, setSystemDark] = useState(() => media().matches)

  useEffect(() => {
    const mq = media()
    const onChange = () => setSystemDark(mq.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  const theme: ResolvedTheme = mode === 'system' ? (systemDark ? 'dark' : 'light') : mode

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', THEME_COLORS[theme])
  }, [theme])

  useEffect(() => {
    writePref('theme', mode)
  }, [mode])

  return <ThemeContext.Provider value={{ mode, theme, setMode }}>{children}</ThemeContext.Provider>
}
