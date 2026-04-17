# Lightspeed MCP

MCP server for **Lightspeed Restaurant K-Series**, hosted on **Cloudflare Workers**.
Exposes restaurant data (sales, products, receipts, …) to LLM clients (Claude
Desktop, Claude Code, custom agents) via the Model Context Protocol, so that
every downstream project can consume Lightspeed data without re-implementing
the integration.

See [`docs/lightspeed-k-series.md`](docs/lightspeed-k-series.md) for the
Lightspeed API knowledge base.

## Status

Phase 1 – scaffolding. A `ping` tool and a static `list_configured_businesses`
tool are wired up. Real Lightspeed endpoints land in Phase 2+.

## Architecture

```
LLM client ──HTTPS──▶ Cloudflare Worker (this repo)
                         │
                         ├─ Durable Object: LightspeedMcpAgent (MCP session)
                         ├─ KV binding TOKENS (access-token cache per business)
                         └─ Secrets: MCP bearer + Lightspeed OAuth credentials
                                     │
                                     ▼
                            Lightspeed K-Series REST API
```

Two auth layers:

1. **Client → MCP**: `Authorization: Bearer <MCP_BEARER_TOKEN>` (shared secret).
2. **MCP → Lightspeed**: OAuth2 refresh-token flow, one refresh token per
   configured business (`LALA`, `ISOPI`), cached access tokens in KV.

## Environments

| Env        | Hostname                  | Lightspeed base URL                     |
| ---------- | ------------------------- | --------------------------------------- |
| Staging    | `mcp-staging.isopi.bio`   | `https://api.trial.lsk.lightspeed.app`  |
| Production | `mcp.isopi.bio`           | `https://api.lsk.lightspeed.app`        |

## Endpoints

| Path      | Purpose                                                 |
| --------- | ------------------------------------------------------- |
| `/health` | Unauthenticated liveness probe.                         |
| `/mcp`    | Streamable HTTP MCP transport (requires bearer token).  |
| `/sse`    | Legacy SSE MCP transport (requires bearer token).       |

## Local dev

```bash
npm install
cp .dev.vars.example .dev.vars   # fill in local secrets
npm run dev                       # wrangler dev, http://localhost:8787
```

Hit `GET http://localhost:8787/health` to sanity-check.
Point an MCP client at `http://localhost:8787/mcp` with the matching bearer
token.

## Bootstrap on Cloudflare

Once per environment:

```bash
# 1. Create the KV namespace and copy the returned id into wrangler.toml
wrangler kv namespace create TOKENS --env staging
wrangler kv namespace create TOKENS --env production

# 2. Set secrets
wrangler secret put MCP_BEARER_TOKEN         --env staging
wrangler secret put LIGHTSPEED_CLIENT_ID     --env staging
wrangler secret put LIGHTSPEED_CLIENT_SECRET --env staging
wrangler secret put LIGHTSPEED_LALA_REFRESH  --env staging
wrangler secret put LIGHTSPEED_ISOPI_REFRESH --env staging
# Repeat with --env production.

# 3. Deploy
npm run deploy:staging
npm run deploy:production
```

The custom domain routes (`mcp.isopi.bio`, `mcp-staging.isopi.bio`) require the
`isopi.bio` zone to be active on the Cloudflare account running the deploy.

## Repo layout

```
src/
├── index.ts                # Worker entry + auth + routing
├── env.ts                  # Env bindings + business key types
├── auth.ts                 # Bearer-token check for the MCP edge
├── mcp/
│   ├── agent.ts            # LightspeedMcpAgent (Durable Object)
│   └── tools/              # One file per MCP tool
└── lightspeed/
    ├── client.ts           # Typed REST client
    ├── auth.ts             # OAuth2 refresh + token cache (KV)
    └── types.ts            # Zod schemas for API responses

docs/
└── lightspeed-k-series.md  # API knowledge base
```

## Roadmap

- **Phase 0 – Decisions** (done)
- **Phase 1 – Scaffolding** (this commit)
- **Phase 2 – OAuth refresh + `list_businesses` end-to-end** (waiting on API access)
- **Phase 3 – Read tools**: sales, receipts, products, floors/tables, staff
- **Phase 4 – Hardening**: rate-limit back-off, audit log, error mapping, tests
- **Phase 5 – Deploy staging + production on `isopi.bio`**
- **Phase 6 – Write tools** (only if needed)
