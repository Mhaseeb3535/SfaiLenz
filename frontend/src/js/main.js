// Entry script loaded by every page.
import Alpine from "alpinejs";
import collapse from "@alpinejs/collapse";
import { iconDirective } from "./lib/icons.js";
import { searchSite } from "./data/search-index.js";
import { getUser, signOut, initials } from "./lib/session.js";
import { totalPoints } from "./lib/scans.js";
import { CLASSES } from "./data/classes.js";
import { loginForm, registerForm, forgotForm } from "./pages/auth.js";
import { scanPage } from "./pages/scan.js";
import { resultPage } from "./pages/result.js";

window.Alpine = Alpine;
Alpine.plugin(collapse);
iconDirective(Alpine);

/* ───────────── Global stores ───────────── */
Alpine.store("scroll", { y: 0, progress: 0 });

Alpine.store("toasts", {
  items: [],
  push(message, type = "success", ms = 3800) {
    const id = Date.now() + Math.random();
    this.items.push({ id, message, type });
    setTimeout(() => this.remove(id), ms);
  },
  remove(id) {
    this.items = this.items.filter((t) => t.id !== id);
  },
});

Alpine.store("user", {
  current: getUser(),
  get name() {
    return this.current?.name ?? "Guest";
  },
  get initials() {
    return initials(this.current?.name ?? "Guest");
  },
  logout() {
    signOut();
    this.current = null;
    window.location.href = "/login.html";
  },
});

Alpine.store("eco", { total: totalPoints() });

Alpine.store("search", {
  open: false,
  show() {
    this.open = true;
  },
  hide() {
    this.open = false;
  },
});

/* ───────────── Global components ───────────── */
// Root of every page: mobile menu / sidebar drawer state.
Alpine.data("app", () => ({
  menuOpen: false,
  init() {
    this.$watch("menuOpen", (open) => document.documentElement.classList.toggle("overflow-hidden", open));
    window.addEventListener("resize", () => {
      if (window.innerWidth >= 1024) this.menuOpen = false;
    });
  },
}));

// Command-palette style site search (Ctrl + K or "/").
Alpine.data("siteSearch", () => ({
  q: "",
  active: 0,
  get results() {
    return searchSite(this.q);
  },
  init() {
    this.$watch("$store.search.open", (open) => {
      document.documentElement.classList.toggle("overflow-hidden", open);
      if (open) {
        this.q = "";
        this.active = 0;
        this.$nextTick(() => this.$refs.input?.focus());
      }
    });
    this.$watch("q", () => (this.active = 0));
  },
  move(step) {
    const n = this.results.length;
    if (n) this.active = (this.active + step + n) % n;
  },
  go(item = this.results[this.active]) {
    if (!item) return;
    Alpine.store("search").hide();
    window.location.href = item.url;
  },
}));

Alpine.data("faqItem", () => ({ open: false }));

// Waste-type cards on the landing page (data comes from data/classes.js).
Alpine.data("categoryGrid", () => ({
  items: Object.entries(CLASSES).map(([key, c]) => ({ key, ...c })),
  openKey: window.location.hash.startsWith("#cat-") ? window.location.hash.slice(5) : null,
  toggle(key) {
    this.openKey = this.openKey === key ? null : key;
  },
  init() {
    window.addEventListener("hashchange", () => {
      if (window.location.hash.startsWith("#cat-")) this.openKey = window.location.hash.slice(5);
    });
  },
}));

/* ───────────── Page components ───────────── */
Alpine.data("loginForm", loginForm);
Alpine.data("registerForm", registerForm);
Alpine.data("forgotForm", forgotForm);
Alpine.data("scanPage", scanPage);
Alpine.data("resultPage", resultPage);

Alpine.start();

/* ───────────── Site-wide behaviour ───────────── */
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// 1) First-visit preloader (once per browser session)
(function preloader() {
  const root = document.documentElement;
  const el = document.getElementById("preloader");
  if (!el || !root.classList.contains("is-preloading")) return;
  let finished = false;
  const finish = () => {
    if (finished) return;
    finished = true;
    el.classList.add("is-done");
    setTimeout(() => root.classList.remove("is-preloading"), 500);
  };
  const minShow = reduceMotion ? 0 : 1200;
  const whenLoaded = () => setTimeout(finish, Math.max(0, minShow - performance.now()));
  if (document.readyState === "complete") whenLoaded();
  else window.addEventListener("load", whenLoaded, { once: true });
  setTimeout(finish, 3500); // never block longer than this
})();

// 2) Scroll progress bar + back-to-top state
(function scrollTracking() {
  const bar = document.getElementById("scroll-progress");
  const state = Alpine.store("scroll");
  let ticking = false;
  const update = () => {
    const doc = document.documentElement;
    const max = doc.scrollHeight - doc.clientHeight;
    const progress = max > 0 ? Math.min(1, doc.scrollTop / max) : 0;
    if (bar) bar.style.transform = `scaleX(${progress})`;
    state.y = doc.scrollTop;
    state.progress = progress;
    ticking = false;
  };
  window.addEventListener(
    "scroll",
    () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    },
    { passive: true }
  );
  update();
})();

window.scrollToTop = () => window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });

// 3) Reveal-on-scroll animations + staggered children
(function reveal() {
  document.querySelectorAll("[data-stagger]").forEach((parent) => {
    const step = Number(parent.dataset.stagger) || 90;
    [...parent.children].forEach((child, i) => {
      if (!child.hasAttribute("data-reveal")) child.setAttribute("data-reveal", "");
      child.style.setProperty("--d", `${i * step}ms`);
    });
  });
  const items = document.querySelectorAll("[data-reveal]");
  if (reduceMotion || !("IntersectionObserver" in window)) {
    items.forEach((el) => el.classList.add("is-visible"));
    return;
  }
  const io = new IntersectionObserver(
    (entries) =>
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("is-visible");
          io.unobserve(e.target);
        }
      }),
    { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
  );
  items.forEach((el) => io.observe(el));
})();

// 4) Animated counters: <span data-count-to="97.3" data-decimals="1" data-suffix="%">0</span>
(function counters() {
  const els = document.querySelectorAll("[data-count-to]");
  const run = (el) => {
    const target = parseFloat(el.dataset.countTo);
    const decimals = Number(el.dataset.decimals || 0);
    const suffix = el.dataset.suffix || "";
    if (reduceMotion) return (el.textContent = target.toFixed(decimals) + suffix);
    const start = performance.now();
    const duration = 1400;
    const tick = (now) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      el.textContent = (target * eased).toFixed(decimals) + suffix;
      if (t < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  const io = new IntersectionObserver(
    (entries) =>
      entries.forEach((e) => {
        if (e.isIntersecting) {
          run(e.target);
          io.unobserve(e.target);
        }
      }),
    { threshold: 0.4 }
  );
  els.forEach((el) => io.observe(el));
})();

// 5) Active navigation: sidebar/page links + scroll-spy for landing sections
(function activeNav() {
  const page = document.body.dataset.page;
  document.querySelectorAll("[data-nav]").forEach((a) => {
    if (a.dataset.nav === page) a.classList.add("is-active");
  });
  const spyLinks = [...document.querySelectorAll("[data-spy]")];
  if (!spyLinks.length || !("IntersectionObserver" in window)) return;
  const io = new IntersectionObserver(
    (entries) =>
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        spyLinks.forEach((a) => a.classList.toggle("is-active", a.dataset.spy === e.target.id));
      }),
    { rootMargin: "-45% 0px -50% 0px" }
  );
  spyLinks.forEach((a) => {
    const target = document.getElementById(a.dataset.spy);
    if (target) io.observe(target);
  });
})();

// 6) Keyboard shortcuts: Ctrl/Cmd + K or "/" opens search, Esc closes overlays
document.addEventListener("keydown", (e) => {
  const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || e.target.isContentEditable;
  if ((e.key === "k" && (e.ctrlKey || e.metaKey)) || (e.key === "/" && !typing)) {
    e.preventDefault();
    Alpine.store("search").show();
  }
});
