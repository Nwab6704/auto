"use client";
import { useState } from "react";
import { useApp } from "@/components/AppProvider";
import { Card, NumberField, Toggle } from "@/components/ui";
import { LIMITS } from "@/lib/storage";

export default function Comments() {
  const { ready, settings, update, notify } = useApp();
  const [text, setText] = useState("");
  const [editing, setEditing] = useState(null);
  if (!ready) return null;
  const list = settings.comments;

  const submit = (e) => {
    e.preventDefault();
    const value = text.trim();
    if (!value) return notify("Write a comment first.", "error");
    if (list.some((c) => c.id !== editing && c.text.toLowerCase() === value.toLowerCase())) return notify("That comment is already saved.", "error");
    if (!editing && list.length >= 50) return notify("You can save up to 50 comments.", "error");
    update({
      comments: editing
        ? list.map((c) => (c.id === editing ? { ...c, text: value } : c))
        : [...list, { id: `${Date.now()}`, text: value, selected: true }],
    });
    notify(editing ? "Comment updated." : "Comment added.");
    setText("");
    setEditing(null);
  };

  return (
    <>
      <h1 className="text-2xl font-bold">Custom comments</h1>
      <Card title={editing ? "Edit comment" : "Add comment"} hint="Selected comments are used in turn. Each person gets at most one automatic reply per post.">
        <form onSubmit={submit}>
          <textarea className="input w-full" rows={3} maxLength={500} value={text} onChange={(e) => setText(e.target.value)} placeholder="Thanks for your comment! We'll get back to you soon." aria-label="Comment text" />
          <div className="mt-3 flex items-center gap-3">
            <button className="btn">{editing ? "Save changes" : "Add comment"}</button>
            {editing && <button type="button" className="btn-ghost" onClick={() => { setEditing(null); setText(""); }}>Cancel</button>}
            <span className="ml-auto text-xs muted">{text.length}/500</span>
          </div>
        </form>
      </Card>

      <Card title={`Saved comments (${list.length})`}>
        {!list.length && <p className="text-sm muted">No comments saved yet.</p>}
        <ul className="space-y-2">
          {list.map((c) => (
            <li key={c.id} className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 p-3 dark:border-slate-800">
              <input type="checkbox" className="h-4 w-4 accent-indigo-600" checked={c.selected} aria-label={`Use: ${c.text}`}
                onChange={(e) => update({ comments: list.map((x) => (x.id === c.id ? { ...x, selected: e.target.checked } : x)) })} />
              <span className="min-w-0 flex-1 break-words text-sm">{c.text}</span>
              <button className="btn-ghost !py-1" onClick={() => { setEditing(c.id); setText(c.text); window.scrollTo({ top: 0, behavior: "smooth" }); }}>Edit</button>
              <button className="btn-ghost !py-1 text-rose-600" onClick={() => {
                if (!confirm("Delete this comment?")) return;
                update({ comments: list.filter((x) => x.id !== c.id) });
                if (editing === c.id) { setEditing(null); setText(""); }
                notify("Comment deleted.");
              }}>Delete</button>
            </li>
          ))}
        </ul>
      </Card>

      <Card title="Behaviour" hint="Changes save automatically.">
        <Toggle label="Enable auto comments" checked={settings.autoComment} onChange={(v) => update({ autoComment: v })} />
        <NumberField label="Comment delay" suffix="sec" value={settings.commentDelay} min={LIMITS.commentDelay[0]} max={LIMITS.commentDelay[1]} onCommit={(v) => update({ commentDelay: v })} />
      </Card>
    </>
  );
}
