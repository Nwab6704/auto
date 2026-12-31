"use client";
import { useState } from "react";
import { useApp } from "@/components/AppProvider";
import { Card, Toggle } from "@/components/ui";
import { LIMITS, clamp } from "@/lib/storage";

const REACTIONS = [["LIKE", "👍", "Like"], ["LOVE", "❤️", "Love"], ["CARE", "🥰", "Care"], ["HAHA", "😆", "Haha"], ["WOW", "😮", "Wow"], ["SAD", "😢", "Sad"], ["ANGRY", "😡", "Angry"]];

function Form() {
  const { settings, update, notify } = useApp();
  const [enabled, setEnabled] = useState(settings.autoReaction);
  const [delay, setDelay] = useState(settings.reactionDelay);
  const submit = (e) => {
    e.preventDefault();
    const value = clamp(delay, LIMITS.reactionDelay);
    setDelay(value);
    update({ autoReaction: enabled, reactionDelay: value, reaction: "LIKE" });
    notify("Reaction settings saved.");
  };
  return (
    <form onSubmit={submit} className="space-y-6">
      <Card title="Reaction" hint="Meta's official API lets a Page add only Like. The other reactions can't be sent by any approved app.">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
          {REACTIONS.map(([id, emoji, label]) => {
            const supported = id === "LIKE";
            return (
              <button key={id} type="button" disabled={!supported} aria-pressed={supported}
                className={`rounded-2xl border p-4 text-center ${supported ? "border-indigo-600 bg-indigo-50 ring-2 ring-indigo-600 dark:bg-indigo-950" : "cursor-not-allowed border-slate-200 opacity-40 dark:border-slate-800"}`}>
                <span className="block text-3xl">{emoji}</span>
                <span className="mt-1 block text-sm font-semibold">{label}</span>
                <span className="block text-[11px] muted">{supported ? "Selected" : "Not in API"}</span>
              </button>
            );
          })}
        </div>
      </Card>
      <Card title="Behaviour">
        <Toggle label="Enable auto reactions" checked={enabled} onChange={setEnabled} />
        <label className="flex items-center justify-between gap-4 py-2 text-sm font-medium">
          Reaction delay (seconds, {LIMITS.reactionDelay[0]}–{LIMITS.reactionDelay[1]})
          <input type="number" className="input w-24" value={delay} onChange={(e) => setDelay(e.target.value)} />
        </label>
        <button className="btn mt-3">Save settings</button>
      </Card>
    </form>
  );
}

export default function Reactions() {
  const { ready } = useApp();
  return (
    <>
      <h1 className="text-2xl font-bold">Auto Reaction settings</h1>
      {ready && <Form />}
    </>
  );
}
