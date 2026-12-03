import Link from 'next/link'
import type { Site } from '@/lib/content'

/**
 * Location on the left, one call to action on the right, one hairline above.
 * The addresses themselves live in the homepage's Contact section.
 */
export default function SiteFooter({ site }: { site: Site }) {
  return (
    <footer className="site-footer">
      <span>{site.location}</span>
      <Link href="/#contact">
        Get in touch <span aria-hidden="true">→</span>
      </Link>
    </footer>
  )
}
