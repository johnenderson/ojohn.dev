# Development

Development notes for `ojohn.dev`.

## Requirements

- Node 22, preferably via `nvm`
- Yarn 1.x

```bash
nvm install 22.22.2
nvm use 22.22.2

npm install -g yarn
yarn install
yarn dev
```

The site runs at `http://localhost:3000`.

## Environment variables

Copy `.env.example` to `.env.local` and fill in the values. All variables are
server-only (never exposed to the client). Every integration **degrades
gracefully**: if a variable is missing, the related widget simply doesn't
render — the app keeps working.

| Variable                   | Required | Used by                                                                                       |
| -------------------------- | -------- | --------------------------------------------------------------------------------------------- |
| `MUSIC_PROVIDER`           | optional | `spotify` (default) or `lastfm` for `/now`, navbar, status                                    |
| `SPOTIFY_CLIENT_ID`        | yes\*    | Spotify app (music on `/now`)                                                                 |
| `SPOTIFY_CLIENT_SECRET`    | yes\*    | Spotify app (music on `/now`)                                                                 |
| `SPOTIFY_REFRESH_TOKEN`    | yes\*    | User token from `yarn spotify:auth` (now playing, recents, top artists, podcasts, audiobooks) |
| `SPOTIFY_PROFILE_URL`      | optional | "Ver no Spotify" link on `/now`                                                               |
| `SPOTIFY_AUTH_PORT`        | optional | Local port for `yarn spotify:auth` (defaults to `8888`)                                       |
| `LASTFM_USERNAME`          | optional | Only with `MUSIC_PROVIDER=lastfm` (defaults to `johnenderson`)                                |
| `LASTFM_API_KEY`           | optional | Only with `MUSIC_PROVIDER=lastfm` (requires Last.fm Pro)                                      |
| `GITHUB_TOKEN`             | yes\*    | "Pulso de dev" card (GitHub contributions)                                                    |
| `GITHUB_USERNAME`          | optional | GitHub user (defaults to `johnenderson`)                                                      |
| `GITHUB_DEBUG`             | optional | `true` to log GitHub fetch diagnostics                                                        |
| `UPSTASH_REDIS_REST_URL`   | optional | Cache (`/now`) + article likes (see `docs/article-likes.md`)                                  |
| `UPSTASH_REDIS_REST_TOKEN` | optional | Cache (`/now`) + article likes                                                                |

\* Required only for that specific widget. A classic `GITHUB_TOKEN` with the
`read:user` scope is enough for public contributions. The GitHub card only ever
reads public activity (`events/public`), so it never exposes private repos.

`yarn spotify:auth` opens the Spotify consent screen and prints the refresh
token in your terminal (keep it out of logs and commits). It requests
`user-read-currently-playing`, `user-read-recently-played`, `user-top-read`,
`user-library-read` and `user-read-playback-position`; run it again whenever
that list changes. The Spotify app needs the redirect URI
`http://127.0.0.1:8888/callback` (or the port in `SPOTIFY_AUTH_PORT`).

After changing `.env.local`, restart the dev server (Next reads env at boot).

Build and test variables. They don't go in `.env.local`:

| Variable                 | Where                       | Purpose                                                                                                               |
| ------------------------ | --------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| `CYPRESS_INSTALL_BINARY` | Vercel project (`0`)        | Skips the Cypress binary download on `yarn install`; deploys never run Cypress (see "E2E Tests")                      |
| `E2E_ERROR_ROUTE`        | `yarn e2e:serve` only (`1`) | Turns on `/error-test` in the production build for the E2E tests (see "Development-only Routes"); never set on Vercel |

## Commands

| Command               | Description                                    |
| --------------------- | ---------------------------------------------- |
| `yarn dev`            | Start the development server                   |
| `yarn build`          | Build the production site                      |
| `yarn start`          | Start the production server after `yarn build` |
| `yarn lint`           | Run ESLint against `app` and `src`             |
| `yarn typecheck`      | Run TypeScript checks (app and Cypress specs)  |
| `yarn prettier:check` | Check formatting                               |
| `yarn prettier:fix`   | Format supported files                         |
| `yarn spotify:auth`   | Generate `SPOTIFY_REFRESH_TOKEN`               |
| `yarn e2e:serve`      | Start the production build for the E2E tests   |
| `yarn e2e`            | Run the Cypress E2E tests headless             |
| `yarn e2e:open`       | Open the Cypress app to run and debug tests    |

`yarn build` uses `next/font` and may need network access to download Geist
fonts from Google Fonts.

## Project Structure

```text
.
├── app/                # Next.js App Router routes and providers
│   ├── blog/           # Article index and pages generated from content
│   ├── og/             # Dynamic Open Graph image routes (articles + site pages)
│   ├── og-preview/     # Dev-only OG image preview (404 in production)
│   ├── error-test/     # Error boundary preview (dev; E2E via E2E_ERROR_ROUTE)
│   ├── rss.xml/        # RSS route handler
│   ├── me/             # About page
│   └── writings/       # Article index
├── content/            # Article content and metadata
├── cypress/            # E2E tests (see "E2E Tests")
│   ├── e2e/            # Specs, one per subject
│   └── support/        # Custom commands and shared selectors
├── src/
│   ├── base/           # Shared UI, article, hooks, and graph components
│   ├── features/       # Page/domain-specific features
│   │   ├── articles/   # Article list components and content loaders
│   │   └── home/       # Home-specific components
│   ├── lib/            # Shared helpers and integrations
│   └── types/          # Shared TypeScript types
├── public/             # Static assets
└── styles/             # Global CSS and syntax highlighting styles
```

## Adding Content

Each article lives inside a topic and locale folder:

```text
content/<topic>/
├── en/
│   └── article-slug.mdx
└── pt-BR/
    └── slug-do-artigo.mdx
```

Example article:

```mdx
---
title: 'Article title'
description: 'Short description'
date: '2026-01-05'
tags: ['example', 'nextjs', 'performance']
coverImage:
  src: '/article-slug/cover.jpg'
  width: '640'
  height: '425'
  alt: 'Cover image description'
  authorHref: ''
  authorName: ''
---

Article body.
```

The article body goes below the frontmatter. Headings receive IDs through the MDX
pipeline and are used by the article table of contents.

Article imports are generated from the `content` folder by:

```bash
yarn content:sync
```

`yarn dev`, `yarn build`, `yarn lint`, and `yarn typecheck` run this automatically.
Keeping generated raw MDX imports in the module graph lets Next.js and
Turbopack handle local HMR for article edits without custom polling or
development-only API endpoints.

## MDX Components

The MDX renderer supports:

- GitHub Flavored Markdown tables and lists via `remark-gfm`
- Syntax highlighting via Shiki
- `<Admonition>`, `<Info>`, `<Note>`, `<Tip>`, `<Warning>`, and `<Danger>`
- `<Image>` (article body images — see below)
- `<PostAndDate>`
- `<SideBySideImages>`
- `<SideBySideVideos>`
- `<SmoothRender>` (applied automatically by the article renderer)
- `<TweetEmbed>`
- `<Venn>`

Example:

```mdx
Intro paragraph.

<Info>A callout.</Info>
```

### Images

Use `<Image>` for images in the article body. Only `src` is required — the
component reads the file from `public/` to derive its dimensions and blur
placeholder automatically, fills the column width, and preserves the original
aspect ratio. `alt` and `caption` are optional; `priority` opts the image into
eager loading (use it only for an above-the-fold image).

```mdx
<Image
  src="/article-slug/photo.jpg"
  alt="Description"
  caption="Optional caption"
/>
```

## E2E Tests

End-to-end tests use [Cypress](https://www.cypress.io) with
[`cypress-real-events`](https://github.com/dmtrKovalenko/cypress-real-events),
always in Chrome. They run against the production build, not `yarn dev`, and
are not part of the pre-commit hook (only their types are checked there).

### Prerequisites (WSL2 / Ubuntu 24.04)

Cypress needs a few system libraries and Google Chrome installed on the Linux
side (the Windows Chrome is not visible from WSL):

```bash
sudo apt-get install libgbm-dev libnotify-dev libxss1 xvfb
wget https://dl.google.com/linux/direct/google-chrome-stable_current_amd64.deb
sudo apt install ./google-chrome-stable_current_amd64.deb
```

`yarn install` downloads the Cypress binary to `~/.cache/Cypress`. Set
`CYPRESS_INSTALL_BINARY=0` in the Vercel project's environment variables so
deploys skip that download (the build never runs Cypress; `yarn typecheck` only
needs its types). `yarn e2e:open` opens a window through WSLg.

The WSL clock must be stable: Cypress timeouts use the wall clock, and a clock
that jumps makes tests fail at random (negative durations in the report are
the giveaway). If that happens, fix the time sync on Windows (the Windows Time
service must be running).

### Running

Two terminals:

```bash
# 1. Build and serve the production site on http://localhost:3000
yarn build && yarn e2e:serve

# 2. Run the tests
yarn e2e        # headless, results in the terminal
yarn e2e:open   # interactive: pick a spec, watch each step, time-travel
```

`yarn e2e:serve` sets `E2E_ERROR_ROUTE=1`, which turns on `/error-test` in the
production build (see "Development-only Routes"). After changing code, run
`yarn build` again: the tests see the build, not the source.

Failed runs save screenshots to `cypress/screenshots/` (ignored by git).

### What is covered

| Spec                  | Covers                                                                                                                                          |
| --------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| `navigation.cy.ts`    | `/`, `/blog`, `/blog?tag=…`, an article, the 404 page, and the error page.                                                                      |
| `article-cards.cy.ts` | Blog cards: title and card edge open the article, a tag filters the blog, no link inside another link.                                          |
| `focus.cy.ts`         | Keyboard focus shows one ring on the card; a mouse click leaves nothing lit on the 404 page (`/rota-que-nao-existe`), `/error-test` and `/now`. |
| `contact.cy.ts`       | `/contact`: channel destinations, copy buttons (mouse, keyboard, failure notice), headings, metadata and OG image, sitemap, 320px layout.       |
| `security.cy.ts`      | The `Content-Security-Policy` header, and the `https:`-only filter for external links and images (`src/lib/safe-url.ts`) as a unit test.        |

The tests pick cards and tags from `/blog` instead of hard-coding slugs, and
don't depend on any integration from `.env`. `navigation.cy.ts` uses the first
card (the "Mais recente" highlight); `article-cards.cy.ts` and `focus.cy.ts` use
the first card of the list below it (`LIST_CARD` in
`cypress/support/selectors.ts`).

### Writing tests

- Prefer `cy.getByRole()` and stable attributes (`href`) over CSS classes.
  Shared selectors live in `cypress/support/selectors.ts`.
- Use `realClick()` and `realPress('Tab')` whenever the test depends on how
  the browser treats input: focus, `:focus-visible`, `:hover`. `cy.click()`
  fires synthetic events and focuses the element programmatically, so the
  browser can't tell a mouse click from the keyboard. Call `.laidOut()` right
  before `realClick()` or `realMouseMove()`.
- Custom commands (`cypress/support/e2e.ts`): `tabUntil(selector)` presses Tab
  until the selector has focus; `blockNavigation()` keeps a real click from
  leaving the page or opening a new tab; `resetPointer()` moves the mouse away
  from any card.
- CSS transitions and the page entry animation are turned off during tests
  (also in `cypress/support/e2e.ts`), so assertions see the final style right
  away.
- When you fix a bug, add a test that fails without the fix.
- The project has no separate unit test runner. A pure helper in `src/lib`
  (no Next.js imports, no `@/` alias) can be imported straight into a spec
  and tested there, as `security.cy.ts` does with `safeHttpsUrl`. Such a test
  runs the source, not the build.

## Development-only Routes

Some routes exist purely to help debug the site locally. They check
`process.env.NODE_ENV` and show the 404 page (via `notFound()`) outside
development. The exception is `/error-test`, which the E2E tests turn on in the
production build; see the notes below for that and for its status code. They
are also listed under `disallow` in `app/robots.ts` for consistency.

| Route                | Purpose                                                                                                                    |
| -------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| `/og-preview/<path>` | Renders the dynamic Open Graph image for an article inside an HTML page, with links to open the article and the raw image. |
| `/error-test`        | Throws on render so you can preview the `app/error.tsx` error boundary UI.                                                 |

Notes:

- `/error-test` also responds in the production build when
  `E2E_ERROR_ROUTE=1` is set, as `yarn e2e:serve` does for the E2E tests.
  Without it, the route shows the 404 page, but because the page is rendered
  per request, `app/loading.tsx` streams the shell first and the status is
  `200` (Next.js adds `noindex`).
- For `/error-test`, the Next.js dev server shows a full-screen error overlay on
  top of the page. Dismiss it (press `Esc` or close it) to see the styled
  `app/error.tsx` page underneath. The real, overlay-free appearance is what
  ships in production.
- `app/error.tsx` handles route-segment errors (keeps the navbar/layout), while
  `app/global-error.tsx` only triggers if the root layout itself throws and is
  effectively only observable in production.

## Preferences

The navbar includes a preferences panel for:

- theme: system, light, or dark
- content text size: `14px`, `16px`, `17px`, `18px` (default), or `20px`

The selected text size is stored in `localStorage` as `prose_font_size` and
applied through the `--prose-font-size` CSS variable.
