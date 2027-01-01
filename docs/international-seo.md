# International SEO

## Audit and implementation

The initial production check found 404 responses for `/robots.txt` and `/sitemap.xml`. The homepage and Quran Reading page shared the generic title `SHIA TALEEM`. The sampled public pages lacked canonical links, and the login page lacked a `noindex` directive. The live Arabic article sample and Farsi course detail sample also displayed English main content.

- Added page-specific titles, descriptions, canonical links and Open Graph and X previews. English, Urdu, Arabic and Farsi pages with equivalent localized content use reciprocal `hreflang` and an English default.
- The sitemap lists canonical marketing pages, the five guides, current public courses, verified and published teacher profiles, and published articles. English-content course, teacher-detail, About and Pricing variants consolidate to English. The gallery and blog indexes consolidate English fallbacks without merging distinct localized content. The original English and built-in Farsi articles are paired only when both translations are publicly available.
- Login, password reset, auth callbacks, unauthorized pages, role portals, APIs and Vercel previews send `noindex`. Trial prefill and regional campaign parameters resolve to the same clean canonical URL as the main trial page. Course filters remain on the same URL.
- Added EducationalOrganization, WebSite, Course, course ItemList, BlogPosting, Person on published profile pages, ContactPage, FAQPage and BreadcrumbList structured data using visible content. Search presentation is determined by each search engine.
- Regional guides link to the relevant current courses, trial form, pricing and policies. Their focus is planning enrollment in a learner’s own time zone. The homepage catalog button leads to the course catalog.
- The first carousel image receives eager loading and high fetch priority, with later images at lower priority. No Core Web Vitals field measurements are available from this repository.

## Search intent and keyword map

These are editorial targets based on the services and page content. Check actual queries and demand in Search Console after the site has collected impressions. Titles below omit the automatic `| Shia Quran Learning Center` suffix.

| Page | Market | Intent | Primary phrase | Supporting phrases | SEO title | Description and content brief | Main action |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `/en` | Global | Compare an academy | online Shia Quran classes | Shia Quran academy online, Quran classes for kids and adults | Online Shia Quran Classes for Kids & Adults | Live courses, teacher review, class process, trial and progress. The first hero heading introduces live Quran learning. | Book a free trial |
| `/en/courses` | Global | Find a course | online Quran and Shia Islamic studies courses | Quran programs, online Islamic studies | Online Quran & Shia Islamic Studies Courses | Course catalog organised by subject, level, format and age. | View a course |
| `/en/teachers` | Global | Review a tutor | online Shia Quran teachers | online tutors, teaching languages | Online Shia Quran Teachers | Publish verified profiles showing subjects, teaching languages and availability where supplied. | View a teacher |
| `/en/pricing` | Global | Compare fees | online Quran class fees | monthly Quran class plans | Online Quran Class Fees & Monthly Plans | Explain lesson frequency, duration and the prices in the currencies displayed. | Compare plans or request a trial |
| `/en/free-trial` | Global | Book | free online Quran trial class | trial Quran lesson, online Quran assessment | Book a Free Online Quran Trial Class | Explain what information families provide and how a lesson is arranged. | Submit a trial request |
| `/en/countries/uk` | UK | Enrol | online Shia Quran classes UK | online Quran classes for kids UK, for adults UK, Quran class fees UK | Online Shia Quran Classes in the UK for Kids & Adults | GBP fees, local madrasah, GMT/BST, London, Birmingham and Manchester. | UK trial or WhatsApp |
| `/en/countries/usa` | USA | Enrol | Shia Quran classes in USA | online in USA, for kids USA, for adults USA, fees in USA | Shia Quran Classes Online in the USA for Kids & Adults | USD fees, time in each state, siblings. | US trial or WhatsApp |
| `/en/countries/canada` | Canada | Enrol | online Shia Quran classes Canada | online Quran classes for kids Canada, for adults Canada | Online Shia Quran Classes in Canada for Kids & Adults | CAD fees, teaching language, returning learners, time zones. | Canadian trial or WhatsApp |
| `/en/countries/australia` | Australia | Enrol | online Shia Quran classes Australia | online Quran classes Australia fee, for kids Australia, for adults Australia | Online Shia Quran Classes in Australia for Kids & Adults | AUD fees, daylight saving by state, weekends. | Australian trial or WhatsApp |
| `/en/locations/europe` | Europe | Plan lessons | online Shia Quran classes in Europe | European time zones, EUR Quran fees | Online Shia Quran Classes in Europe | City-level scheduling, payment currency, teaching language and study beyond recitation. H1 matches the SEO title. | Request a European trial |

The four country phrases come from Google Autocomplete for each country (December 2026). Autocomplete shows what people type but gives no search volumes; use Search Console or Keyword Planner for numbers. Searches shared by all four countries include “Shia Quran classes near me”, “Shia Quran teacher online”, “Shia Quran academy online” and “female Quran teacher online”.

The former `/locations/` guides for these four countries used the same titles and competed with the country pages. They now redirect permanently to `/en/countries/`. The four pages name each other with `en-GB`, `en-US`, `en-CA` and `en-AU` hreflang tags. Their extra content is in `src/content/priority-countries.ts`, and fees come from the Pricing data.

All course details are under `/en/courses/`. The visible course title supplies the H1 and the live summary supplies the description. SEO titles are in `src/content/course-search-titles.ts`; a new course uses its title plus “Online Course” until it is added there. Each page has its own curriculum, format, related course links and course-specific trial button.

| Course slug | Main search phrase | Secondary focus |
| --- | --- | --- |
| `quran-foundations` | beginner Quran classes for children online | Arabic letters and joining |
| `quran-reading` | online Quran reading classes | recitation fluency and correction |
| `quran-with-tajweed` | online Tajweed classes | recitation rules and pronunciation |
| `quran-memorization` | online Quran memorization classes | Hifz and structured revision |
| `quran-with-tafseer` | online Quran Tafseer course | meaning and context |
| `nahjul-balagha` | online Nahjul Balagha course | sermons, letters and wisdom |
| `sahifa-sajjadiya` | online Sahifa Sajjadiya course | supplications and their themes |
| `islamic-beliefs` | online Shia Islamic beliefs course | Usul al-Din |
| `shia-fiqh` | online Shia Fiqh classes | everyday rulings |
| `akhlaq-character` | Islamic character classes for children | manners and everyday habits |
| `seerah-prophet` | online Seerah of the Prophet course | the Prophet’s life and mission |
| `lives-of-ahlul-bayt` | online Ahlul Bayt history course | lives and teachings |
| `arabic-for-quran` | online Arabic for Quran course | Quran vocabulary and grammar |
| `duas-ziyarat` | online Duas and Ziyarat course | recitation, meaning and context |
| `islamic-studies-children` | online Shia Islamic studies for children | beliefs, worship, history and manners |

## Answer engines and AI assistants

- `/en/faq` answers the questions people ask before enrolling, in short self-contained sentences. The text is in `src/content/faq.ts`; fees come from the Pricing data.
- `/llms.txt` is a plain-text guide to the academy: facts, courses, fees, country pages and the same questions. It is generated from live data. Support for this file varies between AI products, so the normal pages stay the main source.
- Every FAQ answer sent as structured data is also in the page HTML, including closed accordion items.
- The home and About pages describe the academy with one shared profile (`academyProfile`), and other pages refer to it by the same `@id`. Add `sameAs` there once the academy has official social or directory profiles.
- `robots.txt` allows every crawler, including AI search crawlers.
- Structured data helps machines understand a page. It does not guarantee a rich result, a ranking or a mention by an AI assistant.
- Add the site to Bing Webmaster Tools as well, because some AI assistants use Bing results.

## Writing articles

Articles are written in **Admin → Blog**. Separate blocks with a blank line. Start a heading with `## ` or `### ` in a block of its own, put `- ` or `1. ` before every line of a list, and write links as `[text](/en/courses)` or `[text](https://example.com/)`. Every article ends with the free-trial box and links to other guides. The reading time shown is never longer than the text needs at 200 words a minute.

## Six-month editorial calendar

The suggested paths are slugs for future published articles under `/en/blog/`. Each proposed article should link to the listed guide or course and offer the stated next step. Have religious teaching content reviewed by a qualified Shia scholar before publication.

| Month | Working title and primary phrase | Market and intent | Suggested slug | Outline | Related page and CTA |
| --- | --- | --- | --- | --- | --- |
| 1 | How to choose an online Shia Quran academy · choose an online Shia Quran academy | Global, comparison | `choose-online-shia-quran-academy` | Teacher review, parent questions, trial and timetable checklist | About and Safeguarding → request a trial |
| 1 | What children gain from a regular Quran lesson · benefits of online Quran classes for kids | Global, informational | `benefits-of-online-quran-classes-for-kids` | Reading habits, clear feedback, realistic family expectations | Quran Foundations → view the course |
| 2 | Arabic-letter practice before Quran reading · learning Arabic letters for Quran | Global, informational | `arabic-letter-practice-for-quran` | Letter recognition, joining and short supervised practice | Quran Foundations → request a starting-level trial |
| 2 | How children can practise Tajweed online · Tajweed practice for children | UK and global, informational | `tajweed-practice-for-children` | Listening, repeating, teacher correction, home practice | Quran with Tajweed and UK guide → see class options |
| 3 | Planning Quran lessons around US school hours · after-school Quran schedule USA | USA, planning | `quran-lessons-around-us-school-hours` | Local time, work and school windows, backup slot and siblings | USA guide → request a trial window |
| 3 | Revising memorized Quran passages as a family · Quran memorization revision at home | Canada and global, informational | `family-quran-memorization-revision` | Repeat earlier passages, keep a revision log, share questions with a teacher | Quran Memorization and Canada guide → view the course |
| 4 | A Quran lesson timetable for the UK school term · Quran lessons UK school timetable | UK, planning | `quran-lessons-uk-school-term` | After-school routines, holidays and checking time after clock changes | UK guide → compare plans |
| 4 | Setting a recurring lesson time from Australia · online Quran scheduling Australia | Australia, planning | `online-quran-scheduling-in-australia` | City time zone, day change, calendars and weekend options | Australia guide → book a trial |
| 5 | Choosing a teaching language for Quran classes · Quran class teaching languages | Europe and global, comparison | `choosing-a-quran-teaching-language` | Home language, explanations, recitation, describing preferences | Europe and Teachers → ask the academy |
| 5 | What an online Shia Islamic studies course can cover · Shia Islamic studies curriculum for kids | Global, comparison | `shia-islamic-studies-curriculum-for-kids` | Age-appropriate beliefs, worship, history and character with reviewed examples | Islamic Studies for Children → view the course |
| 6 | Quran reading, Tajweed or Hifz · difference between Quran reading Tajweed and Hifz | Global, comparison | `quran-reading-tajweed-or-hifz` | Goals and starting points, sample learning paths, how the trial helps | The three corresponding courses → choose a trial |
| 6 | Questions parents can ask about Quran learning progress · how to follow Quran learning progress | Global, informational | `questions-about-quran-learning-progress` | Ask for feedback, revision priorities and next milestones | How It Works → contact the academy |

## Publishing and measurement

1. Confirm the public origin. The production site is `https://www.shiaquranlearningcenter.com`. If a different production hostname is chosen, set Vercel’s production `SITE_URL` and redeploy so canonical links, sharing links and the sitemap agree.
2. Add a URL-prefix property for the production origin in [Google Search Console](https://search.google.com/search-console). For HTML-tag verification, copy the tag’s `content` value into `GOOGLE_SITE_VERIFICATION`, redeploy, then use **Verify**. DNS verification is an option when the academy controls a custom domain. [Google verification instructions](https://support.google.com/webmasters/answer/9008080)
3. In **Sitemaps**, submit `sitemap.xml`. Inspect `/en`, `/en/courses`, a course detail and one regional guide using **URL Inspection**. Monitor indexed pages and search queries after Google crawls them. [Google sitemap instructions](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap)
4. Google Analytics 4 is off until `NEXT_PUBLIC_GA_MEASUREMENT_ID` is set in Vercel and the site is redeployed. Visitors are asked first, and nothing loads from Google unless they allow it. The answer can be changed from **Cookie settings** in the footer. Events: `free_trial_submitted`, `contact_submitted`, `whatsapp_click`, `country_trial_click`, `course_trial_click`, `regional_trial_click` and `phone_click`. Clicks on a country page, and trial requests started there, carry `country_page` (for example `uk`). Names, emails and phone numbers are never sent. In GA4, mark `free_trial_submitted`, `contact_submitted` and `whatsapp_click` as key events and register `country_page` as an event-scoped custom dimension.
   Visitors who decline are not counted, so use **Admin → Public requests** for the true number of trial requests; it shows the date and country of each one.
5. Obtain any verified teacher details, supported teaching hours, payment and cancellation terms and official social links the academy wishes to publish. Keep rates sourced from the pricing page and local-slot availability confirmed by the academy.

## Verification

- TypeScript, ESLint, 67 tests and the Next.js production build passed.
- The local production build returned 200 for all 63 sitemap URLs. Each had its own title, a single H1 and a self-canonical URL. The crawl also checked reciprocal homepage language tags, noindex on account and API routes, canonical trial query variants and 404 responses for missing content.
- Chrome checks covered the desktop course-to-trial flow and mobile regional-guide-to-trial flow, including the Farsi mobile menu. Crawler tests used fallback content because the configured local Supabase host could not be resolved. Separate tests used representative published, unpublished and unverified records to verify the database-backed sitemap and detail behavior.
- Live deployment, Search Console ownership verification and sitemap submission are publishing steps. Analytics requires the academy’s measurement destination.

## Source guidance

- [Google’s localized-page guidance](https://developers.google.com/search/docs/specialty/international/localized-versions)
- [Google’s canonical URL guidance](https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls)
- [Google’s indexing directive guidance](https://developers.google.com/search/docs/crawling-indexing/block-indexing)
- [Google’s structured data guidelines](https://developers.google.com/search/docs/appearance/structured-data/sd-policies)
