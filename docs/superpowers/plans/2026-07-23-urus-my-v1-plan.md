# urus.my v1 implementation plan

Spec: `docs/superpowers/specs/2026-07-23-urus-my-design.md`
Date: 2026-07-23

## Global constraints

These bind every task. Violating any of them is a defect regardless of what an individual task says.

**Stack is fixed.** Astro 7 with TypeScript in strict mode, content collections for all content, Pagefind for search, static output only. No React, Vue, Svelte, or Preact. Interactive behaviour is written as a plain `<script>` block in the Astro component. No CSS framework, no Tailwind. Hand written CSS in a single global stylesheet plus scoped component styles.

**No runtime backend.** `output: 'static'`. No API routes, no server side rendering, no database, no environment variables required to build. If a feature cannot be done at build time or in the browser, it is out of scope.

**No accounts, no tracking, no third party requests at runtime.** No analytics scripts, no Google Fonts, no CDN links. Fonts are system stack. Any asset the page needs is served from the same origin.

**Language codes are `ms` and `en`.** Malay is the default and lives at the site root. English lives under `/en/`. Never abbreviate Malay as `my`, which is the country code and already used in the domain.

**Content is never invented.** Fees, durations, and document lists come only from the government URL cited in the same file. When a real value cannot be confirmed from a cited source, the task must stop and report rather than guess a plausible number. This is the one rule whose violation makes the whole project worthless.

**Every procedure file carries `last_verified` and at least one `official_url`.** The build fails when either is missing.

**Commit style.** Conventional Commits for the subject line. Body explains why when the reason is not obvious from the diff. Sign off with:

```
Co-Authored-By: Claude Opus 4.8 <noreply@anthropic.com>
```

**Tests run before any commit is reported as done.** Report the command run and its output.

## Directory layout

```
src/
  content/
    procedures/        Malay source, one .md per procedure
    procedures-en/     English counterpart, same id
    config.ts          Zod schemas for both collections
  components/
  layouts/
  pages/
    index.astro
    prosedur/[id].astro
    en/index.astro
    en/procedure/[id].astro
  styles/global.css
tests/
  e2e/                 Playwright
  unit/                node:test
```

---

## Task 1: Project scaffold and content schema

Initialise the Astro project and define the content model. No pages beyond a placeholder yet.

Set up Astro 5 with TypeScript strict, `output: 'static'`, and the site URL `https://urus.my`. Add `astro:content` collections named `procedures` and `proceduresEn`.

The `procedures` schema requires: `id` (string, kebab case), `title_ms`, `title_en`, `agency`, `agency_short`, `category` (enum: `identiti`, `kenderaan`, `cukai`, `perniagaan`, `keluarga`, `kewangan`), `last_verified` (date, coerced), `verified_by` (string), and `variants` (array, minimum one). Each variant requires `id`, `label_ms`, `label_en`, `fee`, `duration`, `can_do_online` (boolean), and `official_url` (URL).

The `proceduresEn` schema requires `id` and `variants` where each variant carries only `id` and `label_en`. Everything else is inherited from the Malay source at render time.

Add a build time validation module that runs during the build and throws when: a `procedures` entry has no matching `proceduresEn` entry with the same id, the two disagree on the set of variant ids, or a body is missing any of the five required headings (`Siapa layak`, `Dokumen kena bawa`, `Langkah`, `Jebakan biasa`, `Rujukan rasmi`).

Write unit tests under `tests/unit/` covering: a valid procedure passes, a missing `last_verified` fails, a bad category fails, mismatched variant ids across languages fail, and a body missing `Dokumen kena bawa` fails. Use fixture content, not the real content files.

Include one fixture procedure per collection so the build has something to validate. Fixtures live under `tests/fixtures/`, not in `src/content/`.

Also add `.editorconfig`, a `prettier` config, and npm scripts for `dev`, `build`, `preview`, `test`, and `test:e2e`.

## Task 2: Layout, procedure page, and the checklist

Build the page a visitor actually reads. Malay routes only in this task.

`src/pages/prosedur/[id].astro` renders one procedure from a static path per entry.

Page order matters and is part of the spec. The summary panel comes first, above the fold, showing fee, duration, and a prominent badge that reads either "Boleh buat online" or "Kena pergi kaunter" based on `can_do_online`. Then the variant switcher. Then the body sections in file order.

The variant switcher is a set of buttons, one per variant. Selecting one updates the summary panel values, the `official_url` link, and the checklist, without a page reload. Selection persists in `localStorage` under a key scoped to the procedure id, so returning to the page restores the last chosen variant.

The `Dokumen kena bawa` section renders as a checklist rather than a bullet list. Each item is a checkbox with a label. Tick state persists in `localStorage` keyed by procedure id and variant id together, because the document list differs per variant and stale ticks from another variant would mislead. Include a visible "Kosongkan senarai" control that clears the ticks for the current variant only.

All of this is one `<script>` block. No framework.

The base layout carries the site header, a footer with the disclaimer that the official source governs, and correct `lang` attributes.

Write Playwright tests under `tests/e2e/` covering: the summary badge reflects `can_do_online`, switching variants updates the fee and the checklist together, tick state survives a reload, tick state does not leak across variants, and the clear control empties only the current variant.

## Task 3: Freshness, sourcing, and the correction path

Make the trust machinery visible on every page.

Render `last_verified` on each procedure page as a human readable date with the verifier's handle. When the date is more than six months before build time, the page also renders a warning that the information may be out of date. Compute the threshold from a single named constant, not an inline number.

Below the warning, render a "Lapor maklumat salah" link that opens a prefilled GitHub issue against `NikFarees/urus-my`. The prefilled body must name the procedure file path, the procedure id, and the current `last_verified` date, so a reporter does not have to find them.

The `Rujukan rasmi` section renders as a list of links that open in a new tab with `rel="noopener noreferrer"`. Every link shows its hostname alongside the link text, so a reader can see at a glance that it points at a `gov.my` domain.

Write unit tests for the staleness calculation covering the boundary: exactly six months old is not stale, one day past is stale. Inject the comparison date rather than reading the clock inside the function.

## Task 4: Search

Wire Pagefind and build the search interface.

Pagefind indexes `dist` after the Astro build. Add it as a postbuild npm script. The index must cover both Malay and English pages and must include the agency name and the procedure title in the indexed text.

The homepage carries the search box as its main element, not a header afterthought. Results appear as you type, showing procedure title, agency short name, and the online or counter badge.

Malay stemming through Pagefind is unverified, which the spec flags as a risk. Add a synonym map that expands common colloquial queries to their formal equivalents before querying: `saman` also matches `kompaun`, `IC` also matches `MyKad` and `kad pengenalan`, `lesen` also matches `lesen memandu`, `cukai` also matches `LHDN` and `e-Filing`. Keep the map in one exported constant so it can grow.

The search box must work with the keyboard alone and must not require JavaScript to render the page itself. When JavaScript is unavailable, the homepage still lists every procedure grouped by category.

Write a Playwright test covering: searching a Malay term finds the procedure, searching the English term finds the same procedure, and searching a colloquial term covered by the synonym map finds it.

## Task 5: English routes and language switching

Add `/en/` and `/en/procedure/[id]` mirroring the Malay routes, rendering body prose from `proceduresEn` while inheriting fee, duration, `can_do_online`, and `official_url` from the Malay source of truth.

The language switch appears in the header on every page and links to the same procedure in the other language, not to the homepage. Landing on `/en/procedure/renew-pasport` and switching must arrive at `/prosedur/renew-pasport`.

Set `hreflang` alternate links in the head of both language versions.

Playwright test: switching language from a procedure page lands on the same procedure, and the fee shown is identical in both languages.

## Task 6: Seed content

Author the first three procedures for real, in both languages: `renew-pasport`, `tukar-alamat-mykad`, and `semak-bayar-saman`.

Every fee, duration, and document requirement must be traceable to a government URL cited in that file's `Rujukan rasmi`. Fetch the sources and read them. Where the government's own pages disagree, which the spec documented for passport renewal, model the disagreement as separate variants rather than picking a winner.

`Jebakan biasa` is the section that justifies the site. Fill it only with things a source actually states or that the government's own forms imply, such as photo specifications or which documents need photocopies. Do not write folklore.

If a value cannot be confirmed from a citable government source, stop and report it rather than filling the gap. A wrong fee is worse than a missing page.

Set `last_verified` to the date the work is done and `verified_by` to `@nikfarees`.

Remove the placeholder fixture content from `src/content/` if any remains there.

## Task 7: Offline, print, and sharing

Add a service worker that caches the shell and every visited procedure page, so a procedure read once opens in a queue with no signal. Cache strategy is stale while revalidate. The worker must never cache a stale page silently past seven days without revalidating.

Add a print stylesheet that renders a procedure page as a single clean sheet: checklist and summary panel kept, navigation, search, and footer dropped. Checkboxes print as empty squares that can be ticked with a pen.

Generate a static Open Graph image per procedure at build time showing the procedure title, the agency, and the first few checklist items. Generate them as SVG converted to PNG at build time with no runtime dependency.

Playwright test: the print stylesheet hides navigation and keeps the checklist, and the service worker serves a previously visited procedure page while offline.

## Task 8: Continuous integration

Add a GitHub Actions workflow that runs on pull requests and on pushes to `main`.

The workflow runs the unit tests, builds the site, runs the Playwright suite against the built output, and runs a link checker over every `official_url` and every URL inside `Rujukan rasmi`. Government sites reorganise often, so a dead citation fails the build rather than warning.

The link checker allows a fifteen second timeout per URL and retries once before failing, because government hosts are slow.

Add a Lighthouse CI step with a performance budget appropriate for a slow mobile connection. Fail the build below 90 on performance or accessibility.

Add the Cloudflare Pages build configuration: build command, output directory, and Node version pinned to the version in `.nvmrc`.

---

## Out of scope for v1

The remaining seven seed procedures, the contribution web form, life event bundles, calendar reminders, crowdsourced wait times, the office locator, and the public JSON API. All are recorded in the spec's deferred section.
