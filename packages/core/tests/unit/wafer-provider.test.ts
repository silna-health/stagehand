import { afterEach, describe, expect, it, vi } from "vitest";
import type { LanguageModelV2 } from "@ai-sdk/provider";
import {
  getAISDKLanguageModel,
  LLMProvider,
} from "../../lib/v3/llm/LLMProvider.js";
import { AISdkClient } from "../../lib/v3/llm/aisdk.js";

type CapturedRequest = { url: string; headers: Headers; body: unknown };

function stubChatCompletionsFetch(): CapturedRequest[] {
  const requests: CapturedRequest[] = [];
  vi.stubGlobal(
    "fetch",
    vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      requests.push({
        url: String(input),
        headers: new Headers(init?.headers),
        body: JSON.parse(String(init?.body)),
      });
      return new Response(
        JSON.stringify({
          id: "chatcmpl-1",
          object: "chat.completion",
          created: 0,
          model: "GLM-5.3-Flash",
          choices: [
            {
              index: 0,
              message: { role: "assistant", content: "ok" },
              finish_reason: "stop",
            },
          ],
          usage: { prompt_tokens: 3, completion_tokens: 1, total_tokens: 4 },
        }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      );
    }),
  );
  return requests;
}

async function generate(model: LanguageModelV2): Promise<void> {
  await model.doGenerate({
    prompt: [{ role: "user", content: [{ type: "text", text: "hi" }] }],
  });
}

describe("wafer provider", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it("sends chat completions to Wafer with the ZDR header and env API key", async () => {
    vi.stubEnv("WAFER_API_KEY", "env-wafer-key");
    vi.stubEnv("WAFER_BASE_URL", "");
    const requests = stubChatCompletionsFetch();

    await generate(getAISDKLanguageModel("wafer", "GLM-5.3-Flash"));

    expect(requests).toHaveLength(1);
    expect(requests[0].url).toBe("https://pass.wafer.ai/v1/chat/completions");
    expect(requests[0].headers.get("authorization")).toBe(
      "Bearer env-wafer-key",
    );
    expect(requests[0].headers.get("wafer-zdr")).toBe("required");
    expect(requests[0].body).toMatchObject({ model: "GLM-5.3-Flash" });
  });

  it("uses an explicit apiKey and baseURL and never drops the ZDR header", async () => {
    const requests = stubChatCompletionsFetch();

    await generate(
      getAISDKLanguageModel("wafer", "GLM-5.3-Flash", {
        apiKey: "request-wafer-key",
        baseURL: "http://127.0.0.1:9999/wafer",
        headers: { "Wafer-ZDR": "optional", "x-session-id": "abc" },
      }),
    );

    expect(requests[0].url).toBe(
      "http://127.0.0.1:9999/wafer/chat/completions",
    );
    expect(requests[0].headers.get("authorization")).toBe(
      "Bearer request-wafer-key",
    );
    expect(requests[0].headers.get("wafer-zdr")).toBe("required");
    expect(requests[0].headers.get("x-session-id")).toBe("abc");
  });

  it("resolves wafer/ model names through LLMProvider", () => {
    const provider = new LLMProvider(() => {});

    const client = provider.getClient("wafer/GLM-5.3-Flash" as never, {
      apiKey: "request-wafer-key",
    });

    expect(client).toBeInstanceOf(AISdkClient);
    expect(LLMProvider.getModelProvider("wafer/GLM-5.3-Flash" as never)).toBe(
      "aisdk",
    );
  });
});
