"use client";
import { useApp } from "@/components/AppProvider";
import { ActivityList, Card, NumberField, Spinner, Stat, Toggle } from "@/components/ui";
import { LIMITS } from "@/lib/storage";

export default function Overview() {
  const { ready, settings, update, session, activity, status, start, stop, disconnect } = useApp();
  if (!ready || !session) return <p className="muted"><Spinner /> Loading dashboard…</p>;
  const count = (type) => activity.filter((a) => a.type === type && a.ok).length;

  return (
    <>
      <h1 className="text-2xl font-bold">Overview</h1>
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat icon="👍" label="Likes (this browser)" value={count("like")} />
        <Stat icon="💬" label="Replies (this browser)" value={count("reply")} />
        <Stat icon="🔗" label="Connection" value={session.connected ? "Connected" : "Not connected"} />
      </div>

      <Card title="Facebook connection" hint="Sign-in happens on facebook.com. This app never sees your password.">
        {session.connected ? (
          <div className="flex flex-wrap items-end gap-3">
            <p className="w-full text-sm">✅ Connected as <b>{session.user.name}</b></p>
            {session.pages.length ? (
              <label className="text-sm font-medium">Page to automate
                <select className="input mt-1 block" value={settings.pageId} onChange={(e) => update({ pageId: e.target.value })}>
                  {session.pages.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
              </label>
            ) : (
              <p className="w-full text-sm text-amber-600">No Pages found. Reconnect and grant access to a Page you manage.</p>
            )}
            <a className="btn-ghost" href="/api/auth/login">Reconnect</a>
            <button className="btn-ghost" onClick={disconnect}>Disconnect</button>
          </div>
        ) : (
          <>
            {!session.configured && <p className="mb-3 text-sm text-amber-600">Setup needed: add the Meta app ID and secret on the server (see README).</p>}
            <a className="btn" href="/api/auth/login">Continue with Facebook</a>
          </>
        )}
      </Card>

      <Card title="Automation controls" hint="Acts only on comments posted after you press Start. Runs while this tab stays open.">
        <Toggle label="Auto Reaction (Like 👍)" checked={settings.autoReaction} onChange={(v) => update({ autoReaction: v })} />
        <Toggle label="Auto Comment (reply)" checked={settings.autoComment} onChange={(v) => update({ autoComment: v })} />
        <NumberField label="Reaction delay" suffix="sec" value={settings.reactionDelay} min={LIMITS.reactionDelay[0]} max={LIMITS.reactionDelay[1]} onCommit={(v) => update({ reactionDelay: v })} />
        <NumberField label="Comment delay" suffix="sec" value={settings.commentDelay} min={LIMITS.commentDelay[0]} max={LIMITS.commentDelay[1]} onCommit={(v) => update({ commentDelay: v })} />
        <div className="mt-4 flex gap-3">
          <button className="btn" onClick={start} disabled={status.running || !session.connected}>{status.running && <Spinner />} Start Automation</button>
          <button className="btn-danger" onClick={() => stop()} disabled={!status.running}>Stop Automation</button>
        </div>
        {!session.connected && <p className="mt-2 text-xs muted">Connect Facebook to enable Start.</p>}
      </Card>

      <Card title="Recent activity"><ActivityList items={activity.slice(0, 8)} /></Card>
    </>
  );
}
