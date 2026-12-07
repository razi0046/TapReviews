export interface CloseableWindowLike {
  close: () => void;
  closed?: boolean;
  location?: {
    pathname: string;
    search: string;
    hash: string;
    href: string;
  };
  history?: {
    replaceState: (data: unknown, unused: string, url?: string | URL | null) => void;
    pushState: (data: unknown, unused: string, url?: string | URL | null) => void;
    state?: unknown;
  };
}

/**
 * Replaces the current history entry and appends a guard entry on the same URL
 * so browser Back navigation stays on the exit screen instead of returning
 * to a prior page such as the TapReviews homepage.
 */
export function lockExitHistoryState(win?: CloseableWindowLike | null): void {
  if (!win?.history) return;
  const currentUrl = win.location
    ? `${win.location.pathname}${win.location.search}${win.location.hash}`
    : undefined;
  const exitState = { tapReviewsExited: true };

  try {
    win.history.replaceState(exitState, '', currentUrl);
    win.history.pushState(exitState, '', currentUrl);
  } catch {
    // Ignore history API restrictions in sandboxed environments
  }
}

/**
 * Attempts to close the current browser tab/window via window.close().
 * If the browser blocks closing (common for tabs opened directly via QR/NFC),
 * locks history state and triggers the fallback clean exit screen callback.
 *
 * Returns true if the window reported closed, false if fallback was triggered.
 */
export function attemptCloseReviewTab(
  win: CloseableWindowLike | null | undefined,
  onFallback: () => void
): boolean {
  if (!win) {
    onFallback();
    return false;
  }

  try {
    win.close();
  } catch {
    // Browser blocked script-initiated close
  }

  if (win.closed === true) {
    return true;
  }

  lockExitHistoryState(win);
  onFallback();
  return false;
}
