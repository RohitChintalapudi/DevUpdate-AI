import { useState } from 'react'
import { LuChevronDown, LuChevronRight, LuLogOut, LuMenu, LuMoon, LuSearch, LuSettings, LuSun, LuUserRound } from 'react-icons/lu'
import { useLocation, useNavigate } from 'react-router-dom'
import Dropdown from '../common/Dropdown'
import NotificationCenter from '../notifications/NotificationCenter'
import { useAppearance } from '../../context/AppearanceContext'
import { useAuth } from '../../context/AuthContext'

const routeNames = {
  '/dashboard': 'Dashboard',
  '/dashboard/repositories': 'My Repositories',
  '/dashboard/dependencies': 'Dependencies',
  '/dashboard/intelligence': 'Update Intelligence',
  '/dashboard/updates': 'Dependency Updates',
  '/dashboard/vulnerabilities': 'Vulnerabilities',
  '/dashboard/radar': 'Release Radar',
  '/dashboard/ai': 'AI Overview',
  '/dashboard/ai/research': 'Research Library',
  '/dashboard/ai/chat': 'Repository Chat',
  '/dashboard/recommendations': 'AI Recommendations',
  '/dashboard/memory': 'Repository Memory',
  '/dashboard/history': 'Change History',
  '/dashboard/feedback': 'Decision Feedback',
  '/dashboard/notifications': 'Notifications',
  '/dashboard/reports': 'Reports',
  '/dashboard/settings': 'Settings',
}

export default function Topbar({ onOpenMobileNav, onOpenLogout }) {
  const location = useLocation()
  const navigate = useNavigate()
  const { appearance, updateAppearance } = useAppearance()
  const { user, logout } = useAuth()
  const [search, setSearch] = useState('')
  const path = location.pathname
  const current =
    routeNames[path] ||
    (path.startsWith('/dashboard/updates/repository/')
      ? 'Repository Updates'
      : path.startsWith('/dashboard/updates/')
        ? 'Dependency Update'
        : path.startsWith('/dashboard/ai/analysis/')
          ? 'Analysis Detail'
          : 'Dashboard')
  const initials = (user?.name || 'DU')
    .split(' ')
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()

  const handleLogout = () => {
    if (onOpenLogout) {
      onOpenLogout()
    } else {
      logout().then(() => navigate('/login', { replace: true }))
    }
  }

  return (
    <header className="sticky top-0 z-30 flex h-[72px] items-center gap-3 border-b border-line bg-surface/85 px-4 backdrop-blur-xl sm:px-6">
      <button
        type="button"
        onClick={onOpenMobileNav}
        aria-label="Open navigation"
        className="rounded-lg p-2 text-muted transition hover:bg-white/[0.04] hover:text-ink lg:hidden"
      >
        <LuMenu className="h-5 w-5" />
      </button>

      <div className="hidden min-w-0 items-center gap-2 text-[13px] md:flex">
        <span className="text-muted">Workspace</span>
        <LuChevronRight className="h-3.5 w-3.5 text-muted/60" />
        <span className="truncate font-semibold text-ink">{current}</span>
      </div>

      <form
        role="search"
        className="relative ml-auto hidden w-full max-w-[300px] sm:block"
        onSubmit={(event) => {
          event.preventDefault()
          navigate(`/dashboard/dependencies?search=${encodeURIComponent(search.trim())}`)
        }}
      >
        <LuSearch className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted" />
        <input
          type="search"
          name="dependency-search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search packages..."
          aria-label="Search dependencies"
          autoComplete="off"
          spellCheck={false}
          enterKeyHint="search"
          className="h-9 w-full rounded-xl border border-line bg-elevated pr-3 pl-9 text-[13px] text-ink outline-none transition placeholder:text-muted hover:border-brandlight/40 focus:bg-card focus:border-brandlight focus:ring-4 focus:ring-brandlight/10"
        />
      </form>

      <div className="ml-auto flex items-center gap-1.5 sm:ml-0">
        <button
          type="button"
          onClick={() => updateAppearance({ theme: appearance.theme === 'midnight' ? 'daylight' : 'midnight' })}
          aria-label={appearance.theme === 'midnight' ? 'Switch to daylight theme' : 'Switch to midnight theme'}
          title={appearance.theme === 'midnight' ? 'Daylight theme' : 'Midnight theme'}
          className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-line bg-elevated text-muted transition hover:border-brandlight/40 hover:bg-white/[0.04] hover:text-ink"
        >
          {appearance.theme === 'midnight' ? (
            <LuSun className="h-4 w-4" aria-hidden="true" />
          ) : (
            <LuMoon className="h-4 w-4" aria-hidden="true" />
          )}
        </button>

        <NotificationCenter />

        <div className="mx-1 hidden h-6 w-px bg-line sm:block" />

        <Dropdown
          trigger={
            <button
              type="button"
              className="flex items-center gap-2 rounded-xl border border-line bg-elevated p-1 pr-2 transition hover:border-brandlight/40 hover:bg-white/[0.04]"
              aria-label="Open profile menu"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-950 text-[11px] font-bold text-white shadow-2xs">
                {initials}
              </span>
              <span className="hidden max-w-28 truncate text-[13px] font-semibold text-ink sm:block">
                {user?.name?.split(' ')[0] || 'Developer'}
              </span>
              <LuChevronDown className="hidden h-3.5 w-3.5 text-muted sm:block" />
            </button>
          }
          items={[
            {
              label: 'Profile settings',
              icon: LuUserRound,
              onClick: () => navigate('/dashboard/settings'),
            },
            {
              label: 'Account settings',
              icon: LuSettings,
              onClick: () => navigate('/dashboard/settings?tab=account'),
            },
            { divider: true },
            { label: 'Log out', icon: LuLogOut, danger: true, onClick: handleLogout },
          ]}
        />
      </div>
    </header>
  )
}
