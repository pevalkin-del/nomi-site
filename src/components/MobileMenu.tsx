import { Fragment, useEffect, useRef } from 'react'
import logo from '../assets/menu/logo.svg'
import closeIcon from '../assets/menu/close.svg'
import dividerMobile from '../assets/menu/divider-mobile.svg'
import dividerTablet from '../assets/menu/divider-tablet.svg'
import {
  isPlainNavigation,
  navigationLinks,
  scrollToAnchor,
  sectionIds,
} from '../lib/navigation'

type MobileMenuProps = {
  id: string
  onClose: () => void
}

function menuDuration(styles: CSSStyleDeclaration) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return 0
  // Сборщик может нормализовать 240ms в .24s.
  const value = styles.getPropertyValue('--menu-duration').trim()
  return parseFloat(value) * (value.endsWith('ms') ? 1 : 1000)
}

function MenuDivider() {
  return (
    <picture className="mobile-menu__divider" aria-hidden="true">
      <source media="(min-width: 700px)" srcSet={dividerTablet} />
      <img src={dividerMobile} alt="" />
    </picture>
  )
}

/** Полноэкранное меню по планшетному и мобильному макетам. */
export default function MobileMenu({ id, onClose }: MobileMenuProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const animationRef = useRef<Animation | null>(null)
  const closingRef = useRef(false)

  useEffect(() => {
    const dialog = dialogRef.current!
    const body = document.body
    const scrollX = window.scrollX
    const scrollY = window.scrollY
    const saved = {
      position: body.style.position,
      top: body.style.top,
      left: body.style.left,
      width: body.style.width,
      overflow: body.style.overflow,
      paddingRight: body.style.paddingRight,
    }
    const scrollbar = window.innerWidth - document.documentElement.clientWidth
    const padding = parseFloat(getComputedStyle(body).paddingRight)
    Object.assign(body.style, {
      position: 'fixed',
      top: `-${scrollY}px`,
      left: `-${scrollX}px`,
      width: '100%',
      overflow: 'hidden',
      paddingRight: `${padding + scrollbar}px`,
    })
    dialog.showModal()
    const styles = getComputedStyle(dialog)
    const duration = menuDuration(styles)
    animationRef.current = dialog.animate(
      [
        { opacity: 0, transform: 'translateY(calc(-1 * var(--spacing-20)))' },
        { opacity: 1, transform: 'translateY(0)' },
      ],
      { duration, easing: 'ease-out' },
    )
    const desktop = window.matchMedia('(min-width: 1280px)')
    const closeOnDesktop = () => {
      if (desktop.matches) onClose()
    }
    desktop.addEventListener('change', closeOnDesktop)
    closeOnDesktop()
    return () => {
      desktop.removeEventListener('change', closeOnDesktop)
      animationRef.current?.cancel()
      dialog.close()
      Object.assign(body.style, saved)
      window.scrollTo({ left: scrollX, top: scrollY, behavior: 'instant' })
    }
  }, [onClose])

  function close(href?: string) {
    if (closingRef.current) return
    closingRef.current = true
    const dialog = dialogRef.current!
    const styles = getComputedStyle(dialog)
    const from = { opacity: styles.opacity, transform: styles.transform }
    const duration = menuDuration(styles)
    animationRef.current?.cancel()
    const animation = dialog.animate(
      [
        from,
        { opacity: 0, transform: 'translateY(calc(-1 * var(--spacing-20)))' },
      ],
      { duration, easing: 'ease-in', fill: 'forwards' },
    )
    animationRef.current = animation
    animation.finished
      .then(() => {
        onClose()
        // После размонтирования и восстановления фоновой прокрутки.
        if (href) requestAnimationFrame(() => scrollToAnchor(href))
      })
      .catch(() => {
        /* Размонтирование отменяет текущую анимацию. */
      })
  }

  return (
    <dialog
      id={id}
      ref={dialogRef}
      className="mobile-menu"
      aria-label="Меню сайта"
      onCancel={(event) => {
        event.preventDefault()
        close()
      }}
    >
      <div className="mobile-menu__header">
        <a
          href={`#${sectionIds.hero}`}
          aria-label="Nomi — главная"
          onClick={(event) => {
            if (!isPlainNavigation(event)) return
            event.preventDefault()
            close(event.currentTarget.hash)
          }}
        >
          <img src={logo} width="79" height="30.0001" alt="Nomi" />
        </a>
        <button
          type="button"
          className="site-header__toggle mobile-menu__close"
          aria-label="Закрыть меню"
          autoFocus
          onClick={() => close()}
        >
          <img src={closeIcon} width="16" height="16" alt="" />
        </button>
      </div>
      <nav className="mobile-menu__navigation" aria-label="Мобильная навигация">
        <MenuDivider />
        {navigationLinks.map(({ label, href }) => (
          <Fragment key={href}>
            <a
              href={href}
              onClick={(event) => {
                if (!isPlainNavigation(event)) return
                event.preventDefault()
                close(href)
              }}
            >
              <span>{label}</span>
            </a>
            <MenuDivider />
          </Fragment>
        ))}
      </nav>
    </dialog>
  )
}
