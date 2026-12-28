'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Menu, X } from 'lucide-react'
import { LOCATION, isActivePath, navItems } from '@/lib/nav'
import { CopyEmailButton } from '@/components/copy-email'
import { EmailLink } from '@/components/email-link'
import { LogoMark } from '@/components/logo-mark'
import { SocialIcons } from '@/components/social-icons'
import { ThemeToggle } from '@/components/theme-toggle'
import { cn } from '@/lib/utils'

function NavLinks({ inline = false, onNavigate }: { inline?: boolean; onNavigate?: () => void }) {
  const pathname = usePathname()
  const linkClass = inline ? 'tablet-nav-link' : 'nav-link'

  return (
    <ul className={inline ? 'tablet-nav-list' : 'nav-list'}>
      {navItems.map(({ href, label, icon: Icon }) => {
        const active = isActivePath(pathname, href)

        return (
          <li key={href}>
            <Link href={href} onClick={onNavigate} aria-current={active ? 'page' : undefined}
              className={cn(linkClass, active && `${linkClass}--active`)}
            >
              {!inline && <Icon className="nav-icon" strokeWidth={1.45} aria-hidden />}
              {label}
            </Link>
          </li>
        )
      })}
    </ul>
  )
}

function Brand() {
  return (
    <Link href="/" className="brand-link">
      <LogoMark className="logo-mark" />
      <span>volkan öztürk</span>
    </Link>
  )
}

export function SiteShell({ children, shelf }: { children: React.ReactNode, shelf: React.ReactNode }) {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const toggleRef = useRef<HTMLButtonElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false)
        toggleRef.current?.focus()
      }
    }
    const tablet = window.matchMedia('(min-width: 768px)')
    const onLayoutChange = () => { if (tablet.matches) setOpen(false) }
    document.addEventListener('keydown', onKey)
    tablet.addEventListener('change', onLayoutChange)
    return () => {
      document.removeEventListener('keydown', onKey)
      tablet.removeEventListener('change', onLayoutChange)
    }
  }, [open])

  useEffect(() => {
    if (open) panelRef.current?.querySelector('a')?.focus()
  }, [open])

  // Also close the disclosure on browser history navigation.
  // eslint-disable-next-line react-hooks/set-state-in-effect -- intentional reset on route change.
  useEffect(() => setOpen(false), [pathname])

  return (
    <>
      <noscript>
        <style>{'.menu-toggle,.theme-toggle,.copy-btn{display:none!important}@media(max-width:767px){.mobile-menu-panel[hidden]{display:block!important}}'}</style>
      </noscript>
      <a href="#main-content" className="skip-link">Skip to content</a>
      <div className="site-shell">
        <aside className="sidebar" aria-label="Site sidebar">
          <div className="identity">
            <Brand />
            <p className="identity-role">Senior Java Developer</p>
            <p className="identity-domain">volkanozturk.dev</p>
          </div>
          <nav className="sidebar-nav" aria-label="Main"><NavLinks /></nav>
          {shelf}
          <div className="sidebar-footer">
            <p className="sidebar-location">{LOCATION}</p>
            <div className="email-row"><EmailLink /><CopyEmailButton compact /></div>
            <div className="sidebar-utilities"><SocialIcons /><ThemeToggle /></div>
          </div>
        </aside>

        <div className="site-content">
          <header className="top-header">
            <div className="top-header-bar">
              <Brand />
              <nav className="tablet-nav" aria-label="Main"><NavLinks inline /></nav>
              <div className="top-header-actions">
                <ThemeToggle />
                <button ref={toggleRef} type="button" className="menu-toggle"
                  aria-expanded={open} aria-controls="site-menu"
                  aria-label={open ? 'Close menu' : 'Open menu'}
                  onClick={() => setOpen(value => !value)}
                >
                  {open ? <X strokeWidth={1.75} aria-hidden /> : <Menu strokeWidth={1.75} aria-hidden />}
                </button>
              </div>
            </div>
            <div id="site-menu" ref={panelRef} className="mobile-menu-panel" hidden={!open}>
              <nav aria-label="Main"><NavLinks onNavigate={() => setOpen(false)} /></nav>
              <div className="mobile-menu-meta">
                <p className="sidebar-location">{LOCATION}</p>
                <div className="email-row"><EmailLink /></div>
                <SocialIcons className="mobile-social-list" />
              </div>
            </div>
          </header>
          {children}
        </div>
      </div>
    </>
  )
}
