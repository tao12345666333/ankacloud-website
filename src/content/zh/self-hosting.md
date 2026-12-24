---
title: 部署与运维
description: ankacloud 既可通过本地 Docker 沙箱运行，也可在任意小型主机上搭配云端沙箱运行，只需一个常驻进程和一个 SQLite 文件。
eyebrow: 部署运维
---

## 环境要求

控制面需要保持长期运行：reconciler 要持续巡检沙箱状态，Web API 和记忆 API 也需要保持在线，供云端沙箱随时回调。一台小型 VPS、家用 NAS 或常驻云主机就能轻松胜任。

前置条件仅需 Docker（或 Python ≥ 3.11）。使用云端沙箱时，还需要一个公网可达地址用于访问 Web UI 与沙箱回调记忆 API；本地 Docker 技术栈不需要公网地址，也不需要云沙箱账号。

## 使用 Docker 运行

每次发布都会自动构建多架构（amd64/arm64）镜像并推送到 `ghcr.io/tao12345666333/ankacloud`，标签包括 `1.2.0`、`1.2`、`1` 和 `latest`。一个容器就是完整的控制面，SQLite 数据库和 Agent 的记忆与配置都保存在 `/data` 卷中。

```bash
docker run -d --name ankacloud --restart unless-stopped \
  -p 127.0.0.1:8000:8000 \
  -v ankacloud-data:/data \
  ghcr.io/tao12345666333/ankacloud:1

curl http://127.0.0.1:8000/api/health    # {"ok": true, "version": "1.2.0"}
```

打开 <http://127.0.0.1:8000>，在 Settings 中添加沙箱 Provider 与模型 Provider 即可，无需环境变量文件；环境变量仅作为无人值守安装时的可选兜底。需要文件化配置时，把 `deploy/env.example` 复制为 `deploy/.env` 并填好，再执行 `docker compose -f deploy/docker-compose.yml up -d`。升级只需 `docker compose pull && docker compose up -d`；备份时对 `ankacloud-data` 卷做快照即可。容器以非特权用户运行，在容器内监听 `0.0.0.0:8000`；如需公网访问，在前面加一层 Tailscale Serve、Nginx 或 Caddy。

### 完全本地运行：Docker 沙箱技术栈

仓库根目录的 `docker-compose.yml` 还会构建 Agent 镜像并挂载 Docker Socket，让控制面为每个会话创建一个本地容器。它不需要云沙箱账号或公网地址。

```bash
git clone https://github.com/tao12345666333/ankacloud.git
cd ankacloud
docker compose up --build
```

打开 <http://127.0.0.1:8000>，添加模型 Provider，然后在 Settings → Sandbox 中添加 **Local Docker** 并设为默认。本地容器共享宿主机内核，挂载的 Docker Socket 等价于宿主机 root 权限：此方式仅用于本地开发与单用户自托管，不要用它运行不可信代码。

## 从源码运行

```bash
git clone https://github.com/tao12345666333/ankacloud.git
cd ankacloud
uv sync --frozen
uv run pytest -q        # 跑通全部单元测试，无需外部服务或 API Key
uv run uvicorn ankacloud.main:app --host 127.0.0.1 --port 8000
```

随后在浏览器打开 <http://127.0.0.1:8000>，在 Settings 中配置两类 Provider。无人值守安装也可以选用以下环境变量作为兜底：

| 变量 | 说明 |
| --- | --- |
| `E2B_API_KEY` | E2B 云沙箱 API Key |
| `OR_KEY` | 模型 API Key（支持 OpenRouter 或任意 OpenAI 兼容端点） |
| `OR_URL` | 接口地址，例如 `https://openrouter.ai/api/v1` |
| `OR_MODEL` | 模型名称，例如 `openai/gpt-4o` |

`E2B_API_KEY` 与 `OR_*` 仅作兜底配置：一旦你在 Web 的 Settings 面板配好默认 Provider，沙箱、Anka 与记忆整理都会优先采用数据库中的配置。

## 服务器部署（systemd）

```bash
sudo ./deploy/install.sh          # 默认安装至 /opt/ankacloud
sudo nano /etc/ankacloud/env      # 可选的环境变量兜底配置
sudo systemctl enable --now ankacloud
curl http://127.0.0.1:8000/api/health    # {"ok": true}
```

日常升级：

```bash
sudo ./deploy/update.sh
```

更新脚本会自动拉取 `origin/main`、执行 `uv sync`、重启服务并完成健康检查，若检查失败则自动回滚至上一版本。

SSE 流式事件在 Tailscale Serve 与 Nginx 反向代理下均可顺畅运行；仓库内提供了 Nginx 参考配置：`deploy/nginx.conf.example`。

## 公网访问与安全

- `ANKACLOUD_WEB_TOKEN` 留空将关闭 Web API 鉴权，请仅在本地开发阶段这样配置。
- 云端沙箱通过 `ANKACLOUD_PUBLIC_URL`（或独立配置的 `ANKACLOUD_MEMORY_PUBLIC_URL`）回调控制面。如果你希望将 Web UI 留在 Tailscale 等私有网络中，只需借助 Cloudflare Tunnel 单独暴露记忆 API 路径即可。本地 Docker 沙箱则直接使用容器网络。
- Telegram 通道仅响应白名单内的用户，其余消息一律静默忽略；白名单为空时不会回复任何消息。

## 通过 GitHub 自动部署

仓库内置的 `.github/workflows/deploy.yml` 会在**推送 Tag** 时先执行完整测试，通过后再调用 `deploy/update.sh` 同步至 `/opt/ankacloud`、重启服务、做健康检查，并在异常时自动回滚。

## 下一步

- [仓库里的部署说明](https://github.com/tao12345666333/ankacloud/blob/main/deploy/README.md)
- [配置：Provider、仓库、密钥与 GitHub 凭据](https://github.com/tao12345666333/ankacloud/blob/main/docs/configuration.md)
