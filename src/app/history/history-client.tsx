"use client";

import { useEffect, useState } from "react";
import { Download, Trash2 } from "lucide-react";
import {
  listActivity,
  listExports,
  deleteExport,
  clearActivity,
  type ActivityEntry,
  type ExportRecord,
} from "@/lib/storage";
import { downloadBlob } from "@/lib/zip";
import { formatBytes, formatDate } from "@/lib/format";
import { useToast } from "@/components/ui/toast";

export function HistoryClient() {
  const { toast } = useToast();
  const [activity, setActivity] = useState<ActivityEntry[]>([]);
  const [exports, setExports] = useState<ExportRecord[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    Promise.all([listActivity(), listExports()])
      .then(([a, e]) => {
        setActivity(a);
        setExports(e);
      })
      .finally(() => setLoaded(true));
  }, []);

  async function removeExport(id: string, name: string) {
    await deleteExport(id);
    setExports((current) => current.filter((record) => record.id !== id));
    toast(`Deleted ${name}`);
  }

  async function clearLog() {
    await clearActivity();
    setActivity([]);
    toast("Activity log cleared");
  }

  if (!loaded) return <p className="text-sm text-ink-muted">Loading…</p>;

  return (
    <div className="space-y-10">
      <section>
        <h2 className="text-lg font-semibold text-ink">Saved exports</h2>
        <p className="mt-1 text-sm text-ink-muted">
          The last files you exported, kept locally so you can download them again.
        </p>
        {exports.length === 0 ? (
          <p className="mt-4 rounded-surface border border-line bg-surface p-6 text-sm text-ink-muted">
            No exports yet.
          </p>
        ) : (
          <ul className="mt-4 divide-y divide-line rounded-surface border border-line bg-surface">
            {exports.map((record) => (
              <li key={record.id} className="flex items-center justify-between gap-4 px-4 py-3">
                <div className="min-w-0">
                  <p className="text-data truncate text-sm text-ink">{record.name}</p>
                  <p className="text-data text-xs text-ink-faint">
                    {formatBytes(record.size)} · {formatDate(record.at)}
                  </p>
                </div>
                <div className="flex shrink-0 gap-1">
                  <button
                    type="button"
                    onClick={() => downloadBlob(record.blob, record.name)}
                    aria-label={`Download ${record.name}`}
                    className="inline-flex size-9 items-center justify-center rounded-control border border-line-strong text-ink hover:bg-surface-sunken"
                  >
                    <Download size={16} strokeWidth={1.75} />
                  </button>
                  <button
                    type="button"
                    onClick={() => removeExport(record.id, record.name)}
                    aria-label={`Delete ${record.name}`}
                    className="inline-flex size-9 items-center justify-center rounded-control border border-line-strong text-danger hover:bg-surface-sunken"
                  >
                    <Trash2 size={16} strokeWidth={1.75} />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section>
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-ink">Activity log</h2>
          {activity.length > 0 ? (
            <button
              type="button"
              onClick={clearLog}
              className="text-sm font-medium text-ink-muted hover:text-ink"
            >
              Clear log
            </button>
          ) : null}
        </div>
        {activity.length === 0 ? (
          <p className="mt-4 rounded-surface border border-line bg-surface p-6 text-sm text-ink-muted">
            No activity recorded. You can turn logging off in settings.
          </p>
        ) : (
          <div className="mt-4 overflow-x-auto rounded-surface border border-line bg-surface">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-line text-ink-muted">
                <tr>
                  <th scope="col" className="px-4 py-2 font-medium">Action</th>
                  <th scope="col" className="px-4 py-2 font-medium">Detail</th>
                  <th scope="col" className="px-4 py-2 font-medium">When</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {activity.map((entry) => (
                  <tr key={entry.id}>
                    <td className="text-data px-4 py-2 uppercase text-ink-faint">{entry.action}</td>
                    <td className="px-4 py-2 text-ink">{entry.detail}</td>
                    <td className="text-data whitespace-nowrap px-4 py-2 text-ink-faint">{formatDate(entry.at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
