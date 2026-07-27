# Deployment

urus.my is a static Astro build (`output: 'static'`) served by **Cloudflare Pages**.

## What lives in the repo

- **`wrangler.toml`** — `name = "urus-my"` and `pages_build_output_dir = "dist"`.
  This is the only Pages setting Wrangler reads from the repo; it points
  Cloudflare at the built output directory.
- **`.nvmrc`** — the pinned Node version. Cloudflare Pages reads `.nvmrc`
  automatically to pick the build image's Node runtime, so the version is
  defined once and shared with CI (`actions/setup-node` reads the same file).

## Dashboard settings (cannot live in the repo)

Set these once in the Cloudflare dashboard under **Workers & Pages → urus-my →
Settings → Build**:

| Setting                | Value                                                                                                                       |
| ---------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| Production branch      | `main`                                                                                                                      |
| Build command          | `npm run build`                                                                                                             |
| Build output directory | `dist`                                                                                                                      |
| Root directory         | `/` (repo root)                                                                                                             |
| Node version           | matches `.nvmrc` (read automatically; if pinning explicitly, set the `NODE_VERSION` environment variable to the same value) |

Notes:

- `npm run build` runs the Astro build, then the `postbuild` script runs Pagefind
  over `dist`, and the build-time integrations emit the OG images and the service
  worker into `dist`. Cloudflare needs no extra step for any of that.
- `npm ci` is used by the build image automatically because a `package-lock.json`
  is present; no override needed.
- The project uses `sharp` at build time (OG image generation). It is declared as
  an explicit `devDependency`, so a clean `npm ci` on the build image installs it.

## Things intentionally NOT committed

- **Account ID and project name binding to a Cloudflare account** — created when
  the project is connected in the dashboard, or supplied via
  `CLOUDFLARE_ACCOUNT_ID` / `CLOUDFLARE_API_TOKEN` if deploying with Wrangler from
  CI. No account id or API token is stored in the repo.
- **Custom domain / DNS** — `urus.my` is attached to the Pages project under
  **Custom domains** in the dashboard.

## Deploy flow

Connect the GitHub repo to the Pages project. Every push to `main` triggers a
production deploy; pull requests get preview deployments automatically. CI
(`.github/workflows/ci.yml`) gates merges to `main` on tests, build, Lighthouse
and e2e before a production deploy happens.
