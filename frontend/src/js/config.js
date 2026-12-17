// Central settings for the frontend.
// When the backend is chosen, only this file and api.js need to change.

export const APP_NAME = "SafaiLens AI";

// FastAPI link. Leave empty and paste the Colab "trycloudflare" link on the Scan page
// (it is remembered in this browser), or put a fixed address here for a permanent server.
export const DEFAULT_API_BASE = "";

export const MAX_UPLOAD_MB = 8;
export const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];
export const ECO_POINTS_PER_SCAN = 10;

// Real results from the trained models (held-out test set, 1,233 images).
export const MODEL_RESULTS = {
  testImages: 1233,
  mobilenetv2: 91.2,
  resnet50v2: 92.3,
  ensemble: 94.4,
  acceptedAccuracy: 97.3,
  acceptedCoverage: 84.1,
  threshold: 0.6,
};
