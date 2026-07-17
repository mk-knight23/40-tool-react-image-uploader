"use client";

import { useEffect, useRef, useState } from "react";
import { Download, Upload, Trash2, AlertTriangle, KeyRound } from "lucide-react";
import { getPrefs, setPrefs, type Prefs } from "@/lib/prefs";
import { buildExportManifest, importManifest, clearAllData, type ExportManifest } from "@/lib/storage";
import { makeThumbnail } from "@/lib/imaging/ingest";
import { createZip, readZip, downloadBlob } from "@/lib/zip";
import type { OutputFormat } from "@/lib/imaging/types";
import { track } from "@/lib/analytics";
import { getByokKey, setByokKey, clearByokKey } from "@/lib/ai/byok-store";
import { fetchAiConfigured } from "@/lib/ai/client";
import { useToast } from "@/components/ui/toast";

type ThemeChoice = "system" | "light" | "dark";
const FORMATS: OutputFormat[] = ["png", "jpeg", "webp"];

function readThemeChoice(): ThemeChoice {
  if (typeof localStorage === "undefined") return "system";
  const stored = localStorage.getItem("vv-theme");
  return stored === "light" || stored === "dark" ? stored : "system";
}

export function SettingsClient() {
  const { toast } = useToast();
  const [prefs, setPrefsState] = useState<Prefs | null>(null);
  const [theme, setTheme] = useState<ThemeChoice>("system");
  const [confirmText, setConfirmText] = useState("");
  const [working, setWorking] = useState(false);
  const importRef = useRef<HTMLInputElement>(null);

  const [byokInput, setByokInput] = useState("");
  const [byokSaved, setByokSaved] = useState(false);
  const [aiConfigured, setAiConfigured] = useState(false);

  useEffect(() => {
    let active = true;
    /* eslint-disable react-hooks/set-state-in-effect -- one-time hydration of prefs + theme + AI status */
    setPrefsState(getPrefs());
    setTheme(readThemeChoice());
    getByokKey().then((key) => {
      if (active) setByokSaved(Boolean(key));
    });
    fetchAiConfigured().then((value) => {
      if (active) setAiConfigured(value);
    });
    /* eslint-enable react-hooks/set-state-in-effect */
    return () => {
      active = false;
    };
  }, []);

  async function saveByok() {
    const key = byokInput.trim();
    if (!key) return;
    await setByokKey(key);
    setByokSaved(true);
    setByokInput("");
    track("settings_changed");
    toast("Key saved in this browser", { tone: "success" });
  }

  async function removeByok() {
    await clearByokKey();
    setByokSaved(false);
    setByokInput("");
    track("settings_changed");
    toast("Key removed", { tone: "default" });
  }

  function update(patch: Partial<Prefs>) {
    const next = setPrefs(patch);
    setPrefsState(next);
    track("settings_changed");
  }

  function applyTheme(choice: ThemeChoice) {
    setTheme(choice);
    /* eslint-disable react-hooks/immutability -- writing the theme onto <html>.dataset is an intended DOM side-effect */
    if (choice === "system") {
      localStorage.removeItem("vv-theme");
      const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
      document.documentElement.dataset.theme = prefersDark ? "dark" : "light";
    } else {
      localStorage.setItem("vv-theme", choice);
      document.documentElement.dataset.theme = choice;
    }
    /* eslint-enable react-hooks/immutability */
  }

  async function exportData() {
    setWorking(true);
    try {
      const { manifest, files } = await buildExportManifest();
      const resolved: { name: string; data: Uint8Array }[] = [];
      for (const file of files) {
        resolved.push({ name: file.path, data: new Uint8Array(await file.blob.arrayBuffer()) });
      }
      resolved.push({
        name: "manifest.json",
        data: new TextEncoder().encode(JSON.stringify(manifest, null, 2)),
      });
      const zipBlob = await createZip(resolved);
      downloadBlob(zipBlob, `visualvault-backup-${Date.now()}.zip`);
      toast("Library exported", { tone: "success" });
    } catch {
      toast("Export failed", { tone: "danger" });
    } finally {
      setWorking(false);
    }
  }

  async function importData(file: File) {
    setWorking(true);
    try {
      const unzipped = await readZip(new Uint8Array(await file.arrayBuffer()));
      const manifestBytes = unzipped["manifest.json"];
      if (!manifestBytes) throw new Error("no manifest");
      const manifest = JSON.parse(new TextDecoder().decode(manifestBytes)) as ExportManifest;
      const result = await importManifest(
        manifest,
        (path) => unzipped[path],
        makeThumbnail,
      );
      toast(`Imported ${result.imported}, skipped ${result.skipped} duplicates`, { tone: "success" });
    } catch {
      toast("That file is not a VisualVault backup", { tone: "danger" });
    } finally {
      setWorking(false);
    }
  }

  async function clearAll() {
    setWorking(true);
    try {
      await clearAllData();
      setConfirmText("");
      toast("All local data cleared", { tone: "success" });
    } finally {
      setWorking(false);
    }
  }

  if (!prefs) return <p className="text-sm text-ink-muted">Loading…</p>;

  return (
    <div className="space-y-8">
      <Section title="Appearance">
        <Row label="Theme" hint="Follows your system by default.">
          <div className="flex overflow-hidden rounded-control border border-line-strong">
            {(["system", "light", "dark"] as ThemeChoice[]).map((choice) => (
              <button
                key={choice}
                type="button"
                onClick={() => applyTheme(choice)}
                aria-pressed={theme === choice}
                className={[
                  "border-r border-line-strong px-3 py-1.5 text-sm capitalize last:border-r-0",
                  theme === choice ? "bg-ink text-canvas" : "text-ink hover:bg-surface-sunken",
                ].join(" ")}
              >
                {choice}
              </button>
            ))}
          </div>
        </Row>
      </Section>

      <Section title="Export defaults">
        <Row label="Default format">
          <div className="flex overflow-hidden rounded-control border border-line-strong">
            {FORMATS.map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => update({ defaultFormat: f })}
                aria-pressed={prefs.defaultFormat === f}
                className={[
                  "border-r border-line-strong px-3 py-1.5 text-sm uppercase last:border-r-0",
                  prefs.defaultFormat === f ? "bg-ink text-canvas" : "text-ink hover:bg-surface-sunken",
                ].join(" ")}
              >
                {f}
              </button>
            ))}
          </div>
        </Row>
        <Row label="Default quality" hint={`${Math.round(prefs.defaultQuality * 100)}%`}>
          <input
            type="range"
            min={1}
            max={100}
            value={Math.round(prefs.defaultQuality * 100)}
            onChange={(e) => update({ defaultQuality: Number(e.target.value) / 100 })}
            className="w-40 accent-[var(--vv-accent)]"
            aria-label="Default quality"
          />
        </Row>
      </Section>

      <Section title="Privacy">
        <ToggleRow
          label="Keep an activity log"
          hint="Records imports and exports locally. Turn off to write nothing."
          checked={prefs.historyEnabled}
          onChange={(value) => update({ historyEnabled: value })}
        />
        <ToggleRow
          label="Allow anonymous analytics"
          hint="Off by default. Only counts and bucketed sizes — never image data or file names. Requires a configured analytics ID to do anything."
          checked={prefs.analyticsConsent}
          onChange={(value) => update({ analyticsConsent: value })}
        />
      </Section>

      <Section title="AI assists">
        <p className="text-sm text-ink-muted">
          Optional AI features (alt text, captions, tags, quality checks, and more) run only when you
          press Run in the tool. The image is downscaled in your browser first, sent for that one
          request, and never stored. AI is off unless the server has a gateway key or you add your
          own below.
        </p>
        <p className="text-sm">
          <span className="font-medium text-ink">Server status: </span>
          <span className={aiConfigured ? "text-success" : "text-ink-muted"}>
            {aiConfigured ? "AI gateway available" : "no server key — bring your own below"}
          </span>
        </p>

        <div className="rounded-surface border border-line bg-surface-sunken p-4">
          <p className="flex items-center gap-2 font-medium text-ink">
            <KeyRound size={18} strokeWidth={1.75} aria-hidden="true" />
            Your AI Gateway key (optional)
          </p>
          <p className="mt-1 text-sm text-ink-muted">
            Stored only in this browser (IndexedDB) and sent with each AI request as a header. It is
            never written to our server or logs. Remove it anytime.
          </p>
          {byokSaved ? (
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span className="text-data inline-flex items-center gap-1.5 rounded-control bg-surface px-3 py-2 text-sm text-ink">
                A key is saved in this browser
              </span>
              <button
                type="button"
                onClick={removeByok}
                disabled={working}
                className="inline-flex h-10 items-center gap-2 rounded-control border border-line-strong px-4 text-sm font-medium text-ink hover:bg-surface-sunken disabled:opacity-45"
              >
                <Trash2 size={16} strokeWidth={1.75} aria-hidden="true" /> Remove key
              </button>
            </div>
          ) : (
            <div className="mt-3 flex flex-wrap gap-2">
              <input
                type="password"
                value={byokInput}
                onChange={(e) => setByokInput(e.target.value)}
                placeholder="AI Gateway API key"
                autoComplete="off"
                spellCheck={false}
                aria-label="AI Gateway API key"
                className="text-data h-10 min-w-56 flex-1 rounded-control border border-line-strong bg-surface px-3 text-sm text-ink"
              />
              <button
                type="button"
                onClick={saveByok}
                disabled={!byokInput.trim()}
                className="inline-flex h-10 items-center gap-2 rounded-control bg-accent px-4 text-sm font-medium text-on-accent hover:bg-accent-strong disabled:cursor-not-allowed disabled:opacity-45"
              >
                Save key
              </button>
            </div>
          )}
        </div>
      </Section>

      <Section title="Your data">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={exportData}
            disabled={working}
            className="inline-flex h-11 items-center gap-2 rounded-control border border-line-strong px-4 font-medium text-ink hover:bg-surface-sunken disabled:opacity-45"
          >
            <Download size={18} strokeWidth={1.75} aria-hidden="true" /> Export library
          </button>
          <button
            type="button"
            onClick={() => importRef.current?.click()}
            disabled={working}
            className="inline-flex h-11 items-center gap-2 rounded-control border border-line-strong px-4 font-medium text-ink hover:bg-surface-sunken disabled:opacity-45"
          >
            <Upload size={18} strokeWidth={1.75} aria-hidden="true" /> Import backup
          </button>
          <input
            ref={importRef}
            type="file"
            accept=".zip,application/zip"
            className="sr-only"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) importData(file);
              e.target.value = "";
            }}
          />
        </div>

        <div className="mt-6 rounded-surface border border-danger/40 bg-surface p-4">
          <p className="flex items-center gap-2 font-medium text-ink">
            <AlertTriangle size={18} strokeWidth={1.75} className="text-danger" aria-hidden="true" />
            Clear all data
          </p>
          <p className="mt-1 text-sm text-ink-muted">
            Permanently deletes every image, album, export, and log entry from this browser. Type
            <span className="text-data mx-1 rounded bg-surface-sunken px-1">DELETE</span>to confirm.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <input
              type="text"
              value={confirmText}
              onChange={(e) => setConfirmText(e.target.value)}
              placeholder="DELETE"
              aria-label="Type DELETE to confirm"
              className="text-data h-11 w-32 rounded-control border border-line-strong bg-surface px-3 text-sm text-ink"
            />
            <button
              type="button"
              onClick={clearAll}
              disabled={confirmText !== "DELETE" || working}
              className="inline-flex h-11 items-center gap-2 rounded-control bg-danger px-4 font-medium text-on-danger hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-45"
            >
              <Trash2 size={18} strokeWidth={1.75} aria-hidden="true" /> Delete everything
            </button>
          </div>
        </div>
      </Section>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-surface border border-line bg-surface p-5">
      <h2 className="text-lg font-semibold text-ink">{title}</h2>
      <div className="mt-4 space-y-4">{children}</div>
    </section>
  );
}

function Row({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div>
        <p className="font-medium text-ink">{label}</p>
        {hint ? <p className="text-sm text-ink-muted">{hint}</p> : null}
      </div>
      {children}
    </div>
  );
}

function ToggleRow({
  label,
  hint,
  checked,
  onChange,
}: {
  label: string;
  hint?: string;
  checked: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <Row label={label} hint={hint}>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => onChange(!checked)}
        className={[
          "relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors duration-[var(--motion-fast)]",
          checked ? "bg-accent" : "bg-line-strong",
        ].join(" ")}
      >
        <span
          className={[
            "inline-block size-5 rounded-full bg-surface shadow-1 transition-transform duration-[var(--motion-fast)]",
            checked ? "translate-x-5" : "translate-x-0.5",
          ].join(" ")}
        />
      </button>
    </Row>
  );
}
