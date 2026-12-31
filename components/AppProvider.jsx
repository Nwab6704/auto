"use client";
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { DEFAULTS, LIMITS, clamp, load, save } from "@/lib/storage";

const Ctx = createContext(null);
export const useApp = () => useContext(Ctx);

const POLL_SECONDS = 60;
// Rate limits, policy blocks, expired or missing permission: stop rather than retry.
const FATAL = [4, 10, 17, 32, 190, 200, 368, 613, 80001, "blocked", "page"];

export async function api(url, body) {
  const res = await fetch(url, body === undefined ? undefined : {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(data.error || "Request failed"), { code: data.code });
  return data;
}

export default function AppProvider({ children }) {
  const [ready, setReady] = useState(false);
  const [settings, setSettings] = useState(DEFAULTS);
  const [session, setSession] = useState(null);
  const [activity, setActivity] = useState([]);
  const [status, setStatus] = useState({ running: false, message: "Stopped" });
  const [toasts, setToasts] = useState([]);
  const settingsRef = useRef(DEFAULTS);
  const run = useRef(null);

  const notify = useCallback((text, type = "success") => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, text, type }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 5000);
  }, []);

  const update = useCallback((patch) => {
    const next = { ...settingsRef.current, ...patch };
    for (const k of Object.keys(LIMITS)) next[k] = clamp(next[k], LIMITS[k]);
    settingsRef.current = next;
    setSettings(next);
    if (!save("settings", next)) notify("Could not save to browser storage.", "error");
  }, [notify]);

  const log = useCallback((type, ok, note) => {
    const next = [{ at: Date.now(), type, ok, note }, ...load("activity", [])].slice(0, 200);
    save("activity", next);
    setActivity(next);
  }, []);

  const stop = useCallback((message = "Stopped") => {
    if (run.current) {
      run.current.abort.abort();
      run.current = null;
      log("stop", true, message);
    }
    setStatus({ running: false, message });
  }, [log]);

  const refreshSession = useCallback(async () => {
    try {
      const data = await api("/api/session");
      setSession(data);
      if (data.connected) {
        const users = load("users", []);
        const old = users.find((u) => u.id === data.user.id);
        const entry = { id: data.user.id, name: data.user.name, pages: data.pages.length, lastSeen: Date.now(), blocked: !!old?.blocked };
        save("users", [entry, ...users.filter((u) => u.id !== entry.id)]);
        if (!data.pages.some((p) => p.id === settingsRef.current.pageId)) update({ pageId: data.pages[0]?.id || "" });
      }
    } catch (error) {
      setSession({ connected: false, configured: true, pages: [], error: error.message });
      notify(error.message, "error");
    }
  }, [notify, update]);

  useEffect(() => {
    const stored = { ...DEFAULTS, ...load("settings", {}) };
    settingsRef.current = stored;
    setSettings(stored);
    setActivity(load("activity", []));
    setReady(true);
    refreshSession();
    const params = new URLSearchParams(location.search);
    const errors = {
      not_configured: "Server is missing Meta app settings. See the README.",
      state: "Login expired. Please try again.",
      denied: "Facebook login was cancelled.",
      blocked: "This account has been blocked by the administrator.",
      oauth: "Facebook login failed. Check the app settings and redirect URL.",
    };
    if (params.get("error")) notify(errors[params.get("error")] || "Login failed.", "error");
    if (params.get("connected")) notify("Facebook account connected.");
    if (params.size) history.replaceState(null, "", location.pathname);
  }, [refreshSession, notify]);

  const loop = useCallback(async (job) => {
    const { signal } = job.abort;
    const sleep = (seconds) => new Promise((resolve) => {
      const timer = setTimeout(resolve, seconds * 1000);
      signal.addEventListener("abort", () => { clearTimeout(timer); resolve(); }, { once: true });
    });
    let failures = 0;

    while (!signal.aborted) {
      try {
        setStatus({ running: true, message: "Checking for new comments…" });
        const { comments } = await api(`/api/targets?pageId=${job.pageId}&since=${job.since}`);
        failures = 0;
        for (const comment of comments) {
          for (const kind of ["like", "reply"]) {
            const s = settingsRef.current;
            if (signal.aborted) return;
            if (kind === "like" ? !s.autoReaction : !s.autoComment) continue;

            // One like per comment; one reply per person per post.
            const id = kind === "like" ? `like:${comment.id}` : `reply:${comment.postId}:${comment.authorId || comment.id}`;
            if (load("done", []).includes(id)) continue;
            if (load("recent", []).filter((t) => t > Date.now() - 3600000).length >= s.hourlyLimit) {
              setStatus({ running: true, message: "Hourly limit reached. Waiting…" });
              continue;
            }

            const delay = kind === "like" ? s.reactionDelay : s.commentDelay;
            setStatus({ running: true, message: `Waiting ${delay}s before ${kind === "like" ? "liking" : "replying"}…` });
            await sleep(delay);
            const now = settingsRef.current;
            if (signal.aborted) return;
            if (kind === "like" ? !now.autoReaction : !now.autoComment) continue;

            let message;
            if (kind === "reply") {
              const selected = now.comments.filter((c) => c.selected);
              if (!selected.length) continue;
              const index = load("rotation", 0);
              message = selected[index % selected.length].text;
              save("rotation", index + 1);
            }
            try {
              const result = await api(`/api/actions/${kind}`, { pageId: job.pageId, commentId: comment.id, message });
              save("done", [...load("done", []), id].slice(-2000));
              if (!result.skipped) {
                save("recent", [...load("recent", []).filter((t) => t > Date.now() - 3600000), Date.now()]);
                log(kind, true, kind === "like" ? "Liked a comment" : "Replied to a comment");
              }
            } catch (error) {
              log(kind, false, error.message);
              if (FATAL.includes(error.code)) throw error;
              save("done", [...load("done", []), id].slice(-2000)); // never hammer a failing item
              notify(error.message, "error");
            }
          }
        }
      } catch (error) {
        if (signal.aborted) return;
        if (FATAL.includes(error.code) || ++failures >= 3) {
          notify(error.message, "error");
          stop(`Stopped: ${error.message}`);
          return;
        }
      }
      if (signal.aborted) return;
      setStatus({ running: true, message: "Watching for new comments" });
      await sleep(POLL_SECONDS);
    }
  }, [log, notify, stop]);

  const start = useCallback(() => {
    const s = settingsRef.current;
    if (run.current) return;
    if (!session?.connected || !s.pageId) return notify("Connect Facebook and choose a Page first.", "error");
    if (load("users", []).some((u) => u.id === session.user.id && u.blocked)) return notify("This account is blocked in this browser.", "error");
    if (!s.autoReaction && !s.autoComment) return notify("Turn on Auto Reaction or Auto Comment first.", "error");
    if (s.autoComment && !s.comments.some((c) => c.selected)) return notify("Select at least one saved comment.", "error");

    const job = { pageId: s.pageId, since: Date.now(), abort: new AbortController() };
    run.current = job;
    log("start", true, "Automation started");
    notify("Automation started. Keep this tab open.");
    setStatus({ running: true, message: "Starting…" });

    const exclusive = async () => {
      if (!navigator.locks) return loop(job);
      await navigator.locks.request("fbpa-automation", { ifAvailable: true }, async (lock) => {
        if (lock) return loop(job);
        stop("Already running in another tab");
        notify("Automation is already running in another tab.", "error");
      });
    };
    exclusive();
  }, [session, loop, log, notify, stop]);

  const disconnect = useCallback(async () => {
    stop();
    try {
      await api("/api/auth/logout", {});
      update({ pageId: "" });
      await refreshSession();
      notify("Disconnected.");
    } catch (error) {
      notify(error.message, "error");
    }
  }, [stop, update, refreshSession, notify]);

  // Changing Page while running would act on the old one, so stop.
  useEffect(() => {
    if (run.current && run.current.pageId !== settings.pageId) stop("Stopped: Page changed");
  }, [settings.pageId, stop]);

  return (
    <Ctx.Provider value={{ ready, settings, update, session, activity, setActivity, status, start, stop, notify, disconnect }}>
      {children}
      <div aria-live="polite" className="fixed bottom-4 right-4 z-50 flex w-[min(92vw,22rem)] flex-col gap-2">
        {toasts.map((t) => (
          <div key={t.id} role="status" className={`rounded-xl px-4 py-3 text-sm font-medium text-white shadow-lg ${t.type === "error" ? "bg-rose-600" : "bg-emerald-600"}`}>
            {t.text}
          </div>
        ))}
      </div>
    </Ctx.Provider>
  );
}
