# scale0-templates

Official and community 1-click starter stacks for `scale0`. Every template is a standard project paired with a `scale0.toml`.

> **Early preview.** The templates hold configuration only (no application code yet), some ask for
> features that are not supported yet (GPU, spot), and `scale0 init --template` is planned. Website:
> [scale0.dev](https://scale0.dev)

## Usage

```bash
scale0 init --template nextjs-postgres-redis
scale0 up
```

## Planned Official Templates

* `nextjs-postgres-redis` — Next.js + PostgreSQL 18 + Redis + TLS
* `fastapi-gpu-worker` — FastAPI + Celery/Queue + NVIDIA GPU Worker (`min = 0`)
* `mcp-agent-sandbox` — AI Agent + MCP Server + Ephemeral Sandbox Runner
* `bun-api-postgres` — Bun + Hono + PostgreSQL 18

## License

MIT
