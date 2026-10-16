import type { ReactNode } from 'react'

function icon(children: ReactNode) {
    return (
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            {children}
        </svg>
    )
}

const icons = {
    book: icon(
        <>
            <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
            <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
        </>
    ),
    sigma: icon(<path d="M18 7V4H6l6 8-6 8h12v-3" />),
    database: icon(
        <>
            <ellipse cx="12" cy="5" rx="9" ry="3" />
            <path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3" />
            <path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5" />
        </>
    ),
    network: icon(
        <>
            <circle cx="18" cy="5" r="3" />
            <circle cx="6" cy="12" r="3" />
            <circle cx="18" cy="19" r="3" />
            <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
            <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
        </>
    ),
    cpu: icon(
        <>
            <rect x="4" y="4" width="16" height="16" rx="2" />
            <rect x="9" y="9" width="6" height="6" />
            <line x1="9" y1="1" x2="9" y2="4" />
            <line x1="15" y1="1" x2="15" y2="4" />
            <line x1="9" y1="20" x2="9" y2="23" />
            <line x1="15" y1="20" x2="15" y2="23" />
            <line x1="20" y1="9" x2="23" y2="9" />
            <line x1="20" y1="14" x2="23" y2="14" />
            <line x1="1" y1="9" x2="4" y2="9" />
            <line x1="1" y1="14" x2="4" y2="14" />
        </>
    ),
    code: icon(
        <>
            <polyline points="16 18 22 12 16 6" />
            <polyline points="8 6 2 12 8 18" />
        </>
    ),
    monitor: icon(
        <>
            <rect x="2" y="3" width="20" height="14" rx="2" />
            <line x1="8" y1="21" x2="16" y2="21" />
            <line x1="12" y1="17" x2="12" y2="21" />
        </>
    ),
    chart: icon(
        <>
            <line x1="18" y1="20" x2="18" y2="10" />
            <line x1="12" y1="20" x2="12" y2="4" />
            <line x1="6" y1="20" x2="6" y2="14" />
        </>
    ),
    zap: icon(<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />),
    flask: icon(
        <>
            <path d="M10 2v7.527a2 2 0 0 1-.211.896L4.72 20.55a1 1 0 0 0 .9 1.45h12.76a1 1 0 0 0 .9-1.45l-5.069-10.127A2 2 0 0 1 14 9.527V2" />
            <path d="M8.5 2h7" />
            <path d="M7 16h10" />
        </>
    ),
    activity: icon(<polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />),
}

type IconKey = keyof typeof icons

// First match wins, so more specific rules come first
const iconRules: [RegExp, IconKey][] = [
    [/math|calculus|algebra|discrete|geometry|probab/, 'sigma'],
    [/dbms|database|sql/, 'database'],
    [/network/, 'network'],
    [/machine|learning|\bai\b|artificial|neural/, 'cpu'],
    [/program|coding|software|algorithm|\bdaa\b|\bdsa\b|data struct|python|java|web/, 'code'],
    [/operating|\bos\b|computer|system/, 'monitor'],
    [/stat|analytic|econom|\bdata\b/, 'chart'],
    [/physic|electr|circuit|signal|mechanic/, 'zap'],
    [/chem/, 'flask'],
    [/bio|genetic|physiolog|medic|life/, 'activity'],
]

export function getCourseIcon(name: string, code: string): ReactNode {
    const text = `${name} ${code}`.toLowerCase()
    const match = iconRules.find(([pattern]) => pattern.test(text))
    return icons[match ? match[1] : 'book']
}