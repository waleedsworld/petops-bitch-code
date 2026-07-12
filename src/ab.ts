// Lightweight, dependency-free A/B testing harness.
//
// Two responsibilities:
//   1. Sticky variant assignment  — a visitor is bucketed once per experiment
//      and keeps that variant across reloads (persisted in localStorage).
//   2. An event hook               — anything in the app can `track(...)` an
//      event; subscribers (analytics, debugging, tests) receive it. No network
//      calls and no third-party SDK, so it is safe to ship as-is and wire up to
//      a real sink later.

import { useEffect, useRef, useState } from "react";

const VISITOR_KEY = "ab:visitor";
const ASSIGN_PREFIX = "ab:assign:";
const EVENT_BUFFER_KEY = "ab:events";
const EVENT_BUFFER_LIMIT = 50;

export type AbEvent = {
  /** Event name, e.g. "exposure" or "cta_click". */
  name: string;
  /** Arbitrary structured payload. */
  props: Record<string, unknown>;
  /** Epoch milliseconds when the event was recorded. */
  ts: number;
  /** Stable anonymous visitor id. */
  visitor: string;
};

export type ExperimentConfig<V extends string = string> = {
  /** Ordered list of variant ids. The first variant is the control. */
  variants: readonly V[];
  /**
   * Optional relative weights, aligned with `variants`. Defaults to an even
   * split. Weights need not sum to 1 — they are normalised.
   */
  weights?: readonly number[];
};

const hasWindow = typeof window !== "undefined";

function readStorage(key: string): string | null {
  if (!hasWindow) return null;
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeStorage(key: string, value: string): void {
  if (!hasWindow) return;
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Storage can be full or disabled (private mode) — fail quietly.
  }
}

/** FNV-1a 32-bit hash → deterministic float in [0, 1). */
function hashToUnit(input: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  // >>> 0 forces an unsigned 32-bit integer before normalising.
  return (hash >>> 0) / 0x100000000;
}

/** A stable anonymous id for this browser, minted once and reused. */
export function getVisitorId(): string {
  const existing = readStorage(VISITOR_KEY);
  if (existing) return existing;

  const minted =
    hasWindow && "randomUUID" in crypto
      ? crypto.randomUUID()
      : `v_${Math.random().toString(36).slice(2)}${Date.now().toString(36)}`;

  writeStorage(VISITOR_KEY, minted);
  return minted;
}

/**
 * Deterministically bucket the current visitor into one of the experiment's
 * variants. The assignment is sticky: once chosen it is stored and returned on
 * every subsequent call, so a visitor never flips mid-session.
 */
export function getVariant<V extends string>(
  experiment: string,
  config: ExperimentConfig<V>,
): V {
  const { variants } = config;
  if (variants.length === 0) {
    throw new Error(`Experiment "${experiment}" has no variants`);
  }

  const assignKey = `${ASSIGN_PREFIX}${experiment}`;
  const stored = readStorage(assignKey) as V | null;
  if (stored && variants.includes(stored)) return stored;

  const weights = config.weights ?? variants.map(() => 1);
  const total = weights.reduce((sum, w) => sum + (w > 0 ? w : 0), 0);
  const point = hashToUnit(`${getVisitorId()}:${experiment}`) * (total || 1);

  let cursor = 0;
  let chosen: V = variants[0];
  for (let i = 0; i < variants.length; i += 1) {
    cursor += Math.max(0, weights[i] ?? 0);
    if (point < cursor) {
      chosen = variants[i];
      break;
    }
  }

  writeStorage(assignKey, chosen);
  return chosen;
}

// --- Event hook -----------------------------------------------------------

type Subscriber = (event: AbEvent) => void;
const subscribers = new Set<Subscriber>();

/**
 * Subscribe to every tracked A/B event. Returns an unsubscribe function.
 * Use this to forward events to an analytics backend without the harness
 * depending on one.
 */
export function onAbEvent(subscriber: Subscriber): () => void {
  subscribers.add(subscriber);
  return () => {
    subscribers.delete(subscriber);
  };
}

function bufferEvent(event: AbEvent): void {
  const raw = readStorage(EVENT_BUFFER_KEY);
  let buffer: AbEvent[] = [];
  if (raw) {
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) buffer = parsed;
    } catch {
      buffer = [];
    }
  }
  buffer.push(event);
  if (buffer.length > EVENT_BUFFER_LIMIT) {
    buffer = buffer.slice(buffer.length - EVENT_BUFFER_LIMIT);
  }
  writeStorage(EVENT_BUFFER_KEY, JSON.stringify(buffer));
}

/** Read the recent local event buffer (handy for debugging / dashboards). */
export function getBufferedEvents(): AbEvent[] {
  const raw = readStorage(EVENT_BUFFER_KEY);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

/**
 * Record an A/B event. Notifies in-process subscribers, keeps a capped local
 * buffer, and dispatches a `ab:event` DOM CustomEvent so external listeners can
 * hook in with zero coupling.
 */
export function track(name: string, props: Record<string, unknown> = {}): void {
  const event: AbEvent = {
    name,
    props,
    ts: Date.now(),
    visitor: getVisitorId(),
  };

  subscribers.forEach((subscriber) => {
    try {
      subscriber(event);
    } catch {
      // A misbehaving subscriber must not break the app.
    }
  });

  bufferEvent(event);

  if (hasWindow) {
    window.dispatchEvent(new CustomEvent<AbEvent>("ab:event", { detail: event }));
  }
}

// --- React hook -----------------------------------------------------------

export type UseExperimentResult<V extends string> = {
  /** The variant assigned to this visitor. */
  variant: V;
  /** Track an event tagged with this experiment + variant. */
  track: (name: string, props?: Record<string, unknown>) => void;
};

/**
 * React hook for a single experiment. Resolves the sticky variant on mount and
 * fires exactly one `exposure` event so conversion can be measured against the
 * population that actually saw the variant.
 */
export function useExperiment<V extends string>(
  experiment: string,
  config: ExperimentConfig<V>,
): UseExperimentResult<V> {
  // Resolve once on first render; assignment is deterministic + sticky so this
  // stays stable for the component's lifetime.
  const [variant] = useState<V>(() => getVariant(experiment, config));
  const exposed = useRef(false);

  useEffect(() => {
    if (exposed.current) return;
    exposed.current = true;
    track("exposure", { experiment, variant });
  }, [experiment, variant]);

  const trackScoped = (name: string, props: Record<string, unknown> = {}) => {
    track(name, { experiment, variant, ...props });
  };

  return { variant, track: trackScoped };
}
