"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Images, HardDrive, FileArchive, Layers } from "lucide-react";
import { storageUsage, listActivity, type StorageUsage, type ActivityEntry } from "@/lib/storage";
import { formatBytes, formatDate } from "@/lib/format";

export function DashboardClient() {
  const [usage, setUsage] = useState<StorageUsage | null>(null);
  const [activity, setActivity] = useState<ActivityEntry[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    Promise.all([storageUsage(), listActivity()])
      .then(([u, a]) => {
        setUsage(u);
        setActivity(a.slice(0, 8));
      })
      .finally(() => setLoaded(true));
  }, []);

  if (loaded && usage && usage.imageCount === 0 && usage.exportCount === 0) {
    return (
      <div className="rounded-surface border border-line bg-surface p-10 text-center">
        <Images size={32} strokeWidth={1.5} className="mx-auto text-ink-faint" aria-hidden="true" />
        <p className="mt-3 font-medium text-ink">Nothing stored yet</p>
        <p className="mt-1 text-sm text-ink-muted">Your dashboard fills in once you import images.</p>
        <Link
          href="/tool"
          className="mt-5 inline-flex h-11 items-center rounded-control bg-accent px-5 font-medium text-on-accent hover:bg-accent-strong"
        >
          Open the tool
        </Link>
      </div>
    );
  }

  const quotaPct =
    usage?.estimate?.usage && usage.estimate.quota
      ? Math.min(100, Math.round((usage.estimate.usage / usage.estimate.quota) * 100))
      : null;

  return (
    <div className="space-y-8">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatTile icon={<Images size={18} strokeWidth={1.75} />} label="Images" value={usage ? String(usage.imageCount) : "—"} />
        <StatTile icon={<HardDrive size={18} strokeWidth={1.75} />} label="Image storage" value={usage ? formatBytes(usage.imageBytes) : "—"} />
        <StatTile icon={<FileArchive size={18} strokeWidth={1.75} />} label="Saved exports" value={usage ? String(usage.exportCount) : "—"} />
        <StatTile icon={<Layers size={18} strokeWidth={1.75} />} label="Export storage" value={usage ? formatBytes(usage.exportBytes) : "—"} />
      </div>

      {quotaPct !== null && usage?.estimate ? (
        <section className="rounded-surface border border-line bg-surface p-5">
          <h2 className="text-sm font-semibold text-ink">Browser storage quota</h2>
          <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-surface-sunken">
            <div className="h-full rounded-full bg-accent" style={{ width: `${quotaPct}%` }} />
          </div>
          <p className="text-data mt-2 text-sm text-ink-muted">
            {formatBytes(usage.estimate.usage ?? 0)} of {formatBytes(usage.estimate.quota ?? 0)} used ({quotaPct}%)
          </p>
        </section>
      ) : null}

      {usage && (usage.perAlbum.length > 0 || usage.unfiled.count > 0) ? (
        <section className="rounded-surface border border-line bg-surface p-5">
          <h2 className="text-sm font-semibold text-ink">By album</h2>
          <ul className="mt-3 divide-y divide-line">
            {usage.perAlbum.map((row) => (
              <li key={row.album.id} className="flex items-center justify-between py-2 text-sm">
                <span className="text-ink">{row.album.name}</span>
                <span className="text-data text-ink-muted">
                  {row.count} · {formatBytes(row.bytes)}
                </span>
              </li>
            ))}
            <li className="flex items-center justify-between py-2 text-sm">
              <span className="text-ink-muted">Unfiled</span>
              <span className="text-data text-ink-muted">
                {usage.unfiled.count} · {formatBytes(usage.unfiled.bytes)}
              </span>
            </li>
          </ul>
        </section>
      ) : null}

      <section className="rounded-surface border border-line bg-surface p-5">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-ink">Recent activity</h2>
          <Link href="/history" className="text-sm font-medium text-accent hover:underline">
            View all
          </Link>
        </div>
        {activity.length === 0 ? (
          <p className="mt-3 text-sm text-ink-muted">No activity recorded yet.</p>
        ) : (
          <ul className="mt-3 divide-y divide-line">
            {activity.map((entry) => (
              <li key={entry.id} className="flex items-center justify-between gap-4 py-2 text-sm">
                <span className="truncate text-ink">
                  <span className="text-data mr-2 uppercase text-ink-faint">{entry.action}</span>
                  {entry.detail}
                </span>
                <span className="text-data shrink-0 text-ink-faint">{formatDate(entry.at)}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

function StatTile({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="rounded-surface border border-line bg-surface p-5">
      <div className="flex items-center gap-2 text-ink-muted">
        {icon}
        <span className="text-sm">{label}</span>
      </div>
      <p className="text-data mt-2 text-2xl font-semibold text-ink">{value}</p>
    </div>
  );
}
