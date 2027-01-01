# scale0-templates

Ready-made ways to deploy on [scale0](https://scale0.dev). A template is an ordinary project: a `scale0.toml`, a small manifest (`.scale0/template.json`) and, where it has code, a `Dockerfile`. What you deploy is yours: change anything.

## Use one

```bash
mkdir my-app && cd my-app
scale0 init --template umami --name my-app
scale0 remote deploy my-app/default
```

Passwords and keys are generated for you, and the ones you need are printed once. The dashboard offers the same templates with one click.

## Templates

| Template | What it is | Version | Licence | First sign-in |
| :--- | :--- | :--- | :--- | :--- |
| `nextjs-postgres-redis` | Next.js starter with PostgreSQL 18 and Redis | 1.0.0 | MIT | no accounts |
| `api-worker-cron` | HTTP API, worker and scheduled job | 1.0.0 | MIT | API key |
| `openclaw` | Personal AI assistant | 2026.12.26 | MIT | gateway token |
| `hermes-agent` | AI agent with memory, reachable by API | 1.1.2 | MIT | API key |
| `librechat` | Private chat app for AI models | 0.9.0 | MIT | password page |
| `activepieces` | Workflow automation | 0.95.0 | MIT | password page |
| `uptime-kuma` | Uptime monitoring | 2.5.14 | MIT | password page |
| `umami` | Web analytics | 3.5.1 | MIT | password page |
| `vaultwarden` | Password manager server | 1.38.0 | AGPL-3.0-only | invitation only |

Each app is its authors' work under its own licence. LibreChat keeps its data in MongoDB, which is licensed under the SSPL.

**Password page:** apps that give the administrator's account to whoever arrives first start behind a sign-in page. Make your account, then delete the `password` line from `scale0.toml` and deploy again.

**Upgrading:** take a backup, then `scale0 template upgrade <name>`. It takes the newer images and new secrets and leaves your other lines alone.

## Licence

MIT, for the templates themselves.
