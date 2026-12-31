"use client";
import { useApp } from "@/components/AppProvider";
import { Card, NumberField, Toggle } from "@/components/ui";
import { DEFAULTS, LIMITS } from "@/lib/storage";

export default function Settings() {
  const { ready, settings, update, notify, stop, setActivity } = useApp();
  if (!ready) return null;
  return (
    <>
      <h1 className="text-2xl font-bold">Settings</h1>
      <Card title="Preferences" hint="Saved in this browser only.">
        <Toggle label="Compact cards" checked={settings.compact} onChange={(v) => update({ compact: v })} />
        <NumberField label="Maximum actions per hour" suffix="max" value={settings.hourlyLimit} min={LIMITS.hourlyLimit[0]} max={LIMITS.hourlyLimit[1]} onCommit={(v) => update({ hourlyLimit: v })} />
      </Card>
      <Card title="Local data" hint="Removes saved comments, preferences and activity. The record of already-handled comments is kept to prevent duplicates.">
        <button className="btn-danger" onClick={() => {
          if (!confirm("Reset all settings and activity in this browser?")) return;
          stop();
          try { localStorage.removeItem("fbpa:activity"); } catch {}
          setActivity([]);
          update({ ...DEFAULTS, pageId: settings.pageId });
          notify("Local data reset.");
        }}>Reset local data</button>
      </Card>
    </>
  );
}
