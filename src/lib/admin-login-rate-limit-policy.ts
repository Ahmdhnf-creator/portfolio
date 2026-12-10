export const FAILED_LOGIN_NOTIFICATION_THRESHOLD = 3;
export const FAILED_LOGIN_LOCK_THRESHOLD = 5;
export const ACCOUNT_LOCK_DURATION_MS = 15 * 60 * 1000;
export const IP_RATE_LIMIT = 5;
export const IP_RATE_WINDOW_MS = 15 * 60 * 1000;

export type ConsecutiveFailureState = {
  consecutiveFailures: number;
  lockedUntil?: Date | null;
};

export type FailedLoginTransition = ConsecutiveFailureState & {
  consecutiveFailures: number;
  sendLoginFailed: boolean;
  sendAccountLock: boolean;
};

export type IpRateWindowState = {
  windowStartedAt: Date;
  attempts: number;
};

export function advanceFailedLoginAttempt(
  state: ConsecutiveFailureState,
  now: Date = new Date(),
): FailedLoginTransition & { lockedUntil?: Date } {
  if (isLoginLocked(state.lockedUntil, now)) {
    return {
      consecutiveFailures: Math.max(0, Math.floor(state.consecutiveFailures)),
      sendLoginFailed: false,
      sendAccountLock: false,
      lockedUntil: state.lockedUntil ?? undefined,
    };
  }

  const lockedUntilMs = state.lockedUntil?.getTime() ?? null;
  const lockExpired = lockedUntilMs !== null && lockedUntilMs <= now.getTime();
  const previousFailures = lockExpired
    ? 0
    : Math.max(0, Math.floor(state.consecutiveFailures));
  const consecutiveFailures = previousFailures + 1;
  const sendAccountLock = consecutiveFailures === FAILED_LOGIN_LOCK_THRESHOLD;

  return {
    consecutiveFailures,
    sendLoginFailed:
      consecutiveFailures === FAILED_LOGIN_NOTIFICATION_THRESHOLD,
    sendAccountLock,
    ...(sendAccountLock
      ? { lockedUntil: new Date(now.getTime() + ACCOUNT_LOCK_DURATION_MS) }
      : {}),
  };
}

export function onLoginSucceeded(): { consecutiveFailures: number } {
  return { consecutiveFailures: 0 };
}

export function isLoginLocked(
  lockedUntil: Date | null | undefined,
  now: Date = new Date(),
): boolean {
  return Boolean(lockedUntil && lockedUntil.getTime() > now.getTime());
}

export function advanceIpRateWindow(
  state: IpRateWindowState,
  now: Date = new Date(),
): IpRateWindowState {
  const windowExpired =
    now.getTime() - state.windowStartedAt.getTime() >= IP_RATE_WINDOW_MS;
  if (windowExpired) return { windowStartedAt: now, attempts: 1 };
  return {
    windowStartedAt: state.windowStartedAt,
    attempts: Math.max(0, Math.floor(state.attempts)) + 1,
  };
}

export function isIpAttemptAllowed(attemptsAfterRecording: number): boolean {
  return attemptsAfterRecording <= IP_RATE_LIMIT;
}

export function normalizeLoginEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function normalizeIpKey(ip: string | null | undefined): string {
  const trimmed = ip?.trim().toLowerCase() ?? "";
  return trimmed === "" ? "unknown" : trimmed;
}
