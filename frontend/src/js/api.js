// The ONLY file that talks to servers. Pages call api.*; when the backend
// (Laravel or another) is ready, change the functions here and nothing else.
import { DEFAULT_API_BASE } from "./config.js";
import { store } from "./lib/storage.js";
import { mockPredict } from "./mock/predict.js";

const KEY_BASE = "sl_api_base";
const KEY_DEMO = "sl_demo_mode";

export class ApiError extends Error {
  constructor(message, code, status) {
    super(message);
    this.code = code;
    this.status = status;
  }
}

export const getApiBase = () => (store.get(KEY_BASE) ?? DEFAULT_API_BASE ?? "").replace(/\/+$/, "");
export const setApiBase = (url) => store.set(KEY_BASE, (url || "").trim().replace(/\/+$/, "").replace(/\/docs$/, ""));
export const isDemoMode = () => store.get(KEY_DEMO) === true;
export const setDemoMode = (on) => store.set(KEY_DEMO, !!on);

async function request(path, options = {}, timeoutMs = 30000) {
  const base = getApiBase();
  if (!base) {
    throw new ApiError("The AI service link is not set yet. Open “AI service” and paste your FastAPI link.", "no_base");
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(base + path, { ...options, signal: controller.signal });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) {
      const detail = typeof body.detail === "string" ? body.detail : `The AI service returned an error (${res.status}).`;
      throw new ApiError(detail, "http", res.status);
    }
    return body;
  } catch (err) {
    if (err instanceof ApiError) throw err;
    if (err.name === "AbortError") throw new ApiError("The AI service took too long to answer. Please try again.", "timeout");
    throw new ApiError("Cannot reach the AI service. Check that the Colab API is running and the link is correct.", "network");
  } finally {
    clearTimeout(timer);
  }
}

export const api = {
  /** GET /health — is the AI service up, which models are loaded. */
  async health() {
    if (isDemoMode()) return { status: "ok", models: ["mobilenetv2", "resnet50v2"], threshold: 0.6, demo: true };
    return request("/health", {}, 12000);
  },

  /** POST /predict — classify one waste image with both models. */
  async predict(file) {
    if (isDemoMode()) return mockPredict(file);
    const form = new FormData();
    form.append("file", file, file.name || "photo.jpg");
    return request("/predict", { method: "POST", body: form }, 60000);
  },
};
