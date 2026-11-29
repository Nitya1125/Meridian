"use client"

import { useState, useEffect } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import {
  IconlyHome, IconlyBuilding, IconlyTasks, IconlyCalendar, IconlyActivity,
  IconlyMembers, IconlyChat, IconlySettings
} from './Icons'
import toast from 'react-hot-toast'
import CommandPalette from './CommandPalette'
import { useAuth } from '@/context/AuthContext'
import { useCurrentUser } from '@/hooks/useCurrentUser'
import { useOrg } from '@/context/OrgContext'

const CollapseIcon = ({ collapsed }) => (
  <svg width={15} height={15} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" style={{ transform: collapsed ? 'rotate(180deg)' : 'none', transition: 'transform 0.25s ease' }}>
    <polyline points="15,18 9,12 15,6" />
  </svg>
)

const MenuIcon = ({ size = 20 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <line x1="3" y1="12" x2="21" y2="12" /><line x1="3" y1="6" x2="21" y2="6" /><line x1="3" y1="18" x2="21" y2="18" />
  </svg>
)

const CloseIcon = ({ size = 20 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
  </svg>
)

const navItems = [
  { id: 'dashboard', label: 'Overview', href: '/dashboard', Icon: IconlyHome },
  { id: 'organization', label: 'Organization', href: '/organization', Icon: IconlyBuilding },
  { id: 'kanban', label: 'Tasks Board', href: '/kanban', Icon: IconlyTasks },
  { id: 'calendar', label: 'Schedule', href: '/calendar', Icon: IconlyCalendar },
  { id: 'analytics', label: 'Activity', href: '/analytics', Icon: IconlyActivity },
  { id: 'team', label: 'Members', href: '/team', Icon: IconlyMembers },
  { id: 'chat', label: 'Chat', href: '/messages', Icon: IconlyChat },
  { id: 'settings', label: 'Settings', href: '/settings', Icon: IconlySettings },
]

export default function Sidebar() {
  const router = useRouter()
  const pathname = usePathname()
  const { logout, isDemoMode } = useAuth()
  const { fullName, initials, user } = useCurrentUser()
  const { activeOrg } = useOrg()
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const visibleNavItems = activeOrg
    ? navItems
    : navItems.filter(item => ['dashboard', 'organization', 'settings'].includes(item.id))

  // Global shortcut (Cmd+K / Ctrl+K) listener
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        setSearchOpen(prev => !prev)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  useEffect(() => {
    if (!mobileOpen) return

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const handleEscape = (event) => {
      if (event.key === 'Escape') setMobileOpen(false)
    }

    window.addEventListener('keydown', handleEscape)
    return () => {
      window.removeEventListener('keydown', handleEscape)
      document.body.style.overflow = previousOverflow
    }
  }, [mobileOpen])

  const handleNavClick = (href) => {
    router.push(href)
    setMobileOpen(false)
  }

  const sidebarWidth = collapsed ? 'w-[76px]' : 'w-[260px]'

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#FAF8F5] border-r border-stone-200/80">
      {/* ── Brand Header ── */}
      <div className="p-4 border-b border-stone-200/60 flex items-center justify-between">
        {!collapsed ? (
          <button
            type="button"
            onClick={() => router.push('/dashboard')}
            aria-label="Go to overview"
            className="flex items-center gap-3 cursor-pointer group text-left"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-stone-900 text-white shadow-sm group-hover:scale-105 transition-transform">
              <span className="font-serif-italic text-lg leading-none">M</span>
            </div>
            <div>
              <div className="text-[15px] font-extrabold tracking-tight text-stone-900 leading-none">
                Meridian <span className="font-serif-italic font-normal text-stone-500">Clarity</span>{isDemoMode && <span className="ml-1.5 rounded-full bg-violet-100 px-1.5 py-0.5 align-middle text-[8px] font-extrabold uppercase tracking-wide text-violet-700">Preview</span>}
              </div>
              <div className="text-[11px] text-stone-400 font-medium mt-0.5">Project management</div>
            </div>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => router.push('/dashboard')}
            aria-label="Go to overview"
            className="w-9 h-9 mx-auto rounded-xl bg-[#111318] text-white flex items-center justify-center shadow-xs cursor-pointer hover:scale-105 transition-transform"
          >
            <span aria-hidden="true" className="font-serif-italic text-lg leading-none">M</span>
          </button>
        )}

        {/* Desktop Collapse Toggle */}
        <button
          type="button"
          onClick={() => setCollapsed(!collapsed)}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          aria-expanded={!collapsed}
          className="hidden lg:flex p-1.5 rounded-xl text-stone-400 hover:text-stone-700 hover:bg-stone-200/50 transition-colors cursor-pointer"
        >
          <CollapseIcon collapsed={collapsed} />
        </button>
      </div>

      {/* ── Main Navigation List ── */}
      <nav aria-label={activeOrg ? 'Main menu' : 'Get started'} className="flex-1 overflow-y-auto px-3 py-3 space-y-1">
        <div aria-hidden="true" className="text-[10px] font-bold uppercase tracking-wider text-stone-400 px-3 py-1">
          {!collapsed ? (activeOrg ? 'Main Menu' : 'Get started') : '•••'}
        </div>

        {visibleNavItems.map(item => {
          const active = pathname.toLowerCase() === item.href.toLowerCase() || (item.href === '/dashboard' && pathname === '/')
          const ItemIcon = item.Icon

          return (
            <button
              type="button"
              key={item.id}
              aria-current={active ? 'page' : undefined}
              onClick={() => handleNavClick(item.href)}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-semibold transition-all duration-150 cursor-pointer group active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-900 ${active
                ? 'bg-[#111318] text-white shadow-sm'
                : 'text-stone-600 hover:text-stone-900 hover:bg-stone-200/50'
                } ${collapsed ? 'justify-center px-0' : 'justify-between'}`}
              title={collapsed ? item.label : ''}
            >
              <div className="flex items-center gap-2.5">
                <span className={active ? 'text-lime-400' : 'text-stone-500 group-hover:text-stone-900 transition-colors'}>
                  <ItemIcon size={18} active={active} aria-hidden="true" />
                </span>
                {!collapsed && <span>{item.label}</span>}
              </div>

              {!collapsed && item.badge && (
                <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${active ? 'bg-white/20 text-white' : 'bg-stone-200 text-stone-700'
                  }`}>
                  {item.badge}
                </span>
              )}
            </button>
          )
        })}

      </nav>

      {/* ── User Footer & Logout ── */}
      <div className="p-3 border-t border-stone-200/60 bg-white/60">
        {!collapsed ? (
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => router.push('/profile')}
              aria-label="Open profile"
              className="flex items-center gap-2.5 cursor-pointer group text-left"
            >
              <div className="w-8 h-8 rounded-full bg-violet-600 text-white text-xs font-bold flex items-center justify-center shadow-xs">
                {initials || 'U'}
              </div>
              <div className="min-w-0">
                <div className="text-xs font-bold text-stone-800 leading-tight group-hover:text-violet-600 transition-colors truncate">
                  {fullName || 'My Account'}
                </div>
                <div className="text-[10px] text-stone-400 font-sans truncate">{user?.email || 'Account'}</div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => {
                logout()
                toast.success('Signed out successfully')
              }}
              aria-label="Sign out"
              className="p-1.5 rounded-xl text-stone-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer active:scale-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
              title="Sign out"
            >
              <svg width={15} height={15} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><polyline points="16 17 21 12 16 7" /><line x1="21" y1="12" x2="9" y2="12" />
              </svg>
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => router.push('/profile')}
            aria-label="Open profile"
            className="w-8 h-8 mx-auto rounded-full bg-violet-600 text-white text-xs font-bold flex items-center justify-center shadow-xs cursor-pointer hover:scale-105 transition-transform"
          >
            {initials?.[0] || 'U'}
          </button>
        )}
      </div>
    </div>
  )

  return (
    <>
      {/* ── Mobile Top Bar (< lg) ── */}
      <div className="lg:hidden fixed top-0 left-0 right-0 z-40 flex items-center justify-between px-3 sm:px-4 pt-[max(0.75rem,env(safe-area-inset-top))] pb-3 bg-[#FAF8F5]/95 backdrop-blur-md border-b border-stone-200 shadow-xs">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open navigation"
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation"
            className="p-2 rounded-xl bg-white border border-stone-200 text-stone-700 shadow-2xs cursor-pointer"
          >
            <MenuIcon size={18} />
          </button>
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-xl bg-stone-900 text-white shadow-xs">
              <span className="font-serif-italic text-sm leading-none">M</span>
            </div>
            <span className="font-extrabold text-base text-stone-900 tracking-tight">
              Meridian <span className="hidden font-serif-italic font-normal text-stone-500 sm:inline">Clarity</span>{isDemoMode && <span className="ml-1.5 rounded-full bg-violet-100 px-1.5 py-0.5 text-[8px] font-extrabold uppercase tracking-wide text-violet-700">Preview</span>}
            </span>
          </div>
        </div>

      </div>

      {/* ── Mobile Slide-Over Drawer ── */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-stone-900/40 backdrop-blur-xs transition-opacity"
            onClick={() => setMobileOpen(false)}
          />
          <div id="mobile-navigation" role="dialog" aria-modal="true" aria-label="Main navigation" className="relative flex-1 flex flex-col max-w-sm w-full bg-[#FAF8F5] shadow-2xl pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]">
            <div className="absolute top-[max(0.75rem,env(safe-area-inset-top))] right-3">
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close navigation"
                className="p-2 rounded-xl text-stone-500 hover:bg-stone-200 cursor-pointer"
              >
                <CloseIcon size={18} />
              </button>
            </div>
            {sidebarContent}
          </div>
        </div>
      )}

      {/* ── Desktop Fixed Sidebar ── */}
      <aside className={`hidden lg:block shrink-0 ${sidebarWidth} transition-all duration-300 h-screen sticky top-0 z-30`}>
        {sidebarContent}
      </aside>

      {/* ── Command Palette (Cmd+K) ── */}
      <CommandPalette open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  )
}
