// Everything the pages link to lives here, so a moved repository or a new
// release only needs one edit.

export const REPO_URL = "https://github.com/tao12345666333/ankacloud";
export const REPO = "tao12345666333/ankacloud";
export const VERSION = "1.3.0";
/** The recorded demo clips were captured on this release, not the current one. */
export const DEMO_VERSION = "1.2.0";
export const IMAGE = "ghcr.io/tao12345666333/ankacloud";
export const ANKALOOP_URL = "https://github.com/tao12345666333/ankaloop";
export const E2B_URL = "https://e2b.dev";
export const UV_URL = "https://github.com/astral-sh/uv";
export const LICENSE_URL = `${REPO_URL}/blob/main/LICENSE`;

export const MEDIA_ORIGIN = "https://static.ankacloud.moelove.info";
export const MEDIA_BASE = `${MEDIA_ORIGIN}/ankacloud-zo`;
export const CF_ANALYTICS_TOKEN = "e47b5be9c3fb4f269538c1adcd56cf79";

export type DemoClipId =
  | "overview"
  | "memory"
  | "prompt-to-diff"
  | "parallel-threads"
  | "sandbox-runtimes"
  | "quick-start";

export interface DemoClip {
  id: DemoClipId;
  duration: string;
  src: string;
  poster?: string;
  /** True when the video uses external WebVTT <track> captions instead of burned-in text. */
  externalCaptions: boolean;
}

export const DEMO_CLIPS: readonly DemoClip[] = [
  {
    id: "overview",
    duration: "1:16",
    src: `${MEDIA_BASE}/ankacloud-overview-1080p-nocaptions.mp4`,
    poster: `${MEDIA_BASE}/ankacloud-overview-poster.png`,
    externalCaptions: true,
  },
  {
    id: "memory",
    duration: "0:32",
    src: `${MEDIA_BASE}/ankacloud-clip-1-memory.mp4`,
    externalCaptions: false,
  },
  {
    id: "prompt-to-diff",
    duration: "0:29",
    src: `${MEDIA_BASE}/ankacloud-clip-2-prompt-to-diff.mp4`,
    externalCaptions: false,
  },
  {
    id: "parallel-threads",
    duration: "0:24",
    src: `${MEDIA_BASE}/ankacloud-clip-3-parallel-threads.mp4`,
    externalCaptions: false,
  },
  {
    id: "sandbox-runtimes",
    duration: "0:27",
    src: `${MEDIA_BASE}/ankacloud-clip-4-sandbox-runtimes.mp4`,
    externalCaptions: false,
  },
  {
    id: "quick-start",
    duration: "0:24",
    src: `${MEDIA_BASE}/ankacloud-clip-5-quick-start.mp4`,
    externalCaptions: false,
  },
] as const;

export const DOCS = {
  quickstart: `${REPO_URL}#quick-start`,
  docker: `${REPO_URL}/blob/main/docs/deployment.md#docker`,
  design: `${REPO_URL}/blob/main/docs/architecture.md`,
  deploy: `${REPO_URL}/blob/main/deploy/README.md`,
  contributing: `${REPO_URL}/blob/main/CONTRIBUTING.md`,
};

/** The commands from the README, kept in one place for both languages. */
export const INSTALL = {
  clone: `git clone ${REPO_URL}.git`,
  sync: "uv sync --frozen",
  run: "uv run uvicorn ankacloud.main:app \\\n    --host 127.0.0.1 --port 8000",
  install: "sudo ./deploy/install.sh",
  docker: "docker compose up --build",
  cloud: `docker run -d -p 8000:8000 \\\n    -v ankacloud-data:/data ${IMAGE}:1`,
};
