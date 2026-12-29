import { handleAnchorClick, sectionIds } from '../lib/navigation'

type RequestButtonProps = {
  className?: string
}

/** Ссылка на секцию с формой заявки. */
export default function RequestButton({ className = '' }: RequestButtonProps) {
  return (
    <a
      className={`request-button ${className}`}
      href={`#${sectionIds.request}`}
      onClick={handleAnchorClick}
    >
      <span>Submit a request</span>
    </a>
  )
}
