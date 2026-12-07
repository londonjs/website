# Content review of the London.js website

Commit reviewed: `9fddd2ef5bf375c273b4bff4f886356107c33504` (short form `9fddd2e`), the head of `redesign/2027` when this report was written. Every file and line reference in this report refers to that commit. Where wording runs over several lines, the line given is the first one.

Who reviewed: the review was done by an AI tool that read `agents/london-js-content-creator.md` in this repository and applied its rules itself. The `london-js-content-creator` subagent was not used. No person has reviewed this report.

This report changes no page. Each table row is one proposal the owner can accept or reject on its own. A proposal adds no fact, number, date, promise or link that is not already on the site.

## Summary

- 182 strings were read across the layout, the header and footer, every page, every shared component, two data files and the icons. 30 should change, 152 are kept. One new line is proposed for the Code of Conduct page.
- The event files under `src/content/meetups/` are not reviewed: organisers' content.
- Most wording is clear, plain and welcoming. "All levels are welcome" is stated positively, and the contact route is worded the same way on every page.
- Top change 1: add a short London.js introduction above the Code of Conduct text (`src/pages/code-of-conduct.astro`, new line after line 18). The page now opens straight into text that talks about a "conference".
- Top change 2: reword the header membership line (`src/components/layout/Header/Header.astro:25`). The count is hidden from screen readers, and "Join 4,574 members" reads as an instruction.
- Top change 3: replace the default description (`src/layouts/Base.astro:15`). It calls London.js a "vibrant community" while every page calls it a meetup, and the home, events, event and not-found pages all inherit it.
- Eleven facts the site states cannot be proved from the repository. One, "several talks", is contradicted by the July 2026 event file, which lists one talk. See "Facts for the owner to confirm".

Rules from the content file are named in the last column of each table: Principles 1 to 6 are the six rules under "Core Principles" (for example Principle 2 is "All skill levels are genuinely welcome"), "Website Copy" is the section of that name, "What You Will Not Write" and "Tone Reference" are sections of the same name. Rows marked "Site consistency" rest on a finding in the next section, not on a rule in the content file.

## Site-wide findings

1. How London.js is named and described (S1).
   - The name is `London.js` in the header (`src/components/layout/Header/Header.astro:21`), the hero and every page title suffix. It is `London.js Community` in the home page title (`src/pages/index.astro:10`), the default description (`src/layouts/Base.astro:15`), the social site name (`src/layouts/Base.astro:33`) and the footer (`src/components/layout/Footer/Footer.astro:14`).
   - The default description calls London.js a `vibrant community`. The About, Host and Speak descriptions (`src/pages/about.astro:12`, `src/pages/host.astro:10`, `src/pages/speak.astro:9`) call it `a JavaScript meetup in London`. The home, events, event and not-found pages set no description, so all four show the "vibrant community" text.
   - The brand name is written in lower case inside two kickers: `// london.js` (`src/components/home/Hero.astro:23`) and `// london_js.by_numbers` (`src/components/home/ByNumbers.astro:26`).
   - Recommendation: use `London.js` as the name everywhere and `a JavaScript meetup in London` as the description.
2. The same facts are worded three ways (S2).
   - In-person evening meetups with several talks: `src/pages/about.astro:38` ("We run in-person evening meetups. Each event has several talks"), `src/pages/host.astro:47` ("London.js events are in-person evening meetups with several talks") and `src/pages/speak.astro:55` ("London.js events are in-person evening meetups. Each evening has several talks").
   - Held at a host's venue: `src/pages/about.astro:39` (singular, "a host company's venue"), `src/pages/host.astro:22` (plural, "host companies' venues") and `src/pages/speak.astro:56` (singular).
   - "Meetup", "event" and "evening" are used as if they mean the same thing.
   - Recommendation: reuse the About wording on all three pages.
3. The same action worded differently (S3).
   - Getting in touch is worded the same on About, Host and Speak: "Message us on LinkedIn or on Meetup", with the same two buttons. No change needed.
   - Joining on Meetup is "Join on Meetup" in the header, the hero and the events page, "Meetup" in the footer, and "Join 4,574 members" under the logo, which is plain text and not a link. The header also has two links to the same Meetup page, one with text and one as an icon, so a screen reader announces both.
   - The organiser LinkedIn link reads "LinkedIn" plus hidden "profile of NAME" on the home page (`src/components/home/Organisers.astro:35`) and "NAME on LinkedIn" on the About page (`src/components/about/OrganiserCard.astro:31`). The organiser photo has an empty `alt` on the home page and the organiser's name as `alt` on the About page, so the name is announced twice there.
   - The home page cards say "Speak at London.js" and "Host London.js" (`src/components/home/GetInvolved.astro:7`, `:13`). The pages they lead to say "Give a talk at London.js" and "Host a London.js evening".
4. New-tab hints (S4).
   - The hint `(opens in a new tab)` is used the same way almost everywhere: hidden text after the link text, or inside the icon link's `aria-label`.
   - One exception: `src/components/home/PastHosts.astro:40` puts the hint inside the logo's `alt` text, while `src/components/sponsors/Sponsors.astro:25` and `:29` give the logo its name and put the hint in separate hidden text.
5. Heading style and capitalisation (S5).
   - Headings are in sentence case throughout. The one exception in the site's own wording is the button `View Past Events` (`src/pages/404.astro:19`).
   - "Code of Conduct" is capitalised the same way everywhere. The two title-case headings on the Code of Conduct page (`src/pages/code-of-conduct.astro:33`, `:46`) belong to the published code and are left alone.
   - Fourteen small labels above headings (kickers) are written like code comments, for example `// next_event`. They use underscores, except the hero kicker, which uses spaces. They are decorative, so only four are proposed for change: the two that break the name rule in S1, and `// last_time` and `// hello_london`, which do not describe their section. Whether a screen reader reads out the `//` and the underscores was not tested.
6. UK spelling (S6).
   - The site's own wording uses UK spelling throughout (organisers, licence, sexualised).
   - Two exceptions are not changed here: `Open Source Program Lead` is a job title (`src/data/organisers.ts:14`), and `behavior` is part of the published Code of Conduct text (`src/pages/code-of-conduct.astro:58`, `:69`).
   - The page language is `en` (`src/layouts/Base.astro:22`). `en-GB` would match the spelling.
   - The header formats the member count without a locale (`src/components/layout/Header/Header.astro:28`) and the numbers block uses `en-GB` (`src/components/home/ByNumbers.astro:14`). The two could group digits differently on a different build machine.
7. Statements that another page contradicts, or that leave a gap (S7).
   - The Code of Conduct text says `conference` and `refund` throughout (`src/pages/code-of-conduct.astro:27`, `:42`, `:71`). London.js runs evening meetups.
   - The empty-state message `Stay tuned for our upcoming events!` (`src/pages/events/index.astro:74`) appears on a page that, in the same state, tells visitors to join Meetup to be told about the next event (`src/pages/events/index.astro:47`).
   - The page says "Hosted by" for the companies the event files list as sponsors (`src/components/events/EventDetails.astro:67`), and calls the same section "Hosts and sponsors" (`src/components/events/EventDetails.astro:116`). The site does not say whether a sponsor and a host are the same thing.
   - `events since the relaunch` (`src/components/home/ByNumbers.astro:15`) assumes the visitor knows what the relaunch was. No page says.
   - The About page says all levels are welcome. The Speak page says nothing about speakers who have not spoken before. No wording is proposed because that needs a fact from the owner.
   - The content file asks for a first-timer FAQ. The site has none. Writing one needs the owner's answers, so none is proposed.

## Page by page

Each heading names one file. Each line above a table gives the strings read in that file and how many are kept. Only strings to change are listed. A string means one separate piece of visitor-readable or screen-reader wording: a heading, a paragraph, a link or button label, hidden text, an `aria-label`, an image `alt`, a page title or a description. Wording that comes from event files at build time is not counted.

### src/layouts/Base.astro

4 strings read, 1 kept.

| File and line               | Current wording                                                                                                                                 | Verdict | Proposed wording                                                                                    | Rule                                                                                    |
| --------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- | ------- | --------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| `src/layouts/Base.astro:15` | `London.js Community - A vibrant community where JavaScript developers of all levels come together to learn, share, and build with JavaScript.` | change  | `London.js is a JavaScript meetup in London. All levels are welcome. Learn, Share, Use JavaScript.` | Principle 2 (all levels, stated positively); Principle 5 (short); Site consistency (S1) |
| `src/layouts/Base.astro:22` | `lang="en"`                                                                                                                                     | change  | `lang="en-GB"`                                                                                      | Site consistency (S6): UK English                                                       |
| `src/layouts/Base.astro:33` | `London.js Community`                                                                                                                           | change  | `London.js`                                                                                         | Site consistency (S1): the name is `London.js`                                          |

### src/components/layout/Header/Header.astro

4 strings read, 2 kept.

| File and line                                  | Current wording                                                 | Verdict | Proposed wording                                                                                                          | Rule                                                                                                                                                                                                                               |
| ---------------------------------------------- | --------------------------------------------------------------- | ------- | ------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/components/layout/Header/Header.astro:25` | `London.js meetup membership:` (hidden text)                    | change  | Remove this hidden text.                                                                                                  | Principle 5 (short); Site consistency (S3): the count is hidden from screen readers, so they hear this label with no number                                                                                                        |
| `src/components/layout/Header/Header.astro:26` | `Join` then the member count (line 28) then `members` (line 30) | change  | `4,574 Meetup members` (the count as it is now, then `Meetup members`, matching the numbers block label on the home page) | Principle 4 (no assumed baseline); Site consistency (S3): the line is not a link, so "Join" asks for something it cannot do. The count must also stop being hidden from screen readers, which is a code change outside this report |

### src/components/layout/Header/MobileMenu.astro

2 strings read, 2 kept. No string to change.

| File and line                                        | Current wording | Verdict | Proposed wording | Rule |
| ---------------------------------------------------- | --------------- | ------- | ---------------- | ---- |
| `src/components/layout/Header/MobileMenu.astro:1-30` | none            | keep    | none             | none |

### src/components/layout/Header/Navigation.astro

10 strings read, 10 kept. No string to change.

| File and line                                        | Current wording | Verdict | Proposed wording | Rule |
| ---------------------------------------------------- | --------------- | ------- | ---------------- | ---- |
| `src/components/layout/Header/Navigation.astro:1-69` | none            | keep    | none             | none |

### src/components/layout/Footer/Footer.astro

13 strings read, 12 kept.

| File and line                                  | Current wording       | Verdict | Proposed wording                                                                 | Rule                                                                                 |
| ---------------------------------------------- | --------------------- | ------- | -------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| `src/components/layout/Footer/Footer.astro:14` | `London.js Community` | change  | `London.js` (so the line reads the copyright symbol, the year, then `London.js`) | Site consistency (S1). The owner should confirm the name the copyright is held under |

### src/pages/index.astro

1 string read, 0 kept. The page's other wording sits in the five components listed under it: Hero, ByNumbers, PastHosts, GetInvolved and Organisers.

| File and line              | Current wording       | Verdict | Proposed wording                            | Rule                                                               |
| -------------------------- | --------------------- | ------- | ------------------------------------------- | ------------------------------------------------------------------ |
| `src/pages/index.astro:10` | `London.js Community` | change  | `London.js \| Learn, Share, Use JavaScript` | Site consistency (S1). Uses the fixed strapline and the fixed name |

### src/components/home/Hero.astro

15 strings read, 13 kept.

| File and line                        | Current wording                                      | Verdict | Proposed wording                       | Rule                                                                              |
| ------------------------------------ | ---------------------------------------------------- | ------- | -------------------------------------- | --------------------------------------------------------------------------------- |
| `src/components/home/Hero.astro:23`  | `// london.js` then `next event` or `between events` | change  | `// next_event` or `// between_events` | Site consistency (S1, S5): the name is `London.js`; other kickers use underscores |
| `src/components/home/Hero.astro:103` | `// last_time`                                       | change  | `// last_event`                        | Principle 4 (plain label for the section); Site consistency (S5)                  |

### src/components/home/ByNumbers.astro

6 strings read, 5 kept.

| File and line                            | Current wording           | Verdict | Proposed wording | Rule                                           |
| ---------------------------------------- | ------------------------- | ------- | ---------------- | ---------------------------------------------- |
| `src/components/home/ByNumbers.astro:26` | `// london_js.by_numbers` | change  | `// by_numbers`  | Site consistency (S1): the name is `London.js` |

### src/components/home/PastHosts.astro

3 strings read, 2 kept.

| File and line                            | Current wording                                   | Verdict | Proposed wording                                                                                                       | Rule                  |
| ---------------------------------------- | ------------------------------------------------- | ------- | ---------------------------------------------------------------------------------------------------------------------- | --------------------- |
| `src/components/home/PastHosts.astro:40` | `${host.name} (opens in a new tab)` (image `alt`) | change  | `${host.name} logo`, with the hint `(opens in a new tab)` in hidden text after the image, as in the sponsors component | Site consistency (S4) |

### src/components/home/GetInvolved.astro

8 strings read, 5 kept.

| File and line                              | Current wording                              | Verdict | Proposed wording                                        | Rule                                                                              |
| ------------------------------------------ | -------------------------------------------- | ------- | ------------------------------------------------------- | --------------------------------------------------------------------------------- |
| `src/components/home/GetInvolved.astro:7`  | `Speak at London.js`                         | change  | `Give a talk at London.js`                              | Site consistency (S3): matches the heading on the Speak page                      |
| `src/components/home/GetInvolved.astro:8`  | `Pitch a JavaScript talk to the organisers.` | change  | `Have something to share about JavaScript? Message us.` | Principle 4 (no assumed baseline: "pitch" suggests a formal process); Principle 5 |
| `src/components/home/GetInvolved.astro:13` | `Host London.js`                             | change  | `Host a London.js evening`                              | Site consistency (S3): matches the heading on the Host page                       |

### src/components/home/Organisers.astro

5 strings read, 4 kept.

| File and line                            | Current wording   | Verdict | Proposed wording | Rule                                                                                         |
| ---------------------------------------- | ----------------- | ------- | ---------------- | -------------------------------------------------------------------------------------------- |
| `src/components/home/Organisers.astro:9` | `// hello_london` | change  | `// organisers`  | Principle 6 (no insider humour: the other kickers name their section); Site consistency (S5) |

### src/pages/about.astro

16 strings read, 14 kept.

| File and line              | Current wording                                                                                                                                                      | Verdict | Proposed wording                                                                                                                                                                                                                                                                                           | Rule                                                                                                                                      |
| -------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| `src/pages/about.astro:23` | `London.js is a JavaScript meetup in London. Our strapline says it plainly: Learn, Share, Use JavaScript.`                                                           | change  | `Learn, Share, Use JavaScript. That is what London.js is for.`                                                                                                                                                                                                                                             | Principle 5 (short, active); Site consistency (S1): the first sentence repeats the heading directly above it                              |
| `src/pages/about.astro:45` | `All levels are welcome. London.js is for developers, and for everyone working with or learning JavaScript. Bring your questions, your projects and your curiosity.` | change  | `All levels are welcome. London.js is for anyone working with or learning JavaScript. Come as you are, and bring your questions, your projects and your curiosity. Our Code of Conduct sets out what we expect from everyone who takes part.` Link `Code of Conduct` to the existing Code of Conduct page. | Principle 1 (no default type of developer); Principle 3 (Code of Conduct as culture); Website Copy, first-timer entry ("Come as you are") |

### src/pages/events/index.astro

11 strings read, 9 kept.

| File and line                     | Current wording                                                                 | Verdict | Proposed wording                                                                  | Rule                                                                                          |
| --------------------------------- | ------------------------------------------------------------------------------- | ------- | --------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| `src/pages/events/index.astro:17` | No description is set, so the default is used (see `src/layouts/Base.astro:15`) | change  | `Upcoming and past London.js events. London.js is a JavaScript meetup in London.` | Site consistency (S1, S7)                                                                     |
| `src/pages/events/index.astro:74` | `No past events to show yet. Stay tuned for our upcoming events!`               | change  | `No past events to show yet.`                                                     | Closing line: "Warm. Direct. No hype."; Site consistency (S7): there may be no upcoming event |

### src/pages/events/[slug].astro

2 strings read, 1 kept.

| File and line                      | Current wording                                                                 | Verdict | Proposed wording                                                                                                               | Rule                      |
| ---------------------------------- | ------------------------------------------------------------------------------- | ------- | ------------------------------------------------------------------------------------------------------------------------------ | ------------------------- |
| `src/pages/events/[slug].astro:17` | No description is set, so the default is used (see `src/layouts/Base.astro:15`) | change  | Use each event's own short description from its event file, the one the card on the Events page already shows. No new wording. | Site consistency (S1, S7) |

### src/pages/404.astro

5 strings read, 4 kept. The page also sets no description, so it shows the default (see the first table). The not-found wording is being changed by other work; this is what is on the branch.

| File and line            | Current wording    | Verdict | Proposed wording | Rule                                                                                                        |
| ------------------------ | ------------------ | ------- | ---------------- | ----------------------------------------------------------------------------------------------------------- |
| `src/pages/404.astro:19` | `View Past Events` | change  | `View events`    | Site consistency (S5): sentence case; the button leads to the Events page, which also lists upcoming events |

### src/pages/host.astro

15 strings read, 13 kept.

| File and line             | Current wording                                                                                                                      | Verdict | Proposed wording                                                                                                                  | Rule                                                 |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ | ------- | --------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------- |
| `src/pages/host.astro:22` | `London.js is a JavaScript meetup in London. Our events are held at host companies' venues.`                                         | change  | `London.js is a JavaScript meetup in London. Events take place at a host company's venue.`                                        | Site consistency (S2); Principle 5 (active)          |
| `src/pages/host.astro:47` | `A host offers its venue for an evening. London.js events are in-person evening meetups with several talks. All levels are welcome.` | change  | `A host offers its venue for an evening. We run in-person evening meetups. Each event has several talks. All levels are welcome.` | Site consistency (S2); Principle 5 (short sentences) |

### src/pages/speak.astro

15 strings read, 14 kept.

| File and line              | Current wording                                                                                                              | Verdict | Proposed wording                                                                                               | Rule                                        |
| -------------------------- | ---------------------------------------------------------------------------------------------------------------------------- | ------- | -------------------------------------------------------------------------------------------------------------- | ------------------------------------------- |
| `src/pages/speak.astro:55` | `London.js events are in-person evening meetups. Each evening has several talks. Events are held at a host company's venue.` | change  | `We run in-person evening meetups. Each event has several talks. Events take place at a host company's venue.` | Site consistency (S2); Principle 5 (active) |

### src/pages/code-of-conduct.astro

13 strings read, 12 kept. Only the site's own wording is reviewed: the page title and description, the heading, the source and licence section and the labels. The published code itself (lines 26 to 89, 11 strings) is not reviewed: it is published text under licence. One new line is proposed.

| File and line                                    | Current wording                                                        | Verdict | Proposed wording                                                                                                                                                                                                                         | Rule                                                                                                                                                             |
| ------------------------------------------------ | ---------------------------------------------------------------------- | ------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/pages/code-of-conduct.astro`, new, after 18 | No introduction: the page goes from the heading straight into the code | change  | `London.js is for everyone. Be respectful, be kind. This applies to every London.js event. Where the text below says "conference", read it as a London.js event. If something feels wrong, speak to a London.js organiser at the event.` | Principle 3 (culture, not compliance); Code of Conduct slide example; Site consistency (S7). The owner should confirm the sentence about events (Facts, item 11) |
| `src/pages/code-of-conduct.astro:105`            | `http://2012.jsconf.us/#/about` (link text)                            | change  | `the 2012 JSConf US about page`, with the link address unchanged                                                                                                                                                                         | Principle 4 (a web address read out letter by letter is hard to follow). The words come from the address itself; the owner decides, because the line is a credit |

### src/data/organisers.ts

6 strings read (roles and companies only), 6 kept. No string to change. The titles and companies are listed under "Facts for the owner to confirm".

| File and line               | Current wording | Verdict | Proposed wording | Rule |
| --------------------------- | --------------- | ------- | ---------------- | ---- |
| `src/data/organisers.ts:14` | none            | keep    | none             | none |

### src/data/stats.ts

1 string read (labels only: the as-of date), 1 kept. No string to change. The figures are listed under "Facts for the owner to confirm".

| File and line         | Current wording | Verdict | Proposed wording | Rule |
| --------------------- | --------------- | ------- | ---------------- | ---- |
| `src/data/stats.ts:3` | none            | keep    | none             | none |

### src/components/about/OrganiserCard.astro

3 strings read, 0 kept.

| File and line                                 | Current wording                 | Verdict | Proposed wording                                   | Rule                                                                                   |
| --------------------------------------------- | ------------------------------- | ------- | -------------------------------------------------- | -------------------------------------------------------------------------------------- |
| `src/components/about/OrganiserCard.astro:14` | `alt={organiser.name}`          | change  | `alt=""`, as on the home page                      | Site consistency (S3): the name is printed next to the photo, so it is announced twice |
| `src/components/about/OrganiserCard.astro:31` | `on LinkedIn`                   | change  | `LinkedIn`                                         | Site consistency (S3): same link as the home page, worded the same way                 |
| `src/components/about/OrganiserCard.astro:32` | `(opens in a new tab)` (hidden) | change  | `profile of {organiser.name} (opens in a new tab)` | Site consistency (S3)                                                                  |

### src/components/events/EventDetails.astro

16 strings read, 15 kept.

| File and line                                  | Current wording                                                                                     | Verdict | Proposed wording                                                                                                                                                                                                               | Rule                                                                                                   |
| ---------------------------------------------- | --------------------------------------------------------------------------------------------------- | ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------ |
| `src/components/events/EventDetails.astro:142` | `We are committed to providing a friendly, safe and welcoming environment for all. Please read our` | change  | `We are committed to a friendly, safe and welcoming environment for everyone. If something does not feel right, speak to a London.js organiser at the event. Please read our Code of Conduct.` with a full stop after the link | Principle 1 ("everyone"); Principle 3; Code of Conduct mention example; the sentence now ends properly |

### src/components/events/EventList.astro

1 string read, 0 kept.

| File and line                              | Current wording                      | Verdict | Proposed wording         | Rule                                                                                   |
| ------------------------------------------ | ------------------------------------ | ------- | ------------------------ | -------------------------------------------------------------------------------------- |
| `src/components/events/EventList.astro:10` | `No events to show yet. Stay tuned!` | change  | `No events to show yet.` | Closing line: "Warm. Direct. No hype." No page uses this default now, so it is a spare |

### Shared parts with nothing to change

| File and line                               | Strings read, kept | Note                                                                                          |
| ------------------------------------------- | ------------------ | --------------------------------------------------------------------------------------------- |
| `src/components/common/Button.astro:35`     | 1 read, 1 kept     | `(opens in a new tab)` hidden text for external buttons                                       |
| `src/components/events/EventCard.astro:32`  | 1 read, 1 kept     | `Hosted by`                                                                                   |
| `src/components/maps/Map.astro:24`          | 3 read, 3 kept     | Map `title`, `Open in OpenStreetMap` and its hidden hint                                      |
| `src/components/sponsors/Sponsors.astro:25` | 2 read, 2 kept     | Logo `alt` and hidden hint                                                                    |
| `src/components/about/AboutCard.astro`      | 0 read             | Wording comes in from the page that uses it                                                   |
| `src/components/events/EventSection.astro`  | 0 read             | Wording comes in from the page that uses it                                                   |
| `src/components/common/Card.astro`          | 0 read             | No wording                                                                                    |
| `src/components/common/CardSection.astro`   | 0 read             | Heading comes in from the page that uses it                                                   |
| `src/components/common/Container.astro`     | 0 read             | No wording                                                                                    |
| `src/components/common/Link.astro`          | 0 read             | No wording                                                                                    |
| `src/components/icons/` (eight files)       | 0 read             | No title, label or hidden text. Five icons are hidden from screen readers; see the note below |

The icons folder: `Arrow`, `Close`, `GitHub`, `Meetup` and `Menu` are marked `aria-hidden`. `LinkedIn.astro` is not, but the link around it has its own label (`src/components/layout/Header/Navigation.astro:54`). `Calendar`, `Clock` and `Location` are not used anywhere. Marking the LinkedIn icon hidden is a code change, outside this report.

## Facts for the owner to confirm

Statements the site makes that the repository cannot prove, one per line. Where the event files help, that is said.

1. `src/pages/about.astro:38`, `src/pages/host.astro:47`, `src/pages/speak.astro:55`: each event has "several talks". The July 2026 event file lists one talk. The others list two to four.
2. `src/pages/about.astro:39`, `src/pages/host.astro:22`, `src/pages/speak.astro:56`: events take place at a host company's venue. Six of the eleven event files give a venue whose name differs from the host's name. The files do not say whether the venue still belongs to the host.
3. `src/pages/host.astro:26`: "If your company has a venue". It is not stated whether a venue that is not a company's, such as a community space, can host.
4. `src/pages/host.astro:63`: hosts and sponsors appear "with their logo and a link on the event page and on the homepage". In the code they also appear on the Events page cards (`src/components/events/EventCard.astro:34`) and on the Host page itself (`src/pages/host.astro:71`), and only where an event file lists them.
5. `src/pages/about.astro:45`, `src/pages/host.astro:48`: all levels are welcome. The Speak page does not say whether first-time speakers are welcome.
6. `src/pages/about.astro:57`, `src/pages/speak.astro:59`: the organisers put the line-up together and publish each event on Meetup.
7. `src/components/home/Hero.astro:76`, `src/pages/events/index.astro:47`: joining the Meetup group means being notified when the next event is announced. This depends on each member's Meetup settings.
8. `src/data/stats.ts:4` to `:7`: 4,574 members (a fallback when Meetup cannot be reached), 24 events since the relaunch, a 4.7 rating from 517 Meetup reviews, "as of November 2026". The repository holds 11 event files, so it cannot prove 24. It does not say what "the relaunch" was (`src/components/home/ByNumbers.astro:15`).
9. `src/data/organisers.ts:14`, `:15`, `:21`, `:22`, `:28`, `:29`: the three roles and companies. Check each title as it is written, including `Program` in the first and the singular `Contract` in the second.
10. `src/components/layout/Footer/Footer.astro:14`, `src/components/events/EventDetails.astro:67`, `src/components/home/Hero.astro:53`: the name the copyright is held under, and whether every company listed as a sponsor was also the host.
11. `src/pages/code-of-conduct.astro:42`, `:71`: the published text refers to refunds. Do London.js events charge? The text also names Twitter (`:41`) and hotel security (`:81`). The page description (`:8`) says the code is for "London.js events"; the proposed introduction says it applies to every London.js event.

## Not checked

- The event files under `src/content/meetups/`: not reviewed, organisers' content. They were read only to test the facts above.
- Wording that comes from the event files at build time: titles, talks, speaker roles, refreshments, things to note and descriptions.
- The page head and the page-not-found wording are being changed by other work. This report covers what is on this branch, so the rows for `src/layouts/Base.astro` and `src/pages/404.astro` may need re-checking when that work lands.
- A Code of Conduct page may not exist on every branch. It exists on this one (`src/pages/code-of-conduct.astro`). Only the site's own wording is reviewed there, not the published code.
- Images, logos and photographs: their `alt` text is reviewed, the images themselves are not.
- The live site and a screen reader: nothing was run. Statements about what a screen reader announces come from reading the markup.
- Style files and any text effects they apply, such as capital letters on kickers.
- Test files and the helper code in `src/lib/` and `src/utils/`: they hold no visitor-facing wording.
