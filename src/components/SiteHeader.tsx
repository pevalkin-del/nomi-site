import { useCallback, useId, useState } from 'react'
import { createPortal } from 'react-dom'
import logoDark from '../assets/hero/logo-dark.svg'
import logoLight from '../assets/hero/logo-light.svg'
import menuIcon from '../assets/hero/menu.svg'
import RequestButton from './RequestButton'
import MobileMenu from './MobileMenu'
import { useHeaderScroll } from '../lib/useHeaderScroll'
import {
  handleAnchorClick,
  navigationLinks,
  sectionIds,
} from '../lib/navigation'

/** Шапка Hero с раскрываемой навигацией на узких экранах. */
export default function SiteHeader({
  introComplete,
}: {
  introComplete: boolean
}) {
  const [menuOpen, setMenuOpen] = useState(false)
  const menuId = useId()
  const closeMenu = useCallback(() => setMenuOpen(false), [])
  const { shellRef, headerRef, slotRef, hidden, theme } = useHeaderScroll(menuOpen)

  return (
    <>
      <div ref={slotRef} className="site-header-slot" aria-hidden="true" />
      {createPortal(
        <div
          ref={shellRef}
          className="site-header-shell"
          data-site-header
          data-hidden={hidden}
          data-theme={theme}
          inert={hidden || !introComplete}
        >
          <header ref={headerRef} className="site-header">
            <a
              className="site-header__brand"
              href={`#${sectionIds.hero}`}
              onClick={handleAnchorClick}
              aria-label="Nomi — главная"
            >
              <span className="site-header__logo-dark">
                <img src={logoDark} width="131.64" height="50" alt="Nomi" />
              </span>
              <img
                className="site-header__logo-light"
                src={logoLight}
                width="79"
                height="30"
                alt="Nomi"
              />
            </a>
            <nav
              className="site-header__navigation"
              aria-label="Основная навигация"
            >
              {navigationLinks.map(({ label, href }) => (
                <a href={href} key={href} onClick={handleAnchorClick}>
                  {label}
                </a>
              ))}
            </nav>
            <RequestButton className="site-header__request" />
            <button
              type="button"
              className="site-header__toggle"
              aria-label={menuOpen ? 'Закрыть меню' : 'Открыть меню'}
              aria-expanded={menuOpen}
              aria-controls={menuId}
              aria-haspopup="dialog"
              onClick={() => setMenuOpen(!menuOpen)}
            >
              <img src={menuIcon} width="16" height="16" alt="" />
            </button>
          </header>
        </div>,
        document.body,
      )}
      {menuOpen &&
        createPortal(
          <MobileMenu id={menuId} onClose={closeMenu} />,
          document.body,
        )}
    </>
  )
}
