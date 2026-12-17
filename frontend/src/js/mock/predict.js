// Demo-mode answers shaped exactly like FastAPI's /predict response.
// Used only when "Demo mode" is switched on (no Colab needed).
import { CLASS_ORDER } from "../data/classes.js";

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function hash(text) {
  let h = 2166136261;
  for (const ch of text) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0;
  return h;
}

function distribution(top, confidence, seed) {
  const others = CLASS_ORDER.filter((c) => c !== top);
  const weights = others.map((_, i) => 1 + ((seed >>> (i * 3)) & 7));
  const total = weights.reduce((a, b) => a + b, 0);
  const p = { [top]: confidence };
  others.forEach((c, i) => (p[c] = ((1 - confidence) * weights[i]) / total));
  return CLASS_ORDER.map((c) => p[c]);
}

function summary(probs) {
  const i = probs.indexOf(Math.max(...probs));
  return {
    label: CLASS_ORDER[i],
    confidence: +probs[i].toFixed(4),
    probabilities: Object.fromEntries(CLASS_ORDER.map((c, k) => [c, +probs[k].toFixed(4)])),
  };
}

export async function mockPredict(file) {
  await sleep(900 + Math.random() * 700);
  const seed = hash(`${file.name}-${file.size}`);
  const scenario = seed % 10; // 0-5 accepted, 6-7 disagree, 8 low confidence, 9 e-waste
  const cls = scenario === 9 ? "e_waste" : CLASS_ORDER[seed % 6];
  const other = CLASS_ORDER[(CLASS_ORDER.indexOf(cls) + 1 + (seed % 5)) % 6];

  let p1, p2;
  if (scenario <= 5 || scenario === 9) {
    p1 = distribution(cls, 0.86 + (seed % 12) / 100, seed);
    p2 = distribution(cls, 0.9 + (seed % 9) / 100, seed >>> 5);
  } else if (scenario <= 7) {
    p1 = distribution(cls, 0.78 + (seed % 15) / 100, seed);
    p2 = distribution(other, 0.64 + (seed % 20) / 100, seed >>> 5);
  } else {
    p1 = distribution(cls, 0.48 + (seed % 9) / 100, seed);
    p2 = distribution(cls, 0.52 + (seed % 7) / 100, seed >>> 5);
  }

  const m1 = summary(p1);
  const m2 = summary(p2);
  const avg = summary(p1.map((v, i) => (v + p2[i]) / 2));
  const agree = m1.label === m2.label;
  const minConf = Math.min(m1.confidence, m2.confidence);
  const accepted = agree && minConf >= 0.6;
  const category = accepted ? m1.label : null;

  return {
    decision: accepted ? "accepted" : "retry",
    reason: accepted ? null : agree ? "low_confidence" : "models_disagree",
    category,
    confidence: accepted ? minConf : null,
    hazardous: category === "e_waste",
    possible_hazard: !category && (m1.label === "e_waste" || m2.label === "e_waste"),
    models_agree: agree,
    threshold: 0.6,
    models: { mobilenetv2: m1, resnet50v2: m2 },
    ensemble: avg,
    image_quality: { blur_score: 180 + (seed % 300), warning: null },
    inference_ms: 140 + (seed % 120),
    demo: true,
  };
}
