"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Sparkles, Loader2, Square, Copy, KeyRound, Info } from "lucide-react";
import Link from "next/link";
import { track } from "@/lib/analytics";
import { useToast } from "@/components/ui/toast";
import { canvasToDownscaledJpegDataUrl } from "@/lib/ai/downscale";
import {
  runAiObject,
  runAiStream,
  fetchAiConfigured,
  getAiUsage,
  recordAiUse,
  AiRequestError,
  type AiUsage,
} from "@/lib/ai/client";
import { getByokKey } from "@/lib/ai/byok-store";
import { deterministicFilename } from "@/lib/ai/fallback";
import {
  AI_CAPABILITIES,
  getCapabilityMeta,
  SOCIAL_PLATFORMS,
  type AiCapabilityId,
  type SocialPlatform,
} from "@/lib/ai/catalog";
import type { TagsResult, FilenameResult, QualityResult } from "@/lib/ai/schemas";
import type { EditorController } from "../controller";
import { PanelSection } from "./field";

type Tone = "neutral" | "playful" | "professional" | "punchy";
const TONES: Tone[] = ["neutral", "playful", "professional", "punchy"];

type ObjectResult = TagsResult | FilenameResult | QualityResult;

const inputClass =
  "text-data h-9 w-full rounded-control border border-line-strong bg-surface px-2 text-sm text-ink";

export function AiPanel({ controller }: { controller: EditorController }) {
  const { toast } = useToast();
  const [configured, setConfigured] = useState(false);
  const [hasByok, setHasByok] = useState(false);
  const [usage, setUsage] = useState<AiUsage | null>(null);

  const [activeId, setActiveId] = useState<AiCapabilityId>("alt-text");
  const [tone, setTone] = useState<Tone>("neutral");
  const [platform, setPlatform] = useState<SocialPlatform>("instagram");
  const [productName, setProductName] = useState("");
  const [category, setCategory] = useState("");
  const [context, setContext] = useState("");

  const [running, setRunning] = useState(false);
  const [streamText, setStreamText] = useState("");
  const [objectResult, setObjectResult] = useState<ObjectResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    let active = true;
    /* eslint-disable react-hooks/set-state-in-effect -- one-time hydration of AI availability + usage */
    setUsage(getAiUsage());
    getByokKey().then((key) => {
      if (active) setHasByok(Boolean(key));
    });
    fetchAiConfigured().then((value) => {
      if (active) setConfigured(value);
    });
    /* eslint-enable react-hooks/set-state-in-effect */
    return () => {
      active = false;
    };
  }, []);

  const meta = getCapabilityMeta(activeId);
  const available = configured || hasByok;
  const quotaExhausted = (usage?.remaining ?? 1) <= 0;
  const canRun = available && !running && !quotaExhausted && Boolean(controller.currentCanvas);

  function resetResults() {
    setStreamText("");
    setObjectResult(null);
    setError(null);
  }

  function switchCapability(id: AiCapabilityId) {
    setActiveId(id);
    resetResults();
  }

  function buildPayload(image: string): Record<string, unknown> {
    const trimmedContext = context.trim();
    const base: Record<string, unknown> = { image };
    if (trimmedContext && activeId !== "quality") base.context = trimmedContext;
    if (activeId === "caption") base.tone = tone;
    if (activeId === "social") {
      base.platform = platform;
      base.tone = tone;
    }
    if (activeId === "marketplace") {
      if (productName.trim()) base.productName = productName.trim();
      if (category.trim()) base.category = category.trim();
    }
    return base;
  }

  async function run() {
    const canvas = controller.currentCanvas;
    if (!canvas) return;
    if (quotaExhausted) {
      setError("You've reached today's AI limit in this browser.");
      track("quota_reached", { feature: activeId });
      return;
    }

    let image: string;
    try {
      image = canvasToDownscaledJpegDataUrl(canvas);
    } catch {
      setError("Could not prepare the image.");
      return;
    }

    const controllerAbort = new AbortController();
    abortRef.current = controllerAbort;
    setRunning(true);
    resetResults();
    track("ai_started", { feature: activeId });

    try {
      const payload = buildPayload(image);
      if (meta.mode === "stream") {
        await runAiStream(activeId, payload, setStreamText, controllerAbort.signal);
      } else {
        const data = await runAiObject<ObjectResult>(activeId, payload, controllerAbort.signal);
        setObjectResult(data);
      }
      setUsage(recordAiUse());
      track("ai_completed", { feature: activeId });
    } catch (err) {
      if (controllerAbort.signal.aborted) {
        // user cancelled — leave any partial stream in place, no error
      } else if (err instanceof AiRequestError) {
        setError(err.message);
        track("ai_failed", { feature: activeId, code: err.code });
      } else {
        setError("The AI request failed.");
        track("ai_failed", { feature: activeId });
      }
    } finally {
      setRunning(false);
      abortRef.current = null;
    }
  }

  function cancel() {
    abortRef.current?.abort();
  }

  async function copy(text: string) {
    try {
      await navigator.clipboard.writeText(text);
      toast("Copied", { tone: "success" });
      track("result_copied", { feature: activeId });
    } catch {
      toast("Copy failed", { tone: "danger" });
    }
  }

  const deterministicName = useMemo(
    () => deterministicFilename(controller.imageName, controller.resultDims),
    [controller.imageName, controller.resultDims],
  );

  return (
    <PanelSection title="AI assists">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-ink-muted">
        <span className="inline-flex items-center gap-1.5">
          <Sparkles size={14} strokeWidth={1.75} aria-hidden="true" />
          {hasByok ? "Using your key" : available ? "Ready" : "Not available"}
        </span>
        {usage ? (
          <span className="text-data" aria-label={`AI usage: ${usage.used} of ${usage.limit} today`}>
            {usage.used}/{usage.limit} today
          </span>
        ) : null}
      </div>

      {!available ? (
        <p className="mt-3 flex gap-2 rounded-control bg-surface-sunken p-3 text-sm text-ink-muted">
          <Info size={16} strokeWidth={1.75} className="mt-0.5 shrink-0" aria-hidden="true" />
          <span>
            AI isn&apos;t configured on this server. You can add your own key in{" "}
            <Link href="/settings" className="font-medium text-accent hover:underline">
              Settings
            </Link>
            . It stays in your browser. The image is downscaled and sent only when you press Run.
          </span>
        </p>
      ) : (
        <p className="mt-3 text-xs text-ink-faint">
          Runs only when you press Run. The image is downscaled in your browser first, sent for this
          request, and never stored.
        </p>
      )}

      <div className="mt-3">
        <label htmlFor="ai-capability" className="text-data block text-xs text-ink-muted">
          Assist
        </label>
        <select
          id="ai-capability"
          value={activeId}
          onChange={(e) => switchCapability(e.target.value as AiCapabilityId)}
          className={`${inputClass} mt-1`}
        >
          {AI_CAPABILITIES.map((capability) => (
            <option key={capability.id} value={capability.id}>
              {capability.label}
            </option>
          ))}
        </select>
        <p className="mt-1 text-xs text-ink-faint">{meta.description}</p>
      </div>

      {/* capability-specific inputs */}
      {(activeId === "caption" || activeId === "social") && (
        <div className="mt-3">
          <label htmlFor="ai-tone" className="text-data block text-xs text-ink-muted">
            Tone
          </label>
          <select
            id="ai-tone"
            value={tone}
            onChange={(e) => setTone(e.target.value as Tone)}
            className={`${inputClass} mt-1 capitalize`}
          >
            {TONES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>
      )}

      {activeId === "social" && (
        <div className="mt-3">
          <label htmlFor="ai-platform" className="text-data block text-xs text-ink-muted">
            Platform
          </label>
          <select
            id="ai-platform"
            value={platform}
            onChange={(e) => setPlatform(e.target.value as SocialPlatform)}
            className={`${inputClass} mt-1 capitalize`}
          >
            {SOCIAL_PLATFORMS.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </div>
      )}

      {activeId === "marketplace" && (
        <div className="mt-3 grid grid-cols-2 gap-2">
          <div>
            <label htmlFor="ai-product" className="text-data block text-xs text-ink-muted">
              Product name
            </label>
            <input
              id="ai-product"
              value={productName}
              onChange={(e) => setProductName(e.target.value)}
              maxLength={120}
              className={`${inputClass} mt-1`}
            />
          </div>
          <div>
            <label htmlFor="ai-category" className="text-data block text-xs text-ink-muted">
              Category
            </label>
            <input
              id="ai-category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              maxLength={80}
              className={`${inputClass} mt-1`}
            />
          </div>
        </div>
      )}

      {activeId !== "quality" && (
        <div className="mt-3">
          <label htmlFor="ai-context" className="text-data block text-xs text-ink-muted">
            Context (optional)
          </label>
          <input
            id="ai-context"
            value={context}
            onChange={(e) => setContext(e.target.value)}
            maxLength={500}
            placeholder="Anything the model should know"
            className={`${inputClass} mt-1`}
          />
        </div>
      )}

      <div className="mt-3 flex gap-2">
        <button
          type="button"
          onClick={run}
          disabled={!canRun}
          aria-busy={running || undefined}
          className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-control bg-accent font-medium text-on-accent hover:bg-accent-strong active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45"
        >
          {running ? (
            <Loader2 size={16} strokeWidth={2} className="animate-spin" aria-hidden="true" />
          ) : (
            <Sparkles size={16} strokeWidth={1.75} aria-hidden="true" />
          )}
          {running ? "Working…" : "Run"}
        </button>
        {running ? (
          <button
            type="button"
            onClick={cancel}
            className="inline-flex h-10 items-center justify-center gap-1.5 rounded-control border border-line-strong px-3 text-sm font-medium text-ink hover:bg-surface-sunken"
          >
            <Square size={14} strokeWidth={2} aria-hidden="true" /> Cancel
          </button>
        ) : null}
      </div>

      {quotaExhausted && available ? (
        <p className="mt-2 text-xs text-ink-muted">
          Daily limit reached in this browser. It resets tomorrow.
        </p>
      ) : null}

      {error ? (
        <p role="alert" className="mt-3 rounded-control bg-danger/10 p-3 text-sm text-danger">
          {error}
        </p>
      ) : null}

      {/* streamed text result */}
      {meta.mode === "stream" && streamText ? (
        <div className="mt-3">
          <div className="text-data whitespace-pre-wrap rounded-control border border-line bg-surface-sunken p-3 text-sm text-ink">
            {streamText}
            {running ? <span className="ml-0.5 animate-pulse">▍</span> : null}
          </div>
          {!running ? (
            <button
              type="button"
              onClick={() => copy(streamText)}
              className="mt-2 inline-flex h-8 items-center gap-1.5 rounded-control border border-line-strong px-2.5 text-xs font-medium text-ink hover:bg-surface-sunken"
            >
              <Copy size={13} strokeWidth={1.75} aria-hidden="true" /> Copy
            </button>
          ) : null}
        </div>
      ) : null}

      {/* structured results */}
      {objectResult && activeId === "tags" ? (
        <TagsView result={objectResult as TagsResult} onCopy={copy} />
      ) : null}
      {objectResult && activeId === "filename" ? (
        <FilenameView result={objectResult as FilenameResult} onCopy={copy} />
      ) : null}
      {objectResult && activeId === "quality" ? (
        <QualityView result={objectResult as QualityResult} />
      ) : null}

      {/* deterministic, non-AI filename is always available */}
      {activeId === "filename" ? (
        <div className="mt-3 rounded-control border border-dashed border-line-strong p-3">
          <p className="text-data flex items-center gap-1.5 text-xs text-ink-muted">
            <KeyRound size={13} strokeWidth={1.75} aria-hidden="true" /> Without AI
          </p>
          <div className="mt-1 flex items-center justify-between gap-2">
            <code className="text-data truncate text-sm text-ink">{deterministicName}</code>
            <button
              type="button"
              onClick={() => copy(deterministicName)}
              className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-control border border-line-strong px-2.5 text-xs font-medium text-ink hover:bg-surface-sunken"
            >
              <Copy size={13} strokeWidth={1.75} aria-hidden="true" /> Copy
            </button>
          </div>
        </div>
      ) : null}
    </PanelSection>
  );
}

function TagsView({ result, onCopy }: { result: TagsResult; onCopy: (text: string) => void }) {
  return (
    <div className="mt-3 space-y-3">
      <div>
        <p className="text-data text-xs text-ink-muted">Tags</p>
        <div className="mt-1 flex flex-wrap gap-1.5">
          {result.tags.map((tag) => (
            <span
              key={tag}
              className="text-data rounded-full bg-surface-sunken px-2 py-0.5 text-xs text-ink"
            >
              {tag}
            </span>
          ))}
        </div>
      </div>
      <div>
        <p className="text-data text-xs text-ink-muted">Categories</p>
        <div className="mt-1 flex flex-wrap gap-1.5">
          {result.categories.map((category) => (
            <span
              key={category}
              className="text-data rounded-full border border-line-strong px-2 py-0.5 text-xs text-ink"
            >
              {category}
            </span>
          ))}
        </div>
      </div>
      <button
        type="button"
        onClick={() => onCopy(result.tags.join(", "))}
        className="inline-flex h-8 items-center gap-1.5 rounded-control border border-line-strong px-2.5 text-xs font-medium text-ink hover:bg-surface-sunken"
      >
        <Copy size={13} strokeWidth={1.75} aria-hidden="true" /> Copy tags
      </button>
    </div>
  );
}

function FilenameView({
  result,
  onCopy,
}: {
  result: FilenameResult;
  onCopy: (text: string) => void;
}) {
  return (
    <div className="mt-3 flex items-center justify-between gap-2 rounded-control bg-surface-sunken p-3">
      <code className="text-data truncate text-sm text-ink">{result.filename}</code>
      <button
        type="button"
        onClick={() => onCopy(result.filename)}
        className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-control border border-line-strong px-2.5 text-xs font-medium text-ink hover:bg-surface-sunken"
      >
        <Copy size={13} strokeWidth={1.75} aria-hidden="true" /> Copy
      </button>
    </div>
  );
}

function QualityView({ result }: { result: QualityResult }) {
  return (
    <div className="text-data mt-3 space-y-2 rounded-control border border-line bg-surface-sunken p-3 text-sm">
      <div className="flex items-center justify-between">
        <span className="text-ink-muted">Rating</span>
        <span className="font-medium text-ink">{result.rating} / 5</span>
      </div>
      <div className="flex items-center justify-between">
        <span className="text-ink-muted">Blur</span>
        <span className="capitalize text-ink">{result.blur}</span>
      </div>
      <div className="flex items-center justify-between">
        <span className="text-ink-muted">Exposure</span>
        <span className="capitalize text-ink">{result.exposure}</span>
      </div>
      {result.issues.length ? (
        <ul className="list-inside list-disc text-ink">
          {result.issues.map((issue) => (
            <li key={issue}>{issue}</li>
          ))}
        </ul>
      ) : null}
      <p className="text-ink">{result.summary}</p>
    </div>
  );
}
