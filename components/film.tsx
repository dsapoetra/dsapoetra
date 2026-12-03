'use client'

import Link from 'next/link'
import { useEffect, useRef } from 'react'

// Must match the files in public/frames/{desktop,mobile} (scripts/slice-frames.sh). lib/frames.test.ts checks it.
const FRAMES = 192
// Frames that play on their own after load, so the page moves before anyone scrolls.
// Short enough that the two have not yet reached the name when it stops.
const INTRO = 14
const src = (set: string, i: number) => `/frames/${set}/f_${String(i + 1).padStart(4, '0')}.webp`

type Card = { label: string; href: string }

/**
 * The opening film: an angel and a demon fight, fuse, and one human is left
 * standing. Scroll position picks which frame is drawn, and the three text
 * moments fade in and out against it.
 *
 * Without JS or with reduced motion the section stays one screen tall and
 * shows the first frame with all the text at once, so nothing is lost.
 */
export default function Film({
  name,
  tagline,
  angel,
  demon,
  cards,
}: {
  name: string
  tagline?: string
  angel: string
  demon: string
  cards: Card[]
}) {
  const secRef = useRef<HTMLElement>(null)
  const cvRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const sec = secRef.current
    const cv = cvRef.current
    const ctx = cv?.getContext('2d')
    if (!sec || !cv || !ctx || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const set = window.matchMedia('(max-width: 720px)').matches ? 'mobile' : 'desktop'
    const imgs: HTMLImageElement[] = []
    const ready = new Uint8Array(FRAMES)
    const moments = Array.from(sec.querySelectorAll<HTMLElement>('[data-from]'))
    const cue = sec.querySelector<HTMLElement>('.film__cue')
    const chapters = Array.from(sec.querySelectorAll<HTMLElement>('.film__chapters li'))
    const bar = sec.querySelector<HTMLElement>('.film__bar')
    let introLoaded = 0
    let t0 = 0
    let cur = 0
    let drawn = -1
    let blend = 0
    let dirty = true
    let raf = 0

    const load = (i: number) => {
      if (imgs[i]) return
      const im = (imgs[i] = new Image())
      // A frame that fails to load still counts toward the intro, so one bad file cannot hold it back.
      const settled = () => {
        if (i <= INTRO && ++introLoaded > INTRO) t0 = performance.now()
      }
      im.onerror = settled
      im.src = src(set, i)
      // Decoded off the main thread before it counts as ready, so the first pass through the film does not stutter.
      im.decode().then(() => {
        ready[i] = 1
        dirty = true
        settled()
      }, settled)
    }
    // The intro frames first, then the rest coarse to fine, so the film can be scrubbed before everything has arrived.
    for (let i = 0; i <= INTRO; i++) load(i)
    for (const step of [8, 4, 2, 1]) for (let i = 0; i < FRAMES; i += step) load(i)

    const nearest = (i: number) => {
      for (let d = 0; d < FRAMES; d++) {
        if (i - d >= 0 && ready[i - d]) return i - d
        if (i + d < FRAMES && ready[i + d]) return i + d
      }
      return -1
    }

    const size = () => {
      const r = Math.min(window.devicePixelRatio || 1, 2)
      cv.width = cv.clientWidth * r
      cv.height = cv.clientHeight * r
      dirty = true
    }

    const draw = (im: HTMLImageElement, alpha: number) => {
      const s = Math.max(cv.width / im.width, cv.height / im.height) // cover
      const w = im.width * s
      const h = im.height * s
      ctx.globalAlpha = alpha
      ctx.drawImage(im, (cv.width - w) / 2, (cv.height - h) / 2, w, h)
    }

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick)
      const travel = sec.offsetHeight - window.innerHeight
      const p = Math.min(1, Math.max(0, -sec.getBoundingClientRect().top / travel))
      const k = t0 ? Math.min(1, (now - t0) / 1200) : 0
      const intro = INTRO * (1 - (1 - k) ** 3)
      const target = intro + p * (FRAMES - 1 - intro)
      cur += (target - cur) * 0.12 // ease toward the target so the film glides instead of stepping
      if (Math.abs(target - cur) < 0.01) cur = target

      // Two frames, cross-faded by how far the film is between them: a scroll
      // that lands between frames shows a blend instead of snapping to one.
      const lo = Math.floor(cur)
      const mix = ready[lo] && ready[lo + 1] ? cur - lo : 0
      const i = ready[lo] ? lo : nearest(lo)
      if (i >= 0 && (i !== drawn || mix !== blend || dirty)) {
        draw(imgs[i], 1)
        if (mix > 0) draw(imgs[lo + 1], mix)
        drawn = i
        blend = mix
        dirty = false
      }

      const f = cur / (FRAMES - 1)
      for (const m of moments) {
        const o = Math.min(
          1,
          Math.max(0, (f - Number(m.dataset.from)) / 0.05),
          Math.max(0, (Number(m.dataset.to) - f) / 0.05)
        )
        m.style.opacity = String(o)
        m.style.visibility = o < 0.01 ? 'hidden' : 'visible' // keeps hidden links out of the tab order
      }
      if (cue) cue.style.opacity = String(Math.max(0, 1 - p * 30))
      chapters.forEach((c, n) => c.classList.toggle('is-on', Math.min(2, Math.floor(f * 3)) === n))
      if (bar) bar.style.transform = `scaleX(${f})`
    }

    sec.classList.add('film--on')
    size()
    window.addEventListener('resize', size)
    // Run the loop only while the film is on screen.
    const io = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf)
      if (e.isIntersecting) raf = requestAnimationFrame(tick)
    })
    io.observe(sec)
    return () => {
      io.disconnect()
      window.removeEventListener('resize', size)
      cancelAnimationFrame(raf)
      sec.classList.remove('film--on')
      for (const m of moments) m.removeAttribute('style')
    }
  }, [])

  return (
    <section className="film side-demon" ref={secRef} aria-labelledby="hero-name">
      <div className="film__stage">
        <picture>
          <source media="(max-width: 720px)" srcSet={src('mobile', 0)} />
          <img src={src('desktop', 0)} alt="" fetchPriority="high" />
        </picture>
        <canvas ref={cvRef} aria-hidden="true" />
        <div className="film__text">
          {/* The fight: the name holds the empty ground between the two. */}
          <div className="film__m film__m--name" data-from="-1" data-to="0.24">
            <h1 id="hero-name" className="film__name">
              {name}
            </h1>
            {tagline && <p className="film__tagline">{tagline}</p>}
          </div>
          {/* The fusion happens in the centre, so each life speaks from its own side. */}
          <div className="film__m film__m--sides" data-from="0.42" data-to="0.68">
            <p className="film__angel">{angel}</p>
            <p className="film__demon">{demon}</p>
          </div>
          {/* The human. */}
          <div className="film__m film__m--end" data-from="0.76" data-to="2">
            <p className="film__line">Leads the team. Still reads the diff.</p>
            <div className="film__links">
              {cards.map((card) => (
                <Link key={card.href} href={card.href} className="film__link">
                  {card.label} <span aria-hidden="true">→</span>
                </Link>
              ))}
            </div>
          </div>
        </div>
        <span className="film__cue label" aria-hidden="true">
          Scroll
        </span>
        <ol className="film__chapters label" aria-hidden="true">
          <li>01 Fight</li>
          <li>02 Fuse</li>
          <li>03 Human</li>
        </ol>
        <span className="film__bar" aria-hidden="true" />
      </div>
    </section>
  )
}
