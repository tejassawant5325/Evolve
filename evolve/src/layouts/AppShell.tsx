import { useState } from 'react'
import { NavLink, Outlet } from 'react-router-dom'
import { Icon } from '../components/common/Icon'
import RewardHost from '../components/rewards/RewardHost'
import type { IconName } from '../types'

interface NavItem {
  to: string
  label: string
  icon: IconName
  end?: boolean
}

const navItems: NavItem[] = [
  { to: '/dashboard', label: 'Dashboard', icon: 'dashboard' },
  { to: '/character', label: 'Character', icon: 'user' },
  { to: '/quests', label: 'Quest Journal', icon: 'journal' },
  { to: '/attributes', label: 'Attributes', icon: 'attributes' },
  { to: '/achievements', label: 'Achievements', icon: 'trophy' },
  { to: '/settings', label: 'Profile / Settings', icon: 'settings' },
]

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  [
    'flex items-center gap-3 rounded-md px-3 py-2.5 text-small font-medium transition-colors duration-(--duration-fast)',
    isActive
      ? 'bg-accent/10 text-accent'
      : 'text-text-secondary hover:bg-surface-elevated hover:text-text',
  ].join(' ')

export function AppShell() {
  const [mobileNavOpen, setMobileNavOpen] = useState(false)

  return (
    <div className="min-h-svh bg-bg">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 hidden w-60 flex-col border-r border-border bg-surface lg:flex">
        <div className="flex items-center gap-2.5 border-b border-border px-5 py-5">
          <span className="flex h-9 w-9 items-center justify-center rounded-md bg-accent/15 text-accent">
            <Icon name="bolt" className="h-5 w-5" />
          </span>
          <span className="font-display text-xl font-bold tracking-wide text-text">
            EVOLVE
          </span>
        </div>
        <nav aria-label="Main navigation" className="flex-1 space-y-1 p-3">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={navLinkClass}
            >
              <Icon name={item.icon} className="h-5 w-5 shrink-0" />
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="border-t border-border p-3">
          <p className="px-3 pb-2 text-caption text-text-secondary">
            Quest data is stored locally in your browser.
          </p>
        </div>
      </aside>

      {/* Mobile top bar */}
      <header className="sticky top-0 z-40 flex items-center justify-between border-b border-border bg-surface/95 px-4 py-3 backdrop-blur lg:hidden">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-md bg-accent/15 text-accent">
            <Icon name="bolt" className="h-4 w-4" />
          </span>
          <span className="font-display text-lg font-bold tracking-wide text-text">
            EVOLVE
          </span>
        </div>
        <button
          type="button"
          onClick={() => setMobileNavOpen((open) => !open)}
          aria-expanded={mobileNavOpen}
          aria-label={mobileNavOpen ? 'Close navigation' : 'Open navigation'}
          className="flex h-10 w-10 items-center justify-center rounded-md text-text-secondary transition-colors hover:bg-surface-elevated hover:text-text"
        >
          <Icon name={mobileNavOpen ? 'close' : 'menu'} className="h-6 w-6" />
        </button>
      </header>

      {/* Mobile nav panel */}
      {mobileNavOpen && (
        <nav
          aria-label="Mobile navigation"
          className="fixed inset-x-0 top-[60px] z-40 border-b border-border bg-surface px-3 pb-4 pt-2 shadow-elevated lg:hidden"
        >
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setMobileNavOpen(false)}
              className={navLinkClass}
            >
              <Icon name={item.icon} className="h-5 w-5 shrink-0" />
              {item.label}
            </NavLink>
          ))}
        </nav>
      )}

      {/* Main content */}
      <main className="px-4 pb-12 pt-6 sm:px-6 lg:ml-60 lg:px-10 lg:pt-10">
        <Outlet />
      </main>

      <RewardHost />
    </div>
  )
}
