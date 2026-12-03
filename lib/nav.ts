/**
 * The nav items, in order, and which URLs each of them owns.
 *
 * The homepage is the whole pitch on one page, so every item is an anchor
 * into it. From a detail page the same link goes home and lands on the
 * section. `owns` says which detail pages belong to a section, so the nav
 * can mark it while you read one: a case study is Work, a note is Writing.
 */
export type NavItem = {
  href: string
  label: string
  /** Path prefixes that mark this item active. */
  owns?: string[]
}

export const nav: NavItem[] = [
  { href: '/#work', label: 'Work', owns: ['/creation'] },
  { href: '/#experience', label: 'Experience' },
  { href: '/#writing', label: 'Writing', owns: ['/notes'] },
  { href: '/#about', label: 'About' },
  { href: '/#contact', label: 'Contact' },
]

/**
 * Which nav item `pathname` belongs to, or `null` (the homepage, where the
 * items are anchors and none is "the current page"). Matching is by path
 * segment, so `/notes` can never accidentally claim a future `/notebooks`.
 */
export function activeHref(pathname: string): string | null {
  const owner = nav.find((item) =>
    (item.owns ?? []).some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`))
  )
  return owner?.href ?? null
}
