import { router } from "expo-router";

/**
 * App-wide double-tap guard for navigation.
 *
 * A fast double tap on a button that calls `router.push(...)` used to open
 * the same page twice (and a double tap on Back went back two pages). This
 * wraps the shared `router` object — which `useRouter()` also returns — so an
 * identical navigation call repeated within GUARD_MS is ignored.
 *
 * Only *identical* calls are dropped (same method + same destination), so
 * legitimate sequences like `router.back()` followed by `router.push(...)`
 * still work.
 */

const GUARD_MS = 700;
const GUARDED = ["push", "navigate", "replace", "back", "dismiss", "dismissTo", "dismissAll"] as const;
const INSTALLED = Symbol.for("reploot.navigationGuard");

type GuardedMethod = (typeof GUARDED)[number];

let last: { key: string; at: number } | null = null;

const keyOf = (method: GuardedMethod, args: unknown[]) => {
  try {
    return `${method}:${JSON.stringify(args)}`;
  } catch {
    return `${method}:${String(args[0])}`;
  }
};

/** True when this exact call already ran moments ago. */
export function isDuplicateNavigation(method: GuardedMethod, args: unknown[]): boolean {
  const key = keyOf(method, args);
  const now = Date.now();
  if (last && last.key === key && now - last.at < GUARD_MS) return true;
  last = { key, at: now };
  return false;
}

export function installNavigationGuard() {
  const target = router as unknown as Record<string, unknown> & { [INSTALLED]?: boolean };
  if (target[INSTALLED]) return; // survives Fast Refresh without double-wrapping
  target[INSTALLED] = true;

  for (const method of GUARDED) {
    const original = target[method];
    if (typeof original !== "function") continue;
    target[method] = (...args: unknown[]) => {
      if (isDuplicateNavigation(method, args)) return;
      return (original as (...a: unknown[]) => unknown)(...args);
    };
  }
}

installNavigationGuard();
