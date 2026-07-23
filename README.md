# urus.my

Plain answers to Malaysian government procedures. What it costs, what you bring, and what usually goes wrong.

Official government information is spread across portals organized by who you are rather than what you need to do, and the document checklists published by different offices contradict each other. This site puts one procedure on one page, in Malay and English, with every claim linked back to the government source it came from.

No accounts. No ads. No data collected.

## Status

Early. The design spec is in [`docs/superpowers/specs/`](docs/superpowers/specs/). Implementation has not started.

## How it works

Each procedure is a Markdown file in `src/content/procedures/`. The site is built with Astro and served as static files, so a correction is a pull request rather than a database edit.

Every page carries the date it was last verified. Past six months it says so, because government fees and forms change and stale information is worse than none.

## Contributing

Found something wrong? Fee changed, form moved, office closed? Open an issue or send a pull request against the relevant file. Include the government URL you got it from.

## Disclaimer

This is a community reference, not an official government service. The official source linked on each page governs. Verify before you travel to a counter.

## Licence

Content is CC BY 4.0. Code is MIT.
