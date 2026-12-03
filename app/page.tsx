import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import Film from '@/components/film'
import Markdown from '@/components/markdown'
import SideCard from '@/components/side-card'
import {
  loadAbout,
  loadCaseStudies,
  loadExperience,
  loadHome,
  loadNotes,
  loadNow,
  loadProjects,
  loadSite,
} from '@/lib/content'
import { longDate } from '@/lib/content/dates'
import { loadMediumPosts } from '@/lib/medium'

// Re-read the Medium feed at most once an hour, so a new post appears without
// a deploy. Must be a literal: Next reads it statically.
export const revalidate = 3600

export const metadata: Metadata = { alternates: { canonical: '/' } }

/*
 * The whole pitch on one page. Each section carries the id the nav anchors
 * to (lib/nav.ts); long-form pieces keep their own pages and are linked from
 * here.
 */
export default async function HomePage() {
  const [home, site, about, now, experience, caseStudies, projects, notes] = await Promise.all([
    loadHome(),
    loadSite(),
    loadAbout(),
    loadNow(),
    loadExperience(),
    loadCaseStudies(),
    loadProjects(),
    loadNotes(),
  ])
  // The feed carries ten; the homepage shows four. Technical and engineering
  // management posts (the Demon side, see lib/medium.ts) come first, newest
  // first within each side.
  const posts = (await loadMediumPosts(site.medium))
    .sort((a, b) =>
      a.side === b.side ? b.date.localeCompare(a.date) : a.side === 'demon' ? -1 : 1
    )
    .slice(0, 4)

  return (
    <main className="home">
      <Film
        name={site.name}
        tagline={home.tagline}
        angel={home.leadSerif}
        demon={home.lead}
      />

      {home.stats.length > 0 && (
        <section id="proof" className="home__section wrap wrap--home" aria-labelledby="proof-heading">
          <h2 id="proof-heading" className="label">
            Proof in numbers
          </h2>
          <dl className="context context--stats">
            {home.stats.map((stat) => (
              <div key={stat.value}>
                <dt>{stat.label}</dt>
                <dd>{stat.value}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      {caseStudies.length > 0 && (
        <section id="work" className="home__section wrap wrap--home" aria-labelledby="work-heading">
          <h2 id="work-heading" className="label">
            Selected work
          </h2>
          <div className="side-cards">
            {caseStudies.map((study) => (
              <SideCard
                key={study.slug}
                side="demon"
                title={study.title}
                meta={`${study.minutes} min read`}
                body={study.summary}
                href={`/creation/${study.slug}`}
                cta="Read the case study"
              />
            ))}
          </div>
        </section>
      )}

      {experience.length > 0 && (
        <section
          id="experience"
          className="home__section wrap wrap--home"
          aria-labelledby="experience-heading"
        >
          <h2 id="experience-heading" className="label">
            Experience
          </h2>
          <div className="stack">
            {experience.map((role) => (
              <article key={role.slug} className="role">
                <span className="role__period">{role.period}</span>
                <div className="role__head">
                  <strong className="role__company">{role.company}</strong>
                  <span className="role__title">{role.role}</span>
                </div>
                {role.impact && <p>{role.impact}</p>}
                {/* The full account stays one click away, so the timeline can be short. */}
                {(role.summary || role.body || role.scope) && (
                  <details className="role__more">
                    <summary>
                      Details<span className="sr-only">: {role.company}</span>
                    </summary>
                    {role.summary && <p className="role__summary">{role.summary}</p>}
                    {role.body && (
                      <div className="prose">
                        <Markdown source={role.body} />
                      </div>
                    )}
                    {role.scope && <p className="role__scope">{role.scope}</p>}
                  </details>
                )}
              </article>
            ))}
          </div>
        </section>
      )}

      {projects.length > 0 && (
        <section
          id="projects"
          className="home__section wrap wrap--home"
          aria-labelledby="projects-heading"
        >
          <h2 id="projects-heading" className="label">
            Projects
          </h2>
          <div className="side-cards">
            {projects.map((project) => (
              <SideCard
                key={project.slug}
                side="demon"
                title={project.name}
                body={project.summary}
                tags={project.tags}
                href={project.link?.href}
                cta={project.link && `View on ${project.link.label}`}
              />
            ))}
          </div>
        </section>
      )}

      {(posts.length > 0 || notes.length > 0) && (
        <section
          id="writing"
          className="home__section wrap wrap--home"
          aria-labelledby="writing-heading"
        >
          <h2 id="writing-heading" className="label">
            Writing
          </h2>
          {posts.length > 0 && site.medium && (
            <>
              <div className="side-cards">
                {posts.map((post) => (
                  <SideCard
                    key={post.href}
                    side={post.side}
                    title={post.title}
                    meta={longDate(post.date)}
                    body={post.excerpt}
                    href={post.href}
                    cta="Read on Medium"
                  />
                ))}
              </div>
              <a
                className="home__more"
                href={site.medium.replace('/feed/', '/')}
                target="_blank"
                rel="noopener"
              >
                Everything on Medium <span aria-hidden="true">↗</span>
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            </>
          )}
          {notes.length > 0 && (
            <>
              <h3 className="label">Technical notes</h3>
              <div className="stack">
                {notes.map((note) => (
                  <Link key={note.slug} href={`/notes/${note.slug}`} className="note-row">
                    <span className="note-row__date">{note.date}</span>
                    <span>{note.title}</span>
                    <span className="note-row__category">{note.category}</span>
                  </Link>
                ))}
              </div>
            </>
          )}
        </section>
      )}

      <section id="about" className="home__pair wrap wrap--home" aria-label="About and Now">
        <div className="home__section">
          <h2 className="label">About</h2>
          {about.photo && (
            <Image
              className="about__photo"
              src={about.photo}
              alt={about.photoAlt ?? ''}
              width={96}
              height={120}
            />
          )}
          <div className="prose">
            <Markdown source={about.body} />
          </div>
        </div>
        <div className="home__section">
          <h2 className="label">Now</h2>
          <p className="now__lead">{now.lead}</p>
          {now.body && (
            <div className="prose">
              <Markdown source={now.body} />
            </div>
          )}
          <p className="mono">
            Updated <time dateTime={now.updated}>{longDate(now.updated)}</time>
          </p>
        </div>
      </section>

      <section
        id="contact"
        className="home__section wrap wrap--home"
        aria-labelledby="contact-heading"
      >
        <h2 id="contact-heading" className="label">
          Contact
        </h2>
        <ul className="contact">
          {site.links.map((link) => (
            <li key={link.href}>
              {link.href.startsWith('http') ? (
                <a href={link.href} target="_blank" rel="noopener">
                  {link.label} <span aria-hidden="true">↗</span>
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              ) : (
                <a href={link.href}>{link.label}</a>
              )}
            </li>
          ))}
        </ul>
        <p className="contact__place">{site.location}</p>
        {site.cv && (
          <a className="btn" href="/cv.pdf" download>
            Download CV
          </a>
        )}
      </section>
    </main>
  )
}
