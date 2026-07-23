# urus.my design spec

Date: 2026-07-23
Status: approved, ready for implementation planning

## Problem

Finding out what you need to do to complete a Malaysian government procedure is harder than doing the procedure itself.

Three things go wrong today:

The official portal at malaysia.gov.my is organized by persona (warga emas, OKU, pelajar) rather than by task. To find "how do I change the address on my MyKad" you must already know that JPN owns it. That is backwards from how people search.

The document checklists live in PDFs that contradict each other. Immigration's Canberra office publishes one passport renewal checklist, Melbourne publishes another, imi.gov.my publishes a third, and Wisma Putra publishes a fourth dated August 2022. They differ. Nobody tells you which one applies to you.

The gap gets filled by ad-funded SEO blogs. They rank well, they go stale, and there is no way to tell whether the fee quoted is from this year or from 2019.

A fourth thing is getting worse: the new MyGOV app requires MyDigital ID. Government information is moving behind a login. A public reference that needs no account becomes more useful over time, not less.

Nothing in the Malaysian open source scene covers this. The existing projects (malaysia-api, Sinar Project's resource list) are data API projects. None of them answer "what do I bring to the counter."

## What we are building

A static, bilingual, no-login reference site. One page per government procedure. Each page answers four questions in this order: can I do this online, what does it cost, what do I bring, and what goes wrong.

Content lives as Markdown files in the repository. Corrections arrive as pull requests. There is no database and no admin panel.

## Non-goals

No user accounts, ever. No login means no PDPA obligations, no auth code, and nothing worth attacking.

No form submission on behalf of users. We tell you what to bring. We do not touch your data or talk to any government system.

No scraping of government sites in v1. Content is hand-curated and cited. Automated freshness checks come later, if at all.

## Architecture

Astro with content collections, deployed as static files to Cloudflare Pages. Search runs client side through Pagefind against a prebuilt index. One interactive island, the checklist. Everything else is HTML.

The stack choice follows from the constraints. Free hosting means the site cannot die from an unpaid invoice. No server means no maintenance window and no security patching. Content in git means the contribution model needs no code.

A Zod schema validates every procedure's frontmatter at build time. A file missing `last_verified` or `official_url` fails the build rather than shipping a page nobody can trust.

## Data model

Each procedure is one Markdown file under `src/content/procedures/`.

```yaml
---
id: renew-pasport
title_ms: Perbaharui pasport Malaysia
title_en: Renew Malaysian passport
agency: Jabatan Imigresen Malaysia
agency_short: JIM
category: identiti
last_verified: 2026-07-23
verified_by: "@nikfarees"
variants:
  - id: dalam-negara-dewasa
    label_ms: Di Malaysia, umur 18+
    label_en: In Malaysia, age 18+
    fee: "RM200 (5 tahun), RM100 (pelajar dan warga emas)"
    duration: "1 hari bekerja"
    can_do_online: true
    official_url: https://www.imi.gov.my/...
  - id: luar-negara-dewasa
    label_ms: Di luar negara, umur 18+
    label_en: Overseas, age 18+
    fee: "Setara RM200 dalam mata wang tempatan"
    duration: "7 hingga 14 hari bekerja"
    can_do_online: false
    official_url: https://www.kln.gov.my/...
---
```

Variants are in the model from day one because the research showed the answer genuinely changes with location and age. Retrofitting them later would mean rewriting every file that already exists.

Fee and duration sit on the variant, not the procedure, for the same reason. The overseas passport fee is not the domestic fee.

The body of the file uses fixed section headings so the renderer can find them:

```markdown
## Siapa layak
## Dokumen kena bawa
## Langkah
## Jebakan biasa
## Rujukan rasmi
```

`Dokumen kena bawa` is parsed into the tickable checklist. Every item in `Rujukan rasmi` carries the government URL the claim came from.

Translation is split by length rather than by file. Short strings that must stay aligned with structure (titles, variant labels) carry `_ms` and `_en` suffixes in the frontmatter, because a variant label separated from its variant id drifts out of sync. Body prose lives in a parallel file under `src/content/procedures-en/` sharing the same `id`, so a translator can rewrite whole sections without touching the Malay source or risking a merge conflict in shared frontmatter.

The build fails if a Malay procedure has no English counterpart, or if the two disagree on variant ids.

## Features for v1

Search is the front door. The search box accepts what you want to do rather than which agency owns it. Pagefind indexes Malay and English together, tolerates typos, and needs no backend. Typing "saman" and typing "traffic fine" both work.

The document checklist is the artifact people actually want. Items tick off, state persists in localStorage keyed by procedure and variant, and the page prints cleanly on one sheet.

The variant switcher sits above the checklist. Changing from "di Malaysia" to "di luar negara" swaps the fee, the duration, the online badge, and the checklist together.

A summary panel at the top of every page shows the fee, the processing time, and whether you can do it online or must physically attend. These are the questions people ask first, so they appear before any scrolling.

The `Jebakan biasa` section carries the things no government page will tell you. The photo background must be pure white. The counter stops issuing queue numbers before it closes. Photocopies must be single sided. This section is the reason someone forwards the link to a friend.

Freshness is visible rather than assumed. Every page shows when it was last verified and by whom. Past six months the page displays a warning that the information may be out of date. That warning doubles as the prompt to contribute, with a button that opens a prefilled GitHub issue naming the file and the date.

Every factual claim links to the government page it came from. This is what separates the site from the ad blogs that outrank the government today.

The site works offline through a service worker and prints without styling artifacts, because the moment you need the checklist most is while standing in a queue with one bar of signal.

Sharing is designed for WhatsApp. Each procedure has its own URL and an Open Graph image showing a preview of the checklist. Malaysians forward links in chat rather than bookmarking them, so the link preview has to carry the value on its own.

Everything ships in both Malay and English.

## Seed content

Ten procedures for v1, chosen for search volume and for how badly the official documentation handles them:

renew pasport, tukar alamat MyKad, renew lesen memandu, semak dan bayar saman, daftar SSM enterprise, e-Filing LHDN, pengeluaran EPF, daftar nikah, sijil kelahiran, dan urusan selepas kematian.

## Deferred

These are recorded so they do not get rebuilt as surprises later. None of them ship in v1.

A web form that opens pull requests on behalf of non-technical contributors. This is the single highest value addition once the site has traffic, because it removes the GitHub account requirement.

Life event bundles, where "ahli keluarga meninggal" chains six procedures in the order you must do them. High value and hard to get right, which is why it waits.

Downloadable `.ics` calendar reminders for passport and licence expiry. No accounts needed, so it stays inside the non-goals.

Crowdsourced counter wait times, an office locator with real cut-off hours, a public JSON API, and live figures pulled from developer.data.gov.my.

## Testing

Schema validation runs at build time and is the primary safety net. A malformed procedure cannot reach production.

A link checker runs in CI against every `official_url` and every URL in `Rujukan rasmi`. Government sites reorganize often, and a dead citation undermines the whole premise of the site.

A build-time check fails if any procedure lacks a `Dokumen kena bawa` section, since that section is the product.

Playwright covers three paths: search finds a procedure by Malay and by English term, ticking checklist items survives a page reload, and switching variants updates the fee and the checklist together.

Lighthouse runs in CI with a performance budget. The site must stay usable on a slow connection.

## Risks

Content rot is the real failure mode. A site full of 2026 fees read in 2029 is worse than no site. The freshness badge is the mitigation, and it works only if someone acts on it. If contributions never materialize, the honest options are to reduce scope to procedures that change rarely, or to shut it down loudly rather than let it decay quietly.

Government sites may object to their content being restated. The mitigation is to link rather than copy, to cite every claim, and to state plainly on every page that the official source governs.

Malay language search quality through Pagefind is unverified. If stemming turns out to be poor, the fallback is a hand maintained synonym list mapping colloquial terms to formal ones, for example "saman" to "kompaun".
