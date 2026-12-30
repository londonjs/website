# Website repository, agent instructions

## Content production

All London.js community content produced for or about this repository MUST
be authored by the `london-js-content-creator` subagent, canonically
defined in the sibling `london-js-slides` repository at
`agents/londonjs-content-creator.md`. Install it to your Claude Code
agents directory to activate it for a session. This includes
(non-exhaustive): website copy, meetup listing content in
`src/content/meetups/*.json`, speaker bios, and social posts. This
repository also holds a file at `agents/london-js-content-creator.md`,
which `docs/content-review.md` was written against; the sibling
repository's file remains the canonical one.

Binding rule: any change to repository content covered by the categories
above is produced by invoking the subagent. The subagent is the single
source of style, persona, and tone.

The site rules for page titles, descriptions, headings, links and event
data live in `docs/content-style.md`. Where they differ from the subagent,
that file wins for the website.

For content categories not listed above (code, configuration, build
instructions), the subagent need not be invoked; the agent author exercises
judgement.

## Checks

Before you commit, run every check that `main` requires, and fix anything that fails:

- `npm run format:check`
- `npm run lint`
- `npm run lint:md`
- `npm test`
- `npx astro check`
- `npm run build`
- `npm audit --audit-level=high`
- `A11Y_ENFORCE=true npm run test:a11y` (after `npm run build` and `npx playwright install --with-deps chromium`)
- `gitleaks git --redact --log-opts="origin/main..HEAD" .`

`CONTRIBUTING.md`, section "What your pull request needs to merge", lists all eight required checks and what each one needs.

## Pull requests

- **Never push to `main`.** It is protected. Work on a branch or a fork, and open a pull request into `main`.
- **Keep commits and the title free of internal references:** no work-item IDs (`ST-` or `GL-` followed by a number), no machine names, no attribution stamps and no AI co-author trailers. The `pr-metadata` check fails any of these. Commit with a real author email, never one ending in `.local`.
- **Say you are an agent in the pull request description.** Name the tool and model, and what you did, as `CONTRIBUTING.md` asks. That replaces a co-author trailer.
- **Pin every GitHub Action to a full 40-character commit SHA,** with the version in a comment. The repository refuses to run anything else.
- **Never weaken a check to make it pass.** That means turning a test off, adding to the gitleaks allowlist, or editing `scripts/check-pr-metadata.sh`. If a check fails and you believe it is wrong, say so in the pull request and leave the decision to a maintainer.
- **Keep it small:** one change per pull request.

## See also

- `CONTRIBUTING.md`, development setup and PR process.
- `docs/content-style.md`, the site content rules.
- `london-js-slides` repository, `agents/londonjs-content-creator.md`, the
  binding content-production subagent.
