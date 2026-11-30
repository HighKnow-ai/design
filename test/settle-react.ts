/**
 * Nothing a test file started outlives its jsdom: work left behind makes vitest fail the run with every
 * test passed (React reads `window.event` after teardown). Sources: a commit outside `act`, a `.focus()`,
 * and a library `setTimeout` no unmount clears. Timers are cancelled, not waited out, because a
 * library's delay is private. Load this before React, which captures `setTimeout`. Each package keeps
 * a copy (`design/` builds alone); `scripts/check-vitest-policy.sh` holds them identical.
 */
import { afterAll, vi } from "vitest";

const running = new Set<ReturnType<typeof setTimeout>>();

// A Proxy, so the function keeps what `util.promisify` and fake timers read off it.
globalThis.setTimeout = new Proxy(globalThis.setTimeout, {
  apply(real, thisArg, args: unknown[]) {
    const [callback, ...rest] = args;
    if (typeof callback !== "function") return Reflect.apply(real, thisArg, args) as unknown;
    const timer = Reflect.apply(real, thisArg, [
      (...given: unknown[]) => {
        running.delete(timer);
        Reflect.apply(callback, undefined, given);
      },
      ...rest,
    ]) as ReturnType<typeof setTimeout>;
    running.add(timer);
    return timer;
  },
});

export async function settleReact(): Promise<void> {
  // A clock left faked would hold a React loaded from here to a `setImmediate` that never fires.
  vi.useRealTimers();
  // A file in the node environment has no jsdom to outlive, so it does not load React for this.
  if (typeof document !== "undefined") {
    const { createElement, useEffect } = await import("react");
    const { createRoot } = await import("react-dom/client");
    await new Promise<void>((resolve) => {
      function Sentinel() {
        useEffect(() => resolve(), []);
        return null;
      }
      createRoot(document.createElement("div")).render(createElement(Sentinel));
    });
  }
  // After the sentinel, because what it let run can start a timer.
  for (const timer of running) clearTimeout(timer);
  running.clear();
}

afterAll(settleReact);
