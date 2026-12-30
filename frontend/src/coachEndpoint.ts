/** Production builds must set VITE_COACH_WS_URL; only dev falls back to localhost. */
export function coachEndpoint(url: string | undefined, dev: boolean): string {
  return url?.trim() || (dev ? "ws://localhost:8000/ws/coach" : "");
}
