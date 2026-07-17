/**
 * GTM lifecycle helpers (STANDARDS §6). The script is injected ONLY when a
 * container ID is set, the build is production, AND the user has consented.
 * track() in analytics.ts enforces the same gate for every event push, so
 * turning consent off stops all future events immediately; fully unloading the
 * already-injected GTM script takes effect on the next page load.
 */
export const GTM_ID = process.env.NEXT_PUBLIC_GTM_ID;

/** True only when a real container ID exists in a production build. */
export function analyticsAvailable(): boolean {
  return process.env.NODE_ENV === "production" && Boolean(GTM_ID);
}

/** Inject the GTM script once. No-op unless analytics are available. */
export function loadGtm(): void {
  if (typeof window === "undefined") return;
  if (!analyticsAvailable()) return;
  if (document.getElementById("gtm-script")) return;

  window.dataLayer ??= [];
  window.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });

  const script = document.createElement("script");
  script.id = "gtm-script";
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtm.js?id=${GTM_ID}`;
  document.head.appendChild(script);
}
