"use client";

import { useEffect, useRef, useState } from "react";
import { Download, Upload, Trash2, AlertTriangle } from "lucide-react";
import { getPrefs, setPrefs, type Prefs } from "@/lib/prefs";
import { buildExportManifest, importManifest, clearAllData, type ExportManifest } from "@/lib/storage";
import { makeThumbnail } from "@/lib/imaging/ingest";
import { createZip, readZip, downloadBlob } from "@/lib/zip";
import type { OutputFormat } from "@/lib/imaging/types";
import { track } from "@/lib/analytics";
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

  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect -- one-time hydration of prefs + theme */
    setPrefsState(getPrefs());
    setTheme(readThemeChoice());
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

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
          Optional AI features (alt text, captions, tags) are not enabled in this build. When they
          ship they will run only on an explicit action, downscale the image first, and never store
          it. Bring-your-own-key configuration will live here.
        </p>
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
