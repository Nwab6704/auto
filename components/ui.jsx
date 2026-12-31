"use client";

export function Card({ title, hint, children, className = "" }) {
  return (
    <section className={`card ${className}`}>
      {title && <h2 className="text-base font-semibold">{title}</h2>}
      {hint && <p className="mt-1 text-sm muted">{hint}</p>}
      <div className={title ? "mt-4" : ""}>{children}</div>
    </section>
  );
}

export function Toggle({ label, checked, onChange }) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-4 py-2">
      <span className="text-sm font-medium">{label}</span>
      <button type="button" role="switch" aria-checked={checked} aria-label={label} onClick={() => onChange(!checked)}
        className={`relative h-6 w-11 shrink-0 rounded-full transition ${checked ? "bg-indigo-600" : "bg-slate-300 dark:bg-slate-700"}`}>
        <span className={`absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow transition ${checked ? "translate-x-5" : ""}`} />
      </button>
    </label>
  );
}

// Commits on blur so typing isn't interrupted by range clamping.
export function NumberField({ label, value, min, max, onCommit, suffix }) {
  return (
    <label className="flex items-center justify-between gap-4 py-2 text-sm font-medium">
      <span>{label}</span>
      <span className="flex items-center gap-2">
        <input key={value} type="number" defaultValue={value} min={min} max={max} className="input w-24"
          onBlur={(e) => onCommit(e.target.value)} onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()} />
        <span className="muted w-12">{suffix}</span>
      </span>
    </label>
  );
}

export function Stat({ icon, label, value }) {
  return (
    <div className="card flex items-center gap-4">
      <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-indigo-50 text-xl dark:bg-indigo-950">{icon}</div>
      <div className="min-w-0">
        <p className="text-sm muted">{label}</p>
        <p className="truncate text-2xl font-bold">{value}</p>
      </div>
    </div>
  );
}

export const Spinner = () => (
  <span aria-label="Loading" className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent align-middle" />
);

export function ActivityList({ items }) {
  if (!items.length) return <p className="text-sm muted">No activity yet.</p>;
  return (
    <ul className="divide-y divide-slate-200 dark:divide-slate-800">
      {items.map((a, i) => (
        <li key={`${a.at}-${i}`} className="flex items-start justify-between gap-3 py-2 text-sm">
          <span>{a.ok ? "✅" : "⚠️"} {a.note}</span>
          <time className="shrink-0 muted">{new Date(a.at).toLocaleString()}</time>
        </li>
      ))}
    </ul>
  );
}
