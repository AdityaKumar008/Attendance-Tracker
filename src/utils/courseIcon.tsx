import type { ReactNode } from 'react'

const icons: Record<string, ReactNode> = {
  book: (
    <>
      <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
      <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
    </>
  ),
  sigma: <path d="M18 7V4H6l6 8-6 8h12v-3" />,
  database: (
    <>
      <ellipse cx="12" cy="5" rx="9" ry="3" />
      <path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3" />
      <path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5" />
    </>
  ),
  network: (
    <>
      <circle cx="18" cy="5" r="3" />
      <circle cx="6" cy="12" r="3" />
      <circle cx="18" cy="19" r="3" />
      <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
      <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
    </>
  ),
  cpu: (
    <>
      <rect x="4" y="4" width="16" height="16" rx="2" />
      <rect x="9" y="9" width="6" height="6" />
      <path d="M9 1v3M15 1v3M9 20v3M15 20v3M20 9h3M20 14h3M1 9h3M1 14h3" />
    </>
  ),
  code: (
    <>
      <polyline points="16 18 22 12 16 6" />
      <polyline points="8 6 2 12 8 18" />
    </>
  ),
  monitor: (
    <>
      <rect x="2" y="3" width="20" height="14" rx="2" />
      <path d="M8 21h8M12 17v4" />
    </>
  ),
  chart: <path d="M18 20V10M12 20V4M6 20v-6" />,
  zap: <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />,
  flask: (
    <>
      <path d="M10 2v7.527a2 2 0 0 1-.211.896L4.72 20.55a1 1 0 0 0 .9 1.45h12.76a1 1 0 0 0 .9-1.45l-5.069-10.127A2 2 0 0 1 14 9.527V2" />
      <path d="M8.5 2h7M7 16h10" />
    </>
  ),
  activity: <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />,
  pen: (
    <>
      <path d="M12 20h9" />
      <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4z" />
    </>
  ),
  globe: (
    <>
      <circle cx="12" cy="12" r="10" />
      <path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
    </>
  ),
  tool: <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />,
  shield: <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />,
}

// First match wins, so more specific rules come first
const iconRules: [RegExp, string][] = [
  [/math|calculus|algebra|discrete|geometry|probab|linear/, 'sigma'],
  [/dbms|database|sql/, 'database'],
  [/network|\bcn\b/, 'network'],
  [/secur|crypt|cyber/, 'shield'],
  [/machine|learning|\bai\b|\bml\b|artificial|neural|deep/, 'cpu'],
  [/program|coding|software|algorithm|\bdaa\b|\bdsa\b|data struct|python|java|\bc\+\+|web|compiler/, 'code'],
  [/operating|\bos\b|computer|system|architecture|\bcoa\b/, 'monitor'],
  [/stat|analytic|econom|\bdata\b|finance|account/, 'chart'],
  [/physic|electr|circuit|signal|mechanic|power/, 'zap'],
  [/chem/, 'flask'],
  [/bio|genetic|physiolog|medic|life/, 'activity'],
  [/english|communication|writing|literature|language|hindi/, 'pen'],
  [/environment|evs|geograph|social|history/, 'globe'],
  [/workshop|lab|engineering drawing|graphics|manufact|design/, 'tool'],
]

interface CourseIconProps {
  name: string
  code?: string
  size?: number
}

function CourseIcon({ name, code = '', size = 22 }: CourseIconProps) {
  const text = `${name} ${code}`.toLowerCase()
  const match = iconRules.find(([pattern]) => pattern.test(text))
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {icons[match ? match[1] : 'book']}
    </svg>
  )
}

export default CourseIcon
