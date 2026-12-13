# London.js Community Website

[![CI](https://github.com/londonjs/website/actions/workflows/ci.yml/badge.svg)](https://github.com/londonjs/website/actions/workflows/ci.yml)
[![CodeQL](https://github.com/londonjs/website/actions/workflows/codeql.yml/badge.svg)](https://github.com/londonjs/website/actions/workflows/codeql.yml)
[![OpenSSF Scorecard](https://api.scorecard.dev/projects/github.com/londonjs/website/badge)](https://scorecard.dev/viewer/?uri=github.com/londonjs/website)

The official website for the London.js Community. London.js is a community-driven meetup group for JavaScript and related technologies. The site lists upcoming and past events, the organisers and how to speak or host.

## Quick start

Prerequisites:

- Node.js 22 or later (set in `package.json`; CI also uses 22)
- npm 11 or later. Node.js 22 ships an older npm; CI installs npm 11 before `npm ci`, so update yours with `npm install --global npm@11` if the lockfile looks out of date.
- gitleaks, for pre-commit secret scanning (see [CONTRIBUTING.md](CONTRIBUTING.md))

```bash
# Clone the repository
git clone https://github.com/londonjs/website.git
cd website

# Install dependencies (also sets up the pre-commit hooks)
npm install

# Start the development server
npm run dev

# Run the quality checks
npm run lint && npm run format:check && npm run lint:md && npm test

# Build for production, then preview the build
npm run build
npm run preview
```

## Tech stack

- [Astro](https://astro.build) for the static site
- [Tailwind CSS](https://tailwindcss.com) 4 for styling, with the typography plugin
- [React](https://react.dev) 19 for interactive components
- TypeScript
- Astro content collections, loading meetups from JSON files
- [Vitest](https://vitest.dev) for unit tests
- [Playwright](https://playwright.dev) with axe-core for accessibility tests
- ESLint, Prettier and markdownlint-cli2 for linting and formatting
- Husky and lint-staged for pre-commit hooks

## Available scripts

| Command                | Description                                                   |
| ---------------------- | ------------------------------------------------------------- |
| `npm run dev`          | Start the development server                                  |
| `npm run vite`         | Start the development server on the network, on port 5173     |
| `npm run build`        | Build the site into `dist/`                                   |
| `npm run preview`      | Serve the production build locally                            |
| `npm run astro`        | Run the Astro command line                                    |
| `npm test`             | Run the unit tests once                                       |
| `npm run test:a11y`    | Run the accessibility tests (build the site first)            |
| `npm run prepare`      | Install the Husky pre-commit hooks (runs after `npm install`) |
| `npm run lint`         | Lint the code with ESLint                                     |
| `npm run format:check` | Check formatting with Prettier                                |
| `npm run lint:md`      | Lint Markdown files with markdownlint-cli2                    |

## Project structure

- `src/pages/`: one file per route (home, about, host, speak, code of conduct, 404), the events pages, the blog pages (list, post, type pages and the feed at `src/pages/blog/rss.xml.ts`) and the sitemap (`src/pages/sitemap.xml.ts`)
- `src/layouts/`: the page layout shared by every page
- `src/components/`: Astro components, grouped by use
  - `about/`: cards for the about page
  - `common/`: buttons, cards, containers and links
  - `events/`: event cards, lists and details
  - `home/`: sections of the home page
  - `icons/`: inline SVG icons
  - `layout/`: the header (with navigation and mobile menu) and the footer
  - `maps/`: the venue map
  - `sponsors/`: the sponsors section
- `src/content/`: content collections; meetups live in `src/content/meetups/` as JSON, and blog posts in `src/content/blog/` as Markdown
- `src/data/`: organiser and statistics data
- `src/lib/`: shared helpers, with their tests beside them
- `src/styles/`: global CSS, including the Tailwind theme tokens
- `src/templates/`: the meetup template and the blog post template
- `src/types/`: TypeScript types
- `src/utils/`: small utilities for Markdown and slugs
- `src/test/`: test setup
- `e2e/`: the Playwright accessibility test and its reporter
- `public/fonts/`: the self-hosted fonts

To add a blog post, see [Adding a blog post](CONTRIBUTING.md#adding-a-blog-post).

## How changes are checked

Every pull request runs the CI workflow in `.github/workflows/ci.yml`. It has four jobs:

- `audit`: runs `npm audit` and fails on high-severity issues.
- `ci`: runs ESLint, the Prettier check (pull requests only), markdownlint, the unit tests, `astro check` and the build, then generates and uploads an SBOM.
- `a11y`: builds the site and runs axe on every built page against WCAG 2.2 AA. Any violation fails the a11y check. The screen widths are set in `playwright.config.ts`.
- `secret-scan`: runs gitleaks, but only when the repository has a gitleaks licence configured.

The CodeQL workflow in `.github/workflows/codeql.yml` analyses the JavaScript and TypeScript code separately.

Run the same checks locally before you open a pull request. Build the site, then run `npm run test:a11y` for the accessibility check.

## House style for contributors

- Design mobile first. Utilities without a breakpoint prefix are the phone layout; add `sm:`, `md:` or `lg:` for larger screens.
- Take colours from the theme tokens in `src/styles/global.css`: `brand-yellow`, `brand-ink`, `brand-ink-soft`, `brand-ink-mute`, `brand-paper`, `brand-cream`, `brand-surface`, `brand-mute-on-ink`, `brand-rule-on-ink` and `brand-rule-on-yellow`. Do not write hex values in components.
- Two literals are allowed: the `theme-color` meta tag in `src/layouts/Base.astro`, which cannot read a CSS variable, and the white fill in `src/components/icons/LinkedIn.astro`. `brand-ink-mute` and `brand-paper` are reserved and not used yet.
- Use the self-hosted fonts in `public/fonts/`: Inter Tight and JetBrains Mono. Do not load fonts from another site.
- Keep one visible focus style. It is the `:focus-visible` rule in `src/styles/global.css`; do not override it per component.
- Make links and buttons at least 44 px high. The components use `min-h-11`.
- Keep motion calm. `src/styles/global.css` honours `prefers-reduced-motion`.
- Do not add a custom cursor, hidden scrollbars or a background wallpaper.

## Adding a meetup

Follow [CONTRIBUTING.md](CONTRIBUTING.md) and start from the template in [`src/templates/meetup.json`](src/templates/meetup.json). Meetup files go in `src/content/meetups/`.

## Security and quality

- GitHub Actions in every workflow are pinned to commit SHAs.
- Pre-commit hooks run linting, formatting and gitleaks secret scanning on staged files.
- CodeQL analyses the code, and the OpenSSF Scorecard workflow runs weekly.
- Dependabot opens weekly updates for npm packages and GitHub Actions.

To report a vulnerability, see [SECURITY.md](SECURITY.md).

## Contributing

We welcome contributions. Read [CONTRIBUTING.md](CONTRIBUTING.md) for the full guidelines.
Open a pull request when your changes are ready.

## Licence

This project is licensed under the MIT Licence. See the [LICENSE](LICENSE.md) file for details.

## Community

- [Join our Meetup Group](https://www.meetup.com/london-js/)
- [LinkedIn](https://www.linkedin.com/company/london-js/)
- [Conference Code of Conduct](https://confcodeofconduct.com)
