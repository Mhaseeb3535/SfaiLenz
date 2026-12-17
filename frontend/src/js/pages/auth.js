// Login, register and forgot-password forms (mock until the backend exists).
import Alpine from "alpinejs";
import { signIn } from "../lib/session.js";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const AFTER_LOGIN = "/app/scan.html";

export function loginForm() {
  return {
    email: "",
    password: "",
    remember: true,
    showPassword: false,
    loading: false,
    errors: {},
    validate() {
      this.errors = {};
      if (!EMAIL_RE.test(this.email)) this.errors.email = "Enter a valid email address.";
      if (this.password.length < 6) this.errors.password = "Password must be at least 6 characters.";
      return !Object.keys(this.errors).length;
    },
    async submit() {
      if (!this.validate()) return;
      this.loading = true;
      await wait(700); // replaced by a real API call later
      const user = signIn({ email: this.email.trim() });
      Alpine.store("user").current = user;
      Alpine.store("toasts").push(`Welcome back, ${user.name}!`);
      setTimeout(() => (window.location.href = AFTER_LOGIN), 500);
    },
  };
}

export function registerForm() {
  return {
    name: "",
    email: "",
    password: "",
    confirm: "",
    language: "en",
    agree: false,
    showPassword: false,
    loading: false,
    errors: {},
    get strength() {
      const p = this.password;
      let score = 0;
      if (p.length >= 8) score++;
      if (/[A-Z]/.test(p) && /[a-z]/.test(p)) score++;
      if (/\d/.test(p)) score++;
      if (/[^A-Za-z0-9]/.test(p)) score++;
      return score;
    },
    get strengthLabel() {
      return ["Too short", "Weak", "Fair", "Good", "Strong"][this.strength];
    },
    validate() {
      this.errors = {};
      if (this.name.trim().length < 2) this.errors.name = "Please enter your full name.";
      if (!EMAIL_RE.test(this.email)) this.errors.email = "Enter a valid email address.";
      if (this.password.length < 8) this.errors.password = "Use at least 8 characters.";
      if (this.confirm !== this.password) this.errors.confirm = "Passwords do not match.";
      if (!this.agree) this.errors.agree = "Please accept the terms to continue.";
      return !Object.keys(this.errors).length;
    },
    async submit() {
      if (!this.validate()) return;
      this.loading = true;
      await wait(800);
      const user = signIn({ name: this.name.trim(), email: this.email.trim(), language: this.language });
      Alpine.store("user").current = user;
      Alpine.store("toasts").push("Account created — welcome to SafaiLens AI!");
      setTimeout(() => (window.location.href = AFTER_LOGIN), 600);
    },
  };
}

export function forgotForm() {
  return {
    email: "",
    loading: false,
    sent: false,
    error: "",
    async submit() {
      this.error = EMAIL_RE.test(this.email) ? "" : "Enter a valid email address.";
      if (this.error) return;
      this.loading = true;
      await wait(800);
      this.loading = false;
      this.sent = true;
    },
  };
}
