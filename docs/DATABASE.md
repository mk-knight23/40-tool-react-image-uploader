# Database — MK VisualVault

## There is no server database in v1. This is intentional.

MK VisualVault is local-first (STANDARDS §1). All user data — original images,
thumbnails, albums, tags, favorites, activity log, and saved exports — lives in
the user's own browser via **IndexedDB**. Tiny preferences live in
`localStorage`. Nothing about a user's images is stored on a server, because the
product does not require it.

### Why no server DB

- **Privacy by architecture.** If image bytes never leave the browser, there is nothing on a server to leak, subpoena, or breach. This is a feature, not a limitation (see `PRIVACY.md`).
- **No genuine requirement yet.** v1 has no accounts, no sharing, no cross-device sync, no collaboration. A server database would exist only to be "enterprise-looking," which STANDARDS §15 forbids.
- **Lower cost and ops surface.** No connection pools, migrations, backups, or PII retention policy to run for a tool that works entirely client-side.
- **Faster and offline-capable.** Reads/writes are local; the editor works with no network once the page is loaded.

If cross-device sync or sharing is added later, that is a new, opt-in feature
with its own design and privacy review — not a silent default.

## Client-side stores (IndexedDB)

Database name: `mk-visualvault`, version 1. Wrapped by `idb` in the single typed
module `src/lib/storage.ts`. Object stores:

| Store | Key | Indexes | Contents |
| --- | --- | --- | --- |
| `images` | `id` (uuid) | `by-hash`, `by-createdAt` | original `Blob` (byte-identical), regenerable thumbnail, dims, size, `hash` (SHA-256), tags, favorite, albumIds, timestamps |
| `albums` | `id` (uuid) | — | album name + createdAt |
| `activity` | `id` (uuid) | `by-at` | action log (capped at 500 entries), honours the history toggle |
| `exports` | `id` (uuid) | `by-at` | saved export `Blob`s for re-download from `/history` |

A second, isolated database `mk-visualvault-ai` (store `kv`) holds only an
optional user-supplied AI key (BYOK) — see `AI_ARCHITECTURE.md` and
`src/lib/ai/byok-store.ts`. It is separate so the image library's schema and
lifecycle are independent of AI settings.

### Preferences (localStorage)

Key `vv-prefs`: default output format/quality, `historyEnabled`,
`analyticsConsent`, `consentDecided`. Small scalars only — never image data
(`src/lib/prefs.ts`).

## Data lifecycle

- **Create** — files are validated, decoded, hashed, and thumbnailed on import (`imaging/ingest.ts`), then written to `images`.
- **Deduplicate** — imports are checked against `by-hash`; duplicates are flagged. `findDuplicateGroups()` powers the library dedupe view.
- **Update** — only mutable metadata (name, tags, favorite, albumIds) is updated; the original blob is never rewritten.
- **Export / import** — `buildExportManifest()` produces a JSON manifest + the raw files; `importManifest()` restores them and skips hash-duplicates.
- **Delete / clear** — per-item delete and a full `clearAllData()` (used by the Settings "clear data" control). Deleting an album detaches it from member images rather than deleting them.
- **Quota** — usage is read from `navigator.storage.estimate()` when available and shown on the dashboard; IndexedDB is subject to the browser's per-origin quota.

## Testing

`storage.ts` is covered end-to-end by `src/lib/storage.test.ts` running against
`fake-indexeddb` (see `TEST_REPORT.md`): CRUD, hash lookup, duplicate grouping,
album detach-on-delete, activity capping/skip, exports, usage, and manifest
import dedup.

## Migrations

`DB_VERSION` in `storage.ts` gates the `upgrade` callback. v1 creates all stores
and indexes. Any future schema change increments the version and adds an upgrade
step; because data is local, migrations run per-browser on first open after an
update.
