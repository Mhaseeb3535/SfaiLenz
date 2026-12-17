// Local (browser-only) record of scans, eco points and user feedback.
// Stands in for the database until the backend exists; history, dashboard
// and eco-points pages will read from here.
import { store, session } from "./storage.js";
import { ECO_POINTS_PER_SCAN } from "../config.js";

const SCANS = "sl_scans";
const POINTS = "sl_points";
const FEEDBACK = "sl_feedback";
const LAST = "sl_last_scan";
const MAX_SCANS = 60;

export const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

export function saveScan(scan) {
  const all = store.get(SCANS, []);
  all.unshift(scan);
  store.set(SCANS, all.slice(0, MAX_SCANS));
}

export const getScans = () => store.get(SCANS, []);

/** Awards points once per accepted scan (idempotent, like the planned DB transaction). */
export function awardPoints(scanId, reason, points = ECO_POINTS_PER_SCAN) {
  const ledger = store.get(POINTS, []);
  if (ledger.some((p) => p.scanId === scanId)) return 0;
  ledger.unshift({ id: newId(), scanId, points, reason, at: new Date().toISOString() });
  store.set(POINTS, ledger);
  return points;
}

export const totalPoints = () => store.get(POINTS, []).reduce((sum, p) => sum + p.points, 0);

export function saveFeedback(entry) {
  const all = store.get(FEEDBACK, []).filter((f) => f.scanId !== entry.scanId);
  all.unshift({ ...entry, status: "pending", at: new Date().toISOString() });
  store.set(FEEDBACK, all.slice(0, 200));
}

export const setLastScan = (data) => session.set(LAST, data) || store.set(LAST, data);
export const getLastScan = () => session.get(LAST) ?? store.get(LAST);

/** Downscale an image file to a JPEG data URL (for previews and history thumbnails). */
export async function imageToDataUrl(file, maxSide = 900, quality = 0.85) {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d").drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close?.();
  return canvas.toDataURL("image/jpeg", quality);
}
