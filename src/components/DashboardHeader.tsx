interface DashboardHeaderProps {
  name: string
  branch: string
  semester: string
  onMenuClick: () => void
  onHeaderBackgroundClick?: () => void
  hideBorder?: boolean
}

function DashboardHeader({ name, branch, semester, onMenuClick, onHeaderBackgroundClick, hideBorder }: DashboardHeaderProps) {
  return (
    <header
      onClick={onHeaderBackgroundClick}
      className={`sticky top-0 z-[60] flex items-center justify-between px-4 py-4 bg-bg-primary ${hideBorder ? '' : 'border-b border-border'}`}
    >
      <button
        onClick={(e) => {
          e.stopPropagation()
          onMenuClick()
        }}
        className="p-2 -ml-2 text-text-primary"
      >
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <line x1="3" y1="6" x2="21" y2="6" />
          <line x1="3" y1="12" x2="21" y2="12" />
          <line x1="3" y1="18" x2="21" y2="18" />
        </svg>
      </button>

      <div className="text-center">
        <p className="text-text-primary font-semibold text-base">{name}</p>
        <p className="text-text-secondary text-xs">{branch}</p>
        <p className="text-text-secondary text-xs">{semester}</p>
      </div>

      <div className="w-8" /> {/* spacer to balance the hamburger icon width */}
    </header>
  )
}

export default DashboardHeader