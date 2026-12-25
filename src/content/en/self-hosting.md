---
title: Deploying and operating it
description: ankacloud runs locally with Docker sandboxes or on any small server with managed cloud sandboxes, one long-running process and one SQLite file.
eyebrow: Deployment
---

## Requirements

The control plane is a long-running process: the reconciler needs to keep running, and both the web UI and memory API must stay reachable because sandboxes call back into them. It runs comfortably on any small VPS, a home NAS, or an always-on cloud instance.

You need Docker (or Python ≥ 3.11). Managed sandboxes also need a public address for the web UI and memory API; the local Docker stack needs neither a public address nor a cloud sandbox account.

## Running with Docker

Every release publishes a multi-arch (amd64/arm64) image to `ghcr.io/tao12345666333/ankacloud`, tagged `1.2.0`, `1.2`, `1`, and `latest`. One container is the whole control plane; the SQLite database and the agent's memory and config live in the `/data` volume.

```bash
docker run -d --name ankacloud --restart unless-stopped \
  -p 127.0.0.1:8000:8000 \
  -v ankacloud-data:/data \
  ghcr.io/tao12345666333/ankacloud:1

curl http://127.0.0.1:8000/api/health    # {"ok": true, "version": "1.2.0"}
```

Open <http://127.0.0.1:8000> and add a sandbox provider and a model provider in Settings. No environment file is required; environment variables are optional fallbacks for unattended installs. For a file-based configuration, copy `deploy/env.example` to `deploy/.env` and run `docker compose -f deploy/docker-compose.yml up -d`. To upgrade, run `docker compose pull && docker compose up -d`; to back up, snapshot the `ankacloud-data` volume. The container runs as an unprivileged user and listens on `0.0.0.0:8000` inside the container; put Tailscale Serve, Nginx, or Caddy in front of it for public access.

### Everything local: the Docker sandbox stack

The root `docker-compose.yml` also builds the agent image and mounts the Docker socket so the control plane can create one local container per thread. It needs no cloud sandbox account or public URL.

```bash
git clone https://github.com/tao12345666333/ankacloud.git
cd ankacloud
docker compose up --build
```

Open <http://127.0.0.1:8000>, add a model provider, then add **Local Docker** in Settings → Sandbox and make it the default. Local containers share the host kernel, and the mounted Docker socket is root-equivalent: use this path for local development and single-user self-hosting, not for untrusted code.

## Running from source

```bash
git clone https://github.com/tao12345666333/ankacloud.git
cd ankacloud
uv sync --frozen
uv run pytest -q        # full unit test suite; no external services or keys needed
uv run uvicorn ankacloud.main:app --host 127.0.0.1 --port 8000
```

Then open <http://127.0.0.1:8000> and add both providers in Settings. Alternatively, configure these optional environment fallbacks for unattended installs:

| Variable | What it is |
| --- | --- |
| `E2B_API_KEY` | API key for E2B cloud sandboxes |
| `OR_KEY` | LLM API key (OpenRouter or any OpenAI-compatible endpoint) |
| `OR_URL` | Endpoint URL, e.g. `https://openrouter.ai/api/v1` |
| `OR_MODEL` | Model name, e.g. `openai/gpt-4o` |

`E2B_API_KEY` and `OR_*` act only as fallbacks: once you configure default providers in the web Settings panels, sandboxes, Anka, and memory consolidation all prefer the database configuration.

## On a server (systemd)

```bash
sudo ./deploy/install.sh          # clones into /opt/ankacloud by default
sudo nano /etc/ankacloud/env      # optional environment fallbacks
sudo systemctl enable --now ankacloud
curl http://127.0.0.1:8000/api/health    # {"ok": true}
```

To update:

```bash
sudo ./deploy/update.sh
```

It pulls `origin/main`, runs `uv sync`, restarts the service, checks health, and rolls back automatically on failure.

SSE streaming works behind both Tailscale Serve and Nginx; an Nginx config template ships in `deploy/nginx.conf.example`.

## Public exposure and security

- Leave `ANKACLOUD_WEB_TOKEN` empty only for local development — an empty value disables authentication on the web API.
- Managed sandboxes reach the control plane via `ANKACLOUD_PUBLIC_URL` (or a dedicated `ANKACLOUD_MEMORY_PUBLIC_URL`). If the web UI stays on a private network such as Tailscale, exposing only the memory API path through a Cloudflare Tunnel is enough. Local Docker sandboxes use container networking instead.
- Telegram serves only users on the allowlist and silently ignores everyone else; an empty allowlist replies to nobody.

## Auto-deploy from GitHub

`.github/workflows/deploy.yml` runs the test suite on a **tag push**, then syncs to `/opt/ankacloud` via `deploy/update.sh`, restarts, checks health, and rolls back on failure.

## Next

- [Deployment notes in the repository](https://github.com/tao12345666333/ankacloud/blob/main/deploy/README.md)
- [Configuration: providers, repositories, secrets, and GitHub credentials](https://github.com/tao12345666333/ankacloud/blob/main/docs/configuration.md)
