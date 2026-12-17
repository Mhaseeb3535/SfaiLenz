// Classification Result page: accepted / retry / blurry / hazard states.
import Alpine from "alpinejs";
import { CLASSES, CLASS_ORDER, classInfo, classLabel } from "../data/classes.js";
import { getLastScan, saveFeedback } from "../lib/scans.js";

const MODEL_META = {
  mobilenetv2: { name: "MobileNetV2", desc: "Lightweight CNN" },
  resnet50v2: { name: "ResNet50V2", desc: "Deep residual CNN" },
};

const REASONS = {
  models_disagree: {
    title: "Our two AI models disagree",
    text: "MobileNetV2 and ResNet50V2 gave different answers, so we won't guess. A clearer photo usually fixes this.",
  },
  low_confidence: {
    title: "We're not confident enough",
    text: "Both models lean the same way, but neither is sure enough to give you a reliable answer.",
  },
  image_blurry: {
    title: "The photo looks blurry",
    text: "We couldn't see the item clearly. Hold the camera steady and make sure the item is in focus.",
  },
};

export function resultPage() {
  return {
    scan: null,
    chosen: null,
    showDetails: false,
    classes: CLASSES,

    init() {
      this.scan = getLastScan();
    },

    get r() {
      return this.scan?.result ?? null;
    },
    get state() {
      if (!this.r) return "empty";
      if (this.r.decision === "accepted") return "accepted";
      return this.r.reason === "image_blurry" ? "blurry" : "retry";
    },
    get category() {
      return this.r?.category ?? this.chosen;
    },
    get info() {
      return classInfo(this.category);
    },
    get reason() {
      return REASONS[this.r?.reason] ?? REASONS.low_confidence;
    },
    get models() {
      if (!this.r?.models) return [];
      return Object.entries(this.r.models).map(([key, m]) => ({ key, ...MODEL_META[key], ...m }));
    },
    get ensemble() {
      return this.r?.ensemble ?? null;
    },
    /** Distinct guesses offered as "Which one is it?" buttons. */
    get guesses() {
      const labels = this.models.map((m) => m.label);
      if (this.ensemble) labels.push(this.ensemble.label);
      return [...new Set(labels)];
    },
    get otherClasses() {
      return CLASS_ORDER.filter((c) => !this.guesses.includes(c));
    },
    get timeText() {
      if (!this.scan?.at) return "";
      return new Date(this.scan.at).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
    },

    label: classLabel,
    pct(v) {
      return v == null ? "—" : `${(v * 100).toFixed(1)}%`;
    },
    barWidth(v) {
      return `${Math.max(2, Math.round((v ?? 0) * 100))}%`;
    },
    probRows(model) {
      return Object.entries(model.probabilities || {})
        .map(([key, value]) => ({ key, value, label: classLabel(key) }))
        .sort((a, b) => b.value - a.value);
    },
    toneBar(key) {
      return CLASSES[key]?.tone.bar ?? "bg-brand-500";
    },

    confirm(key) {
      this.chosen = key;
      saveFeedback({
        scanId: this.scan.id,
        chosen: key,
        reason: this.r.reason,
        models: Object.fromEntries(this.models.map((m) => [m.key, { label: m.label, confidence: m.confidence }])),
      });
      Alpine.store("toasts").push("Thanks! Your answer was saved for review. Eco points are only given for confirmed scans.", "info", 5000);
    },
  };
}
