// Mock sign-in kept in this browser until a real backend handles accounts.
import { store } from "./storage.js";

const KEY = "sl_user";

export const getUser = () => store.get(KEY);

export function signIn({ name, email, language = "en" }) {
  const user = {
    name: name || email.split("@")[0].replace(/[._-]+/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()),
    email,
    language,
    joined: new Date().toISOString(),
  };
  store.set(KEY, user);
  return user;
}

export const signOut = () => store.remove(KEY);

export const initials = (name = "") =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join("") || "G";
