# dsapoetra.com

A personal portfolio, half Angel and half Demon. The homepage is the whole
pitch on one page: a scroll-driven film (an angel and a demon fight, then
fuse into one human), then proof in numbers, selected work, experience,
projects, writing (Medium posts from the RSS feed, plus on-site notes),
about and now, and contact. Case studies and technical notes keep their own
pages.

Next.js App Router, no database, no admin route. Content can also be edited
through [Pages CMS](https://app.pagescms.org), a hosted form editor that
commits to this repo (`.pages.yml`). Every page is static;
the homepage re-reads the Medium feed at most once an hour.

**Everything published here is a markdown file in [`content/`](content/).**
You edit a file, commit it, and it is live. You should never need to open a
`.tsx` file to publish. Start at [`content/README.md`](content/README.md).

## Running it

```bash
npm install
npm run dev      # http://localhost:3000
```

| Command | |
|---|---|
| `npm run dev` | development server |
| `npm run build` | production build, and the content check |
| `npm start` | serve the production build |
| `npm test` | unit tests |
| `npm run lint` | eslint |

There are no environment variables and nothing to configure. `npm install &&
npm run build` is the whole deployment.

## Publishing

| To do this | Edit |
|---|---|
| Publish a Medium post | nothing: publish on Medium, it appears within the hour |
| Publish a case study | new file in `content/case-studies/` |
| Publish a technical note | new file in `content/notes/` |
| Add a job or a project | new file in `content/experience/` or `content/projects/` |
| Change your name, location, contact links, Medium feed, CV button | `content/site.md` |
| Change a page's own words | the matching file in `content/pages/` |
| Update "what I'm up to now" | `content/pages/now.md` |

Full frontmatter reference, and the five things that will bite you, are in
[`content/README.md`](content/README.md).

**The build is the proofreader.** Every file is validated against a schema as
it is read, and a bad date or a missing title fails the build with the
filename and the field, rather than rendering a broken page. If `npm run build`
passes, the content is well-formed.

## How it fits together

```
content/          every word on the site
app/              one folder per route
components/       header, footer, markdown renderer, theme switch, side card
lib/content/      read markdown -> validate -> typed objects
lib/medium.ts     read the Medium RSS feed into posts
lib/nav.ts        the nav items and which URLs each owns
lib/theme.ts      the Angel/Demon switch's shared logic
docs/DESIGN.md    tokens, theme toggle, cards, how to add content
```

Routes: `/`, `/creation/<case-study>`, `/notes/<note>`. The nav items are
anchors into the homepage (`/#work`, `/#experience`, `/#writing`, `/#about`,
`/#contact`). The old section pages (`/creation`, `/about`, `/now`, `/work`,
`/writing`) redirect permanently to their anchor (`next.config.ts`).

The section is called **Work**, but case studies keep their `/creation/...`
URLs so shared links do not break. `lib/nav.ts` marks **Work** in the nav
while you read a case study and **Writing** while you read a note.

To add a CV: put the file at `public/cv.pdf` and set `cv: true` in
`content/site.md`. The Contact section then shows "Download CV".

### Three things worth knowing before you change the code

1. **A missing collection is an empty section; a missing page file is a broken
   build.** `readCollection` returns `[]` for a directory that is not there, so
   deleting a folder cleanly removes its section. `readDoc` throws. The two are
   different on purpose: a typo'd page filename must fail rather than render
   blank.

2. **Colour comes from a token, never a literal.** Every theme token in
   `app/globals.css` has an Angel and a Demon value; a hex typed inline will
   look right in one theme and wrong in the other.

3. **A Medium outage hides the posts, never breaks the page.** If the feed
   cannot be fetched the homepage section simply does not render.

## Design

`docs/DESIGN.md` explains the Angel/Demon tokens, the theme toggle, the card
language, and how to add a Medium post or a project.

The theme follows the system until the visitor picks a side with the
halo/horns button in the header (Angel = light, Demon = dark). The choice is
remembered per browser and applied before first paint, so there is no flash
of the wrong side.
