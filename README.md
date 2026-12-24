# Résidence Oasis

Résidence Oasis offers seven apartments near the beach in Filfila, Skikda. The site is prerendered in French, English, and Arabic. [Visit Résidence Oasis](https://residence-oasis.com/).

## Local development

Use Node.js 24 and the Bun version declared in `package.json`. `bun.lock` records the exact dependencies.

```bash
bun install --frozen-lockfile
cp .env.example .env.local
bun run dev
```

The dev server listens on port 5173 on every network interface: open `http://localhost:5173` here, or the `Network` address it prints from a phone on the same Wi-Fi. Use it on networks you trust. To enable availability, set `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` to the public project URL and publishable key. Both can stay empty to browse the site without a calendar connection. A `VITE_` variable is part of the browser build, so keep service credentials in the sync workflow's secrets.

| Command | What it does |
|---|---|
| `bun run generate` | Generate blog data, social cards, responsive images, sitemap and crawler files. |
| `bun run check` | Generate build inputs, then run TypeScript, Oxlint and unit tests. |
| `bun run test:coverage` | Run unit and integration tests with coverage. |
| `bun run build` | Generate inputs, prerender the site and finish the static assets in `build/client/`. |
| `bun run preview` | Preview the built site locally. |
| `bun run audit` | Check the locked dependencies against advisory data. |

Oxlint enforces correctness rules, hook dependencies and accessibility checks. The configuration omits React Compiler diagnostics for render purity and effect state updates because the project does not use React Compiler. It allows semantic roles where appropriate instead of enforcing the syntax preference for particular tags.

The coverage command reports line and function coverage for the modules loaded by the unit and integration suite. Bun's summary averages the reported percentages across those files. Browser tests separately exercise navigation, calendar permissions, and recovery from failed requests.

The browser suite uses the production build and intercepts calendar and authentication requests. To run it without connecting a Supabase project, build with the same synthetic settings as pull request CI.

```bash
VITE_SUPABASE_URL=https://residence-calendar.example.test \
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_test_fixture \
  bun run build
bun run browser:install
bun run test:e2e
```

## Routes and content

The root page leads to `/fr/`. The `/fr/`, `/en/`, and `/ar/` sites each include apartment listings and details, a gallery, contact and house rules, legal pages, and a paginated blog. Every public page receives localized metadata, a canonical URL, reciprocal language alternates and an appropriate share image. Articles are rendered from `src/content/blog/`. A sitemap and Markdown copies are generated during the build.

- Add each new public route to `react-router.config.ts` so it is included in the static build. Update the sitemap generator when adding a new page type.
- Edit rates and capacities in `src/data/pricing.ts`. The apartment pages, price filters, structured data and generated blog tables use that data.
- After you add or replace a photo in `public/assets/`, run `bun run images:gen` and commit the smaller copies with `scripts/image-fingerprints.json`. Without them, every deployment encodes the photo again.
- Read `WRITING.md` before you add or change an article. It lists the confirmed facts and what must never be written.
- `src/lib/seo.ts` and `src/lib/jsonld.ts` contain shared metadata and structured data. `scripts/generate-sitemap.mjs`, `scripts/generate-markdown.mjs` and `scripts/generate-agent-files.mjs` handle the corresponding static files.

The homepage photo itinerary uses native radio controls, with a finite `motion/mini` transition after selection. Apartment filtering uses the same timing tokens in `src/lib/motion-tokens.ts`. Keep content visible in the prerendered page, preserve native navigation, and remove spatial effects when reduced motion is requested.

## Availability and Airbnb sync

Each apartment calendar displays the current month, future availability, and the previous three complete calendar months of saved reservations. The site only reads bookings: it has no sign-in and no way to edit them. To block or free dates, use the Airbnb calendar; the sync below copies the change.

The [Airbnb sync workflow](.github/workflows/sync-airbnb.yml) uses server-side credentials and the configured feed for each apartment. It checks the feed before reconciling changes, preserves past and started reservations, and leaves manual blocks alone. If an empty feed would clear saved future reservations, the job fails and keeps those rows. Review that apartment's feed and the failed job before making any manual correction. For local investigation, the fixture tests exercise the reconciliation without accessing a real database.

## Deployment and rollback

The [pull request workflow](.github/workflows/quality.yml) installs locked dependencies, audits them, generates the build inputs once, and runs type checking, lint, test coverage and Chromium checks. It uses synthetic calendar settings. The [deployment workflow](.github/workflows/deploy.yml) runs the same checks on `main` with the public production calendar settings and uploads the tested `build/client/` directory to GitHub Pages. Its build job can only read; a second job publishes the tested artifact. It needs the repository secrets `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`. Two more are optional and turn on the live Google rating and reviews: `VITE_GOOGLE_MAPS_API_KEY` (a browser key restricted to the site's domains and to Places API (New)) and `VITE_GOOGLE_PLACE_ID`.

Actions are pinned to commits, with the release in a comment. Update both together.

After deployment, verify the production homepage, an apartment's availability, a blog link, and the sitemap. To roll back a release, revert the site change on `main` and let the deployment workflow publish again. Check the deployed commit and the same public pages after the rollback.

### AI agents

The build publishes a Markdown copy of every page at its address with `.md` at the end, `llms.txt`, `llms-full.txt` (the text of every French page except the articles) and `agents.json` (apartments, prices and the list of pages). `robots.txt` states what AI services may do with the content; change it in `src/lib/content-signal.ts`.

The build also publishes the catalogs that lead agents to the services below: the files under `/.well-known/` and `/auth.md`, written from [discovery.js](infra/worker/discovery.js). Every page links to them ([agent-links.ts](src/lib/agent-links.ts)). The upload to GitHub Pages leaves out folders that start with a dot, so [deploy.yml](.github/workflows/deploy.yml) asks for them.

The [Cloudflare Worker](infra/worker/index.js) at `https://agents.residence-oasis.com` adds what GitHub Pages cannot run: a search, an MCP server at `/mcp` and an A2A agent at `/a2a`. Both answer from `agents.json`, so a new price needs no new deployment of the Worker. They only read public data, estimate prices and send the guest to WhatsApp, Telegram or the phone.

The Worker has its own address because the main domain does not go through Cloudflare (see [Cloudflare](#cloudflare)). Its address does, so some networks do not reach it now and then. Visitors do not notice: only AI agents use it. The site cannot do three things without the proxy: send a page as Markdown for `Accept: text/markdown`, name the catalogs in a `Link` header, and give `/.well-known/api-catalog` and `/.well-known/oauth-protected-resource` their own content type.

An agent can sign up without a name to have its A2A tasks saved, as [auth.md](https://agents.residence-oasis.com/auth.md) explains ([anonymous flow of auth.md](https://workos.com/auth-md)). The code is in [signup.js](infra/worker/signup.js) and [a2a-tasks.js](infra/worker/a2a-tasks.js). Sign-ups and tasks are in a Cloudflare D1 database in the European Union and are deleted after at most 30 days. Visitors never see any of this, and a sign-up gives no access to the site or to bookings. The privacy policy describes what is stored: change both together.

In a browser with [WebMCP](https://developer.chrome.com/docs/ai/webmcp), each page also offers the tools of the MCP server to the visitor's own assistant ([browser-tools.ts](src/lib/browser-tools.ts)). Their descriptions are written into the build from [tools.js](infra/worker/tools.js), so publish the site and the Worker together after a change there. Other browsers load nothing for it. Chrome still keeps WebMCP behind a flag or an [origin trial](https://developer.chrome.com/origintrials/#/register_trial/4163014905550602241).

DNS says where the catalog and the two agents are ([DNS-AID](https://datatracker.ietf.org/doc/draft-mozleywilliams-dawn-dnsaid/), a draft). The records are in Cloudflare, DNS only: change them with the addresses they name.

| Name | Type | Content |
| --- | --- | --- |
| `_index._agents` | SVCB | `1 residence-oasis.com. alpn="h2" port=443` |
| `_index._agents` | TXT | `"well-known=ai-catalog.json"` |
| `mcp` | SVCB | `1 agents.residence-oasis.com. alpn="h3,h2" port=443` |
| `mcp` | TXT | `"proto=mcp" "path=/mcp"` |
| `a2a` | SVCB | `1 agents.residence-oasis.com. alpn="h3,h2" port=443` |
| `a2a` | TXT | `"proto=a2a" "well-known=agent-card.json"` |
| `_mcp._agents` | SVCB | `0 mcp.residence-oasis.com.` |
| `_a2a._agents` | SVCB | `0 a2a.residence-oasis.com.` |

To put the Worker online, publish the site first, because the Worker needs `agents.json`. Then:

1. Sign in with `bunx wrangler login`.
2. Create the tables: `bunx wrangler d1 migrations apply residence-oasis-agents --remote --config infra/wrangler.toml`. Run it again after each new file in `infra/migrations/`.
3. Set the key that signs the tokens, the first time only: `openssl rand -base64 32 | bunx wrangler secret put AGENT_SIGNING_KEY --config infra/wrangler.toml`. A new key ends every sign-up.
4. Run `bunx wrangler deploy --config infra/wrangler.toml`. The first time, Cloudflare also makes the DNS record and the certificate of `agents.residence-oasis.com`.
5. Check with `is-agent-ready audit https://agents.residence-oasis.com --a2a --auth`. Add `--active --authorized agents.residence-oasis.com` to also sign up, save a task and delete both.

After a change to the catalogs or the tools, publish the site and the Worker: both have them.

To take it offline, run `bunx wrangler delete --config infra/wrangler.toml`. The site works without it. The database stays until you run `bunx wrangler d1 delete residence-oasis-agents`.

### Cloudflare

Cloudflare holds the DNS records and the visit statistics. Its proxy is off since 24 December 2026: the domain points straight to GitHub Pages. On the Free plan the proxy gave some visitors addresses (`188.114.96.5`, `.96.7`, `.97.5`, `.97.7`) that networks in Algeria, Spain and Turkey do not reach, so the site timed out for them now and then.

| Name | Type | Content | Proxy |
| --- | --- | --- | --- |
| `residence-oasis.com` | A | `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153` | off |
| `residence-oasis.com` | AAAA | `2606:50c0:8000::153`, `2606:50c0:8001::153`, `2606:50c0:8002::153`, `2606:50c0:8003::153` | off |
| `www` | CNAME | `org-oasis.github.io` | off |

- **Keep the proxy off.** GitHub renews the HTTPS certificate itself, and only when the domain points to it. Browsers that visited before remember HTTPS for 6 months, so without a valid certificate they show an error that nobody can skip.
- **Rules:** the redirect, header and cache rules of the zone do nothing while the proxy is off. `/` picks the language in the browser ([root-redirect.tsx](src/routes/root-redirect.tsx)), and GitHub sends `www` to the main domain.
- **Headers:** GitHub Pages sends none of `public/_headers`. The part a page can set itself is in [root.tsx](src/root.tsx). `robots.txt` keeps the Markdown copies out of Google and Bing.
- **Web Analytics:** the pages carry the script ([web-analytics.ts](src/lib/web-analytics.ts)), and the privacy policy names it. Update the policy if you remove it.

## License

Private. © Résidence Oasis.
