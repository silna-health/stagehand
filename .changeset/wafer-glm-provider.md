---
"@browserbasehq/stagehand": minor
"@browserbasehq/stagehand-server-v3": minor
---

Add a `wafer` model provider (e.g. `wafer/GLM-5.3-Flash`). Wafer serves open-weight models behind an OpenAI-compatible Chat Completions API at `https://pass.wafer.ai/v1` (override with `baseURL` or `WAFER_BASE_URL`); the API key comes from `apiKey` or `WAFER_API_KEY`, and every request carries the `Wafer-ZDR: required` header. The prompt-based JSON fallback for GLM/Kimi/DeepSeek models now matches model ids case-insensitively.
