# Content style for london.js.org

These rules keep the site consistent. They apply to every visitor-facing string: page titles, descriptions, headings, body copy, links and event data. The content agent (`agents/london-js-content-creator.md`) sets the voice and the inclusion rules. This file sets the site rules. Where the two differ, follow this file for the website.

`src/lib/contentRules.test.ts` and `src/lib/copyRules.test.ts` check the rules marked **(tested)**. `npm test` fails if one is broken.

## 1. Voice

- Technical and community-focused. Write as the organisers ("we") to the reader ("you").
- UK English: organise, colour, programme.
- Plain English. Keep sentences under 20 words where you can, and never over 25. One idea per sentence.
- Prefer the active voice. Name who does what.
- No hype: no "amazing", "mega", "buzzing" or "not slowing down". Say what happens instead.
- No exclamation marks in page copy, titles or descriptions **(tested for event descriptions and page text)**.
- No em dashes. Use a full stop, a comma or brackets **(tested for page source)**.
- Talk titles, speaker names and roles, and the published Code of Conduct appear as their authors wrote them. These rules do not apply to them.
- Speaker roles may use the comma format, whatever separator the author used: `Senior Engineer, Vercel`.

## 2. Inclusion

- All levels are welcome. Say it positively, never "even beginners".
- Gender-neutral words: "everyone", "people", "developers". Never "guys" or "techies".
- Never rank attendees, for example by job or experience.
- Link to the Code of Conduct where people decide whether to come: the About page, event pages and the Host page.

## 3. Facts and figures

- Publish only facts the organisers have confirmed.
- Counts and statistics (members, registrations, events, ratings) live in `src/data/stats.ts`. Never type one into page copy. Round "more than" figures with `moreThan()`.
- Write the date a figure was read in `stats.asOf`.
- Name the Meetup figures `members on Meetup.com` and `registrations`, never `Meetup members` or `RSVPs` **(tested for page source)**.

## 4. Page titles

- Format: `<what the page is for> | London.js`, for example `Give a talk | London.js` **(tested)**.
- The home page is the one exception: `London.js | JavaScript meetup in London`.
- Event pages: `<event title>, <D Month YYYY> | London.js`. Blog posts: `<post title> | London.js`. Both keep the title as written, so they may repeat "London.js" and run over 60 characters.
- Every other page: 60 characters or fewer, including the closing `| London.js` **(tested)**.
- Front-load the words people search for. On pages other than events and posts, do not repeat "London.js" before the bar.
- Every page has its own title. Later pages of a list add `, page N`.
- No emoji **(tested)**.

## 5. Meta descriptions

- One to three short sentences that say what the page offers, 50 to 160 characters **(tested for event descriptions)**.
- Every page has its own description.
- No emoji, no exclamation marks and no `&` **(tested for event descriptions)**.

## 6. Headings

- Sentence case: `Meet the organisers`, not `Meet The Organisers`.
- Say what the section holds. Avoid fragments such as `Hosted and sponsored by` and labels that say nothing, such as `Things to note`.
- A question works for a question-and-answer entry: `Do events cost anything?`.
- No emoji. No heading used twice on the same page, except event and post titles in a list.
- The `// label` kickers above headings are decorative. Write them in lower case with underscores, for example `// next_event`.
- The published Code of Conduct keeps its own headings.

## 7. Events

- Event title: `London.js @ <host>`. Join two companies with `&`: `London.js @ Tessl & incident.io`. The `@` and `&` match the Meetup listing and are used in event titles only. No emoji **(tested)**.
- Event description (`description.markdown`) is one sentence that stays true before and after the event **(tested)**:
  - `London.js hosted by <host> on <Weekday D Month YYYY>, with <number in words> JavaScript talks.`
  - When a sponsor is not the host: `London.js hosted by <host> and sponsored by <sponsor> on ...`.
  - One talk: `with one JavaScript talk.`
  - Before the line-up is set: `with talks to be announced.`
  - The weekday and the number of talks must match the event data **(tested)**.
- Do not paste the Meetup listing into the description. The Meetup listing is marketing for one event. The site is the record.
- Refreshments and "Before you come" notes only make sense before an event. Event pages hide them once the event has passed.
- Write company and product names the way the company writes them: `incident.io`, `loveholidays`, `Accurx`, `VEED.IO`.

## 8. Links and calls to action

- Buttons and call-to-action links start with a verb and say what happens: `Join London.js on Meetup.com`, `Explore our past events`. Navigation, card titles and links inside a sentence name the page they open.
- Never `click here`, `read more` or a bare URL **(tested for `click here` and `read more`)**.
- The link text matches the page it opens. Do not promise a section the page does not have.
- External links open in a new tab and carry the hidden text `(opens in a new tab)`.
- One main call to action per section.
- Standard calls to action **(tested)**:
  - `Join London.js on Meetup.com` links to the group, in the header too.
  - `Register for our next event on Meetup.com` links to the next event's Meetup.com page. Use it only when an event is listed and its file has a `meetupUrl`. An upcoming event file may leave `meetupUrl` out until its Meetup.com listing exists; until then its text must not ask readers to register.
  - `Explore our events on Meetup.com` takes its place when no event is listed, and links to the group's events page. `src/lib/nextEventCall.ts` picks between the two.
  - `Explore earlier London.js events on Meetup.com` links to the group, from the Events page.
  - `Register for this event on Meetup.com` is the button on an upcoming event's own page.
  - `View this event on Meetup.com` is the button on a past event's page.
  - `Explore ...` for links round the site and `Read our blog posts`.
  - `Get in touch with London.js` is the contact link and heading on the About page.
  - `Send us your talk idea` is the contact link and heading on the Speak page.
  - `Tell us about your venue or sponsorship` is the contact link and heading on the Host page.
- Write `Meetup.com` every time you name it, in links and in text **(tested)**. Use "join" for the group and "register" for an event. Never write "RSVP" **(tested)**.
- Link the first mention of another page or site in each section. Do not send the reader somewhere without a link.
- The call-to-action panel (`src/components/promo/`) holds calls to action only, in this order: join, register, speak, host or sponsor. A page never shows the block that links to itself.

## 9. Event format

- Events may run in the evening, in the day, at weekends or online. Generic copy says "event" and never "evening", "on the night" or "in-person" **(tested)**.
- Make no claim about how often events run, such as "several times a year" **(tested for "several times a year")**.
- A recap of one event may say "evening" when it was one.

## 10. Numbers, dates and times

- Dates: `Thursday 27 February 2025`. No ordinals such as `27th` **(tested for event descriptions)**.
- Numbers one to nine in words in sentences, 10 and over in figures. Ratings, page numbers, times, dates, talk titles and the numbers panel use figures.
- Use commas in thousands: `4,500`.

## 11. Changing copy

- Change visitor-facing copy by pull request, and list every changed string as old and new in the description.
- Check the change against this file before you open the pull request.
- Approved copy is locked by `src/lib/__snapshots__/copy.lock.txt`. When the owner approves a change, update it with `npx vitest run src/lib/copyLock.test.ts -u` in the same pull request; the snapshot diff is the old and new list. Never update it for wording the owner has not approved.
