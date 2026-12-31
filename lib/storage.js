// Local Storage holds preferences and counters only. Never tokens or passwords.
export const DEFAULTS = {
  pageId: "",
  autoReaction: false,
  autoComment: false,
  reaction: "LIKE",
  reactionDelay: 30,
  commentDelay: 60,
  hourlyLimit: 20,
  comments: [],
  compact: false,
};

export const LIMITS = { reactionDelay: [10, 3600], commentDelay: [30, 3600], hourlyLimit: [1, 30] };

export function load(key, fallback) {
  try {
    const value = JSON.parse(localStorage.getItem(`fbpa:${key}`));
    return value ?? fallback;
  } catch {
    return fallback;
  }
}

export function save(key, value) {
  try {
    localStorage.setItem(`fbpa:${key}`, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export const clamp = (value, [min, max]) => Math.min(max, Math.max(min, Math.round(Number(value) || min)));
