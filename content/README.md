# Editing the site

Everything published here is a markdown file in this folder. Find the file,
edit it, commit. That is the whole process. You should never need to open a
`.tsx` file to publish.

Or use the forms: sign in at [app.pagescms.org](https://app.pagescms.org) with
GitHub and open this repository. It edits these same files and commits for
you (`.pages.yml` at the repo root describes the forms). A case study's
`context` block has no form; edit that one in the file.

## Where things live

| To do this | Add or edit |
|---|---|
| Publish a Medium post | nothing: publish on Medium, it shows on the homepage within the hour |
| Publish a case study | new file in `case-studies/` |
| Publish a technical note | new file in `notes/` |
| Add a job | new file in `experience/` |
| Add a project | new file in `projects/` |
| Change your name, location, contact links, Medium feed, or turn on the CV button | `site.md` |
| Change the homepage sentences, tagline, or the four stat tiles | `pages/home.md` |
| Rewrite the About block | `pages/about.md` |
| Update "what I'm up to now" | `pages/now.md` |

Two kinds of file live here, and the difference matters:

- **Collections** are folders of files, one per thing. Add as many as you like.
  **The filename becomes the URL**, so name it the way you want the link to
  read, and settle it before you publish. Renaming breaks every link anyone has
  shared.
- **Page copy** is a single file per homepage block (`pages/now.md` is the
  Now block). It holds that block's own words. Not writing; the words the page
  is *made of*.

## Things that will bite you

1. **Dates are `2026-09-02`.** Quoted or not. A day that does not exist
   (`2026-02-30`) fails the build instead of sorting wrong.
2. **A thing that is not ready is absent, not empty.** Delete the file and the
   entry disappears cleanly. Delete a whole folder and its section disappears
   with it. The one switch is `draft: true` on a case study, which keeps a
   piece you are still writing off the site.
3. **Reading times are computed, not written.** They come from the word count
   at 200 words a minute. Only set `readingTime:` when the count lies.
4. **No em dashes.** House style. Use a comma or a colon.

## Frontmatter, by folder

### `case-studies/`

```yaml
---
title: Strangling a live PHP payments monolith
date: "2026-08-30"
summary: One sentence. This is the card text on the homepage.
draft: true       # optional. No card, no page, not in the sitemap.
readingTime: 12   # optional
context:          # the three-cell block under the title, any keys you like
  System: ...
  Scale: ...
  My role: ...
reflection: |     # optional. Renders as "What I'd do differently".
  Free text.
---
```

Inside the body you can drop a diagram:

```jsx
<Diagram caption="Proxy routing between the monolith and the services" />
<Diagram src="/diagrams/routing.svg" caption="Proxy routing" />
```

Without `src` it renders a dashed placeholder captioned with what the diagram
should show. That is on purpose: an undrawn diagram stays visible as a hole in
the piece instead of quietly vanishing, so it gets drawn.

### `notes/`

```yaml
---
title: "Outbox pattern without a framework: 200 lines and a cron"
date: "2026-09-02"
category: system design    # right-hand column on the homepage list
summary: ...               # optional, used for search engines
---
```

### `experience/`

Ordered by the `order:` field, lowest first. The `01-` prefix on the filename
is only there so the folder reads in the same order; it is stripped from
everything else.

```yaml
---
company: OLX Indonesia
role: Engineering Manager, Payments and Monetization
period: 2022 to now        # printed as written, not parsed
order: 1
impact: One line, the result.          # optional, shown on the homepage timeline
summary: What the company does.        # optional, grey line above
scope: "Scope of ownership: ..."       # optional, grey line below
---
```

The body is the main paragraph: what *you* did. It sits with `summary` and
`scope` behind "Details" on the timeline.

### `projects/`

```yaml
---
name: Subscription billing engine
summary: One line.
tags: [java 21, spring boot 3, postgres]   # lowercase
order: 1
link:                                      # optional
  label: github
  href: https://github.com/...
---
```

### `pages/home.md`

`lead` (sans) and `leadSerif` (serif) are the film's two voices. `stats` is
the row of tiles under it: `value` is the figure, `label` where it is from.

### `pages/about.md`

Add `photo: /me.jpg` (a file in `public/`) and `photoAlt:` when you have one.
Until then no photo is shown.

## Adding a photo or a diagram

Put the file in `public/` and reference it with a leading slash:
`public/me.jpg` → `photo: /me.jpg`.
