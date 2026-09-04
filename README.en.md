# README (English)

![webMCP.jp](docs/assets/logo-horizontal.png)

Unofficial OSS with Japanese WebMCP samples, tests, verification notes, and technical docs.

WebMCP is a proposed Web API. Specs and browser implementations can change. This project does not claim W3C Recommendation status, universal browser support, or that WebMCP replaces MCP.

Japanese README: [README.md](./README.md)

## Repositories

| Name | Role | GitHub |
|---|---|---|
| `webmcp-jp` | This OSS | https://github.com/webmcp-jp/webmcp-jp |
| `webmcp-jp-site` | `webmcp.jp` site and ops | https://github.com/webmcp-jp/webmcp-jp-site |
| `webmcp.jp` | Public domain / brand | https://webmcp.jp |

Organization: [webmcp-jp](https://github.com/webmcp-jp)

## Quick start

```bash
# Node.js 22.13+
git clone https://github.com/webmcp-jp/webmcp-jp.git
cd webmcp-jp
npm test
npm start
```

Open `http://127.0.0.1:4173/` or `http://127.0.0.1:4173/examples/contact-form/`.

The local server serves the contact-form sample, one-line sample, other use-case pages, and `/sdk/`. It does not expose the repository root or `.git`.

Public Japanese form samples live on [webmcp.jp/samples](https://webmcp.jp/samples). This repository keeps the SDK, tests, and source samples. GitHub Pages remains a source preview; `npm run build:demo` writes the same tree to `demo-site/`.

## What this package does

- Registers Japanese **draft-only** tools on `document.modelContext`
- Keeps a normal HTML form UI that works without WebMCP
- Never final-submits from the tool path; a person confirms in the normal UI
- Reuses furigana, postal-code, and consent helpers
- Exports a site-verification adapter toolkit from `webmcp-jp/testing`

The npm package is not published to the registry yet. Use this repository as a local package.

```js
import { registerContactFormTool } from "webmcp-jp";
import { registerDraftTool } from "webmcp-jp/draft-tool";
```

One-line script for a normal form marked with `data-webmcp-contact`:

```html
<script type="module" src="/sdk/autoload.js"></script>
```

Autoload registers every `form[data-webmcp-contact]` on the page. Extra forms get unique tool names (`draft_contact_form_2`, or `data-webmcp-name` / `id`). Forms added later are observed and registered; removed forms are unregistered.

## Samples

| Use case | URL | Tool |
|---|---|---|
| Contact | `/examples/contact-form/` | `draft_contact_form` |
| Appointment | `/examples/appointment/` | `draft_appointment` |
| Estimate | `/examples/estimate/` | `draft_estimate_request` |
| Search filters | `/examples/search-filter/` | `draft_search_filters` |
| One-line SDK | `/examples/one-line-sdk/` | `draft_contact_form` |

React / Vue / vanilla snippets live under `examples/*-sdk/`.

## Tests

```bash
npm run check   # syntax-check + node:test
```

| Area | What it checks |
|---|---|
| Tool registration | `document.modelContext`-compatible register/unregister |
| Japanese I/O | name, furigana, address, message round-trip |
| Submit boundary | tool path does not final-submit |
| Normal UI | form works without WebMCP |
| SDK | exports/types, draft-only tools, unsupported fallback, autoload |
| Reusable toolkit | modelContext harness, Japanese normalization, draft-only/double-submit/fallback assertions |
| Static server | sample allowlist only; rejects `.git` / parent paths; survives malformed URLs |

CI runs `npm run check` on Node 22.13, 22, and 24.

## Verify your own site

Connect site-specific form operations through an adapter and run the same Node.js safety-boundary checks:

```bash
npm run verify:site -- examples/site-verification-adapter.mjs
```

Helpers and types are exported from `webmcp-jp/testing`. This is a `node-automated` adapter check; it does not prove native browser support or production delivery. See [the Japanese testing toolkit guide](docs/10-testing-toolkit-guide.md).

Record browser/native runs in `results/` with `git rev-parse HEAD`. Do not treat a dirty working tree SHA as the final commit.

## Docs

Most technical docs are in Japanese:

- [SDK guide](docs/09-sdk-guide.md)
- [Testing toolkit](docs/10-testing-toolkit-guide.md)
- [Japanese form template](docs/11-japanese-form-template.md)
- [Verification notes](docs/verification.md)

## License

Apache License 2.0. See `LICENSE`.

## Not included

Site CMS, GTM, Stripe, SaaS, association/certification ops. Those belong in [`webmcp-jp-site`](https://github.com/webmcp-jp/webmcp-jp-site).

External Issues/PRs that post on behalf of the project need operator approval.
