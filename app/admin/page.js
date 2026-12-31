"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { api, useApp } from "@/components/AppProvider";
import ThemeButton from "@/components/ThemeButton";
import { ActivityList, Card, Spinner, Stat } from "@/components/ui";
import { load, save } from "@/lib/storage";

export default function Admin() {
  const { notify, activity, stop, session } = useApp();
  const [admin, setAdmin] = useState(null);
  const [busy, setBusy] = useState(false);
  const [users, setUsers] = useState([]);

  useEffect(() => {
    api("/api/admin/session").then((d) => setAdmin(d.admin)).catch(() => setAdmin(false));
  }, []);
  useEffect(() => { if (admin) setUsers(load("users", [])); }, [admin, session]);

  const login = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await api("/api/admin/login", { password: new FormData(e.target).get("password") });
      setAdmin(true);
      notify("Signed in.");
    } catch (error) {
      notify(error.message, "error");
    }
    setBusy(false);
  };

  const logout = async () => {
    try {
      await api("/api/admin/logout", {});
      setAdmin(false);
    } catch (error) {
      notify(error.message, "error");
    }
  };

  const toggleBlock = (id) => {
    const next = users.map((u) => (u.id === id ? { ...u, blocked: !u.blocked } : u));
    save("users", next);
    setUsers(next);
    const blocked = next.find((u) => u.id === id).blocked;
    if (blocked && session?.user?.id === id) stop("Stopped: account blocked");
    notify(blocked ? "Blocked in this browser." : "Unblocked in this browser.");
  };

  if (admin === null) return <p className="p-8 muted"><Spinner /> Checking session…</p>;

  if (!admin)
    return (
      <main className="grid min-h-screen place-items-center p-4">
        <form onSubmit={login} className="card w-full max-w-sm space-y-4">
          <h1 className="text-xl font-bold">🛡️ Admin login</h1>
          <input name="password" type="password" required autoComplete="current-password" className="input w-full" placeholder="Admin password" aria-label="Admin password" />
          <button className="btn w-full" disabled={busy}>{busy && <Spinner />} Sign in</button>
          <p className="text-center text-xs muted"><Link href="/" className="underline">Back to home</Link> · Developed by <b>Ft Nawab</b></p>
        </form>
      </main>
    );

  const count = (type) => activity.filter((a) => a.type === type && a.ok).length;
  return (
    <main className="mx-auto max-w-5xl space-y-6 p-4 md:p-8">
      <header className="flex flex-wrap items-center gap-3">
        <h1 className="mr-auto text-2xl font-bold">🛡️ Admin Dashboard</h1>
        <ThemeButton />
        <Link href="/dashboard" className="btn-ghost">User dashboard</Link>
        <button className="btn-ghost" onClick={logout}>Sign out</button>
      </header>
      <p role="note" className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-200">
        <b>Local / demo data.</b> This app has no database, so everything below comes from this browser only. It is not a count of all your users.
      </p>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat icon="👥" label="Users seen here" value={users.length} />
        <Stat icon="🔗" label="Connected now" value={session?.connected ? 1 : 0} />
        <Stat icon="▶️" label="Automation starts" value={count("start")} />
        <Stat icon="⚡" label="Likes + replies" value={count("like") + count("reply")} />
      </div>
      <Card title="User management" hint="Block here affects this browser only. To block someone everywhere, add their ID to the BLOCKED_USER_IDS environment variable and redeploy.">
        {!users.length ? <p className="text-sm muted">No one has connected Facebook in this browser yet.</p> : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[34rem] text-left text-sm">
              <thead className="muted"><tr><th className="py-2">Name</th><th>Facebook ID</th><th>Pages</th><th>Last seen</th><th>Status</th><th /></tr></thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {users.map((u) => (
                  <tr key={u.id}>
                    <td className="py-2 font-medium">{u.name}</td>
                    <td>{u.id}</td>
                    <td>{u.pages}</td>
                    <td>{new Date(u.lastSeen).toLocaleDateString()}</td>
                    <td>{u.blocked ? "🚫 Blocked" : "✅ Active"}</td>
                    <td className="text-right"><button className="btn-ghost !py-1" onClick={() => toggleBlock(u.id)}>{u.blocked ? "Unblock" : "Block"}</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
      <Card title="Activity overview" hint="Latest 20 events in this browser."><ActivityList items={activity.slice(0, 20)} /></Card>
      <footer className="text-center text-xs muted">Developed by <b>Ft Nawab</b></footer>
    </main>
  );
}
