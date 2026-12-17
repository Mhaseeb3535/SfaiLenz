// Everything the site search (Ctrl + K) can find.
import { CLASSES } from "./classes.js";

const pages = [
  { title: "Home", desc: "SafaiLens AI overview", url: "/", icon: "house", group: "Pages", keywords: "start main landing" },
  { title: "Scan waste", desc: "Upload or take a photo of a waste item", url: "/app/scan.html", icon: "scan-line", group: "Pages", keywords: "upload camera photo classify detect" },
  { title: "Last scan result", desc: "See your most recent classification", url: "/app/result.html", icon: "circle-check", group: "Pages", keywords: "result prediction output" },
  { title: "How it works", desc: "Upload, dual AI check, guidance", url: "/#how", icon: "list-checks", group: "Pages", keywords: "steps process" },
  { title: "Our AI models", desc: "MobileNetV2 + ResNet50V2 with agreement check", url: "/#ai", icon: "brain", group: "Pages", keywords: "accuracy mobilenet resnet ensemble model research" },
  { title: "Multilingual assistant", desc: "English, Urdu and Roman Urdu", url: "/#assistant", icon: "languages", group: "Pages", keywords: "chatbot urdu roman chat help" },
  { title: "FAQ", desc: "Common questions", url: "/#faq", icon: "circle-help", group: "Pages", keywords: "questions help support" },
  { title: "Log in", desc: "Sign in to your account", url: "/login.html", icon: "log-out", group: "Account", keywords: "sign in login account" },
  { title: "Create account", desc: "Register for free", url: "/register.html", icon: "user-plus", group: "Account", keywords: "sign up register join" },
  { title: "Forgot password", desc: "Reset your password", url: "/forgot-password.html", icon: "key-round", group: "Account", keywords: "reset password" },
];

const categories = Object.entries(CLASSES).map(([key, c]) => ({
  title: `${c.label} — how to dispose`,
  desc: c.examples,
  url: `/#cat-${key}`,
  icon: c.icon,
  group: "Waste categories",
  keywords: `${key.replace("_", " ")} ${c.examples} ${c.recyclable} ${c.ur}`,
}));

const faqs = [
  { title: "Why two AI models?", desc: "The agreement check makes answers more reliable", url: "/#faq", icon: "circle-help", group: "FAQ", keywords: "dual model agree disagree" },
  { title: "Why was my photo not accepted?", desc: "Models disagreed, low confidence or blurry image", url: "/#faq", icon: "circle-help", group: "FAQ", keywords: "retry rejected blurry error" },
  { title: "What are Eco Points?", desc: "Points for accepted scans", url: "/#faq", icon: "circle-help", group: "FAQ", keywords: "points rewards badges" },
  { title: "Is e-waste dangerous?", desc: "Batteries and electronics need special handling", url: "/#cat-e_waste", icon: "triangle-alert", group: "FAQ", keywords: "battery hazardous safety" },
];

export const SEARCH_ITEMS = [...pages, ...categories, ...faqs];

export function searchSite(query) {
  const words = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  if (!words.length) return SEARCH_ITEMS.filter((i) => i.group === "Pages").slice(0, 6);
  return SEARCH_ITEMS.map((item) => {
    const title = item.title.toLowerCase();
    const hay = `${title} ${item.desc} ${item.keywords}`.toLowerCase();
    if (!words.every((w) => hay.includes(w))) return null;
    let score = 0;
    for (const w of words) score += title.startsWith(w) ? 3 : title.includes(w) ? 2 : 1;
    return { item, score };
  })
    .filter(Boolean)
    .sort((a, b) => b.score - a.score)
    .slice(0, 8)
    .map((r) => r.item);
}
