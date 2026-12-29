# Contributing to London.js Website

Thank you for your interest in contributing to the London.js website! This document provides guidelines and instructions for contributing.

## Development Setup

### Prerequisites

- **Node.js 22** or later
- **npm 11** or later (Node.js 22 ships an older one; CI uses npm 11)
- To change dependencies, run npm 11.21.3 (`npx -y npm@11.21.3 install ...`) so `package-lock.json` matches what CI writes; CI fails a pull request whose lockfile differs.
- **gitleaks** (for pre-commit secret scanning)

### Installing gitleaks

Pre-commit hooks use gitleaks to prevent secrets from being committed. Install it before your first commit:

- **macOS**: `brew install gitleaks`
- **Linux**: Download from <https://github.com/gitleaks/gitleaks/releases>
- **Windows**: `scoop install gitleaks` or `choco install gitleaks`

### Getting Started

1. Clone the repository
2. Install dependencies:

   ```bash
   npm install
   ```

   This automatically sets up pre-commit hooks via husky.

3. Start the development server:

   ```bash
   npm run dev
   ```

## Available Scripts

| Command                  | Description                    |
| ------------------------ | ------------------------------ |
| `npm run dev`            | Start development server       |
| `npm run build`          | Build for production           |
| `npm run preview`        | Preview production build       |
| `npm test`               | Run tests                      |
| `npm run lint`           | Run ESLint                     |
| `npm run format:check`   | Check formatting with Prettier |
| `npm run lint:md`        | Lint markdown files            |
| `npm run photos:prepare` | Prepare photos for the gallery |

## Pre-commit Hooks

Pre-commit hooks run automatically when you commit. They:

- Check for secrets with gitleaks
- Fix and validate code style with ESLint
- Format code with Prettier
- Lint markdown files

If you need to bypass hooks (not recommended), use `git commit --no-verify`.

## Content Contributions

Follow the [content style rules](docs/content-style.md) for any visitor-facing text. `npm test` checks page titles, event titles and descriptions, and the page and component source, against them.

Adding an event or a blog post, or changing any page text, also changes `src/lib/__snapshots__/copy.lock.txt`. Run `npx vitest run src/lib/copyLock.test.ts -u` and commit the updated file with your change, so reviewers see the old and new text.

### Adding a New Meetup

1. Create a new JSON file in `src/content/meetups/`
2. Name it `meetup-{month}-{year}.json` (e.g., `meetup-jan-26.json`) Use the three-letter month (`jan`, `feb`, `mar` and so on). Two existing files, `meetup-march-25.json` and `meetup-july-26.json`, use the full word; leave them as they are.
3. Use the [template](src/templates/meetup.json) as a starting point

```bash
cp src/templates/meetup.json src/content/meetups/meetup-jan-26.json
```

### Meetup JSON Structure

```json
{
  "title": "London.js @ Example Corp",
  "date": "2026-01-28",
  "startTime": "18:30",
  "endTime": "20:30",
  "doorsTime": "18:00",
  "host": {
    "name": "Example Corp",
    "url": "https://www.example.com/"
  },
  "location": {
    "venue": "Example Corp",
    "address": "1 Example Street, London, EC1A 1AA",
    "mapLink": "https://maps.app.goo.gl/example"
  },
  "meetupUrl": "https://www.meetup.com/london-js/events/123456789/",
  "description": {
    "markdown": "Three talks on JavaScript in production.\n\nDoors open at 18:00."
  },
  "talks": [
    {
      "speaker": {
        "name": "Jane Doe",
        "role": "Senior Engineer, Example Corp"
      },
      "coSpeakers": [{ "name": "Sam Roe", "role": "Engineer, Example Corp" }],
      "title": "Shipping TypeScript Without Fear"
    }
  ],
  "sponsors": [
    {
      "name": "Example Corp",
      "logo": "/sponsors/example-corp.png",
      "url": "https://www.example.com/"
    }
  ],
  "organizers": [
    {
      "name": "John Smith",
      "role": "Organiser, London.js",
      "linkedin": "https://www.linkedin.com/in/example/",
      "website": "https://www.example.com/"
    }
  ],
  "refreshments": {
    "description": "Food and drinks will be provided. Let us know about any **dietary requirements**.",
    "markdown": true
  },
  "thingsToNote": {
    "items": ["Bring photo ID for building security.", "The talks will be recorded."],
    "markdown": false
  },
  "codeOfConductUrl": "https://confcodeofconduct.com"
}
```

All of the following fields are optional. `doorsTime` is a 24 hour `HH:mm` time and shows as "Doors 18:00". `host` names who hosts the event and replaces the sponsor names after "Hosted by". `coSpeakers` lists further people giving a talk and shows after the speaker. `speaker.photo`, each co-speaker `photo` and `host.logo` are stored but not shown yet, because we need permission from the people and companies concerned first.

### Adding a blog post

1. Copy the [template](src/templates/blog-post.md) to `src/content/blog/`
2. Name the file `YYYY-MM-DD-short-title.md`, for example `2026-11-23-november-recap.md`. The file name without `.md` becomes the post's address, `/blog/<name>/`.
3. Fill in the front matter: `title` (up to 100 characters), `date` (written as `YYYY-MM-DD`, without quotes), `type` (`recap`, `announcement`, `article` or `link`), `summary` (up to 200 characters), and `author` (`name`, and optionally `role` and `linkedin`). Optional fields are `cover` (`src` and `alt`), `event` (the slug of a meetup), `photos` (up to 12 photo names, each a folder and file under `src/content/photos` without `.json`; the post shows up to 6 of them, or, without the list, up to 6 of its event's photos), and `draft`. A `link` post also needs `externalUrl`, starting `https://`, and no other type may have one.
4. Write the body in Markdown, starting at `##` headings. Do not use raw HTML or a `#` heading: the build refuses both.
5. Open a pull request. Posts are added by pull request, like events, and the [AI-assisted contributions](#ai-assisted-contributions) rules apply, so say in the description if an AI tool helped.

The Blog link appears in the site header only once at least one post is published.

### Adding photos

Photos are added by pull request from a branch, by everyone, maintainers included, so every photo passes the same checks.

1. Only add photos you took yourself, or that the photographer has agreed to publish. Every photo is published under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), and the site names the photographer on it.
2. Leave out anyone who asked not to be photographed, and never name an attendee in the alt text or caption. Speakers and organisers may be named.
3. Export your photos as JPEG or PNG. iPhones save HEIC by default: in Photos on a Mac, use File, Export, choose JPEG, and leave "Include location information" unticked.
4. Create a branch, then run `npm run photos:prepare -- <folder with your photos> <set name>`. The set name is lower case with hyphens, for example `2026-11-slack`. The script turns each photo the right way up, resizes it to at most 2,400 pixels on its longest side and 600 kB, removes all metadata, including location, and saves it in `src/content/photos/<set name>/` with a data file of the same name.
5. Fill in each data file: `alt` (5 to 200 characters describing the photo for someone who cannot see it), `photographer`, and, if you know it, `event` (the name of the meetup file without `.json`, for example `meetup-nov-26`). `caption` (up to 200 characters, plain text) and `taken` (`YYYY-MM-DD`) are optional. Add `"cover": true` to one photo per event to make it the photo shown first on the event page and on event and blog cards; without it, the first photo by file name is used. `licence` stays `CC-BY-4.0`.
6. Run `npm test` and `npm run build`, then open a pull request. The tests refuse any photo that is not a JPEG, is too large, or still has metadata.

Anyone who appears in a photo and wants it removed can ask through the London.js LinkedIn page or Meetup, and a maintainer removes it by pull request.

## Pull Request Process

1. Create a feature branch from `main`
2. Make your changes
3. Ensure tests pass: `npm test`
4. Ensure build succeeds: `npm run build`
5. Push your branch and open a PR
6. Wait for code review

### PR Checklist

- [ ] Tests pass locally
- [ ] Build succeeds
- [ ] Code follows existing style (enforced by pre-commit hooks)
- [ ] Commit messages are clear and descriptive

### Protected `main`

`main` is protected. Every change reaches it through a pull request, and a pull request can merge only when its checks pass, including `ci`, `audit`, `a11y`, `secret-scan`, `dependency-review`, `pr-metadata` and CodeQL. Formatting is checked, not fixed for you: if `npm run format:check` fails, run `npx prettier --write .` and push again.

To edit content in Pages CMS, switch to a new branch in Pages CMS before you edit, save your changes there, then open a pull request from that branch into `main`.

## AI-Assisted Contributions

AI coding tools and agents are welcome here. If you use one:

- **Say so in your PR description.** Name the tool and what it did, for example "drafted with an AI agent, reviewed and tested by me".
- **You are the author.** Read every line, run `npm test` and `npm run build` yourself, and be ready to explain and change the code in review. The one exception is a pull request written by a maintainer's own agents, which may rely on a recorded cold review instead (see [How we review AI-assisted PRs](#how-we-review-ai-assisted-prs) below).
- **Keep it small.** One issue per PR. Large generated changes are hard to review and may be closed.
- **Keep it clean.** Never paste secrets, personal data or code you don't have the right to share into an AI tool or a PR.
- **Agents follow the same rules.** An agent working for you must follow this guide, the PR template and [AGENTS.md](AGENTS.md).

### How we review AI-assisted PRs

We review by risk, so what we need from you depends on what the change touches.

- **Lower risk:** docs, content, styling, and components that add no dependency, for example a new meetup file or a CSS tweak. We review these on their merits. If the description lacks a statement that you read and tested every line, a maintainer will ask you to include it next time. It does not block the merge.
- **Higher risk:** changes to `package.json`, any lockfile, `.github/`, build or CI configuration, or anything security-relevant, for example a dependency bump or a workflow edit. The PR description must state that you read and tested every line before we merge. The one exception is a pull request written by a maintainer's own agents: before merging, a maintainer may instead record on the pull request a cold review of its head commit by a separate agent that did not write the change, read every changed line and re-ran the checks. Only a maintainer can record that review, so no other contributor can use this exception.

Maintainers may ask for changes, or close a PR that looks generated without review.

## Code Review

All PRs require review before merging. Maintainers will review your changes and may request modifications.

## Questions?

For general questions about London.js events or membership, please visit our [Meetup group](https://www.meetup.com/london-js/).
