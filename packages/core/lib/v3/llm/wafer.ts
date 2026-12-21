import { createOpenAI } from "@ai-sdk/openai";
import type { AISDKProvider, ClientOptions } from "../types/public/model.js";

export const WAFER_DEFAULT_BASE_URL = "https://pass.wafer.ai/v1";
export const WAFER_ZDR_HEADER = "Wafer-ZDR";
export const WAFER_ZDR_REQUIRED = "required";

/**
 * Wafer serves open-weight models (e.g. GLM-5.3-Flash) behind an
 * OpenAI-compatible Chat Completions API. Every request must carry the
 * `Wafer-ZDR: required` header so Wafer routes it to zero-data-retention,
 * HIPAA-eligible capacity; callers cannot override it.
 */
export function createWafer(options: ClientOptions = {}): AISDKProvider {
  const provider = createOpenAI({
    name: "wafer",
    baseURL:
      options.baseURL || process.env.WAFER_BASE_URL || WAFER_DEFAULT_BASE_URL,
    apiKey: options.apiKey || process.env.WAFER_API_KEY,
    headers: { ...options.headers, [WAFER_ZDR_HEADER]: WAFER_ZDR_REQUIRED },
  });
  return (modelName: string) => provider.chat(modelName);
}

export const wafer: AISDKProvider = (modelName: string) =>
  createWafer()(modelName);
