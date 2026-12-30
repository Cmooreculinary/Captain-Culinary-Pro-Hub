import type { TranscriptEntry } from "./coach";

/** The coach or system line for the step on screen. Lines from before this step began are not shown again, so each step's written line comes back. */
export function liveLine(entries: TranscriptEntry[], sinceEntry: number, streamingText: string): string {
  if (streamingText) return streamingText;
  for (let index = entries.length - 1; index >= sinceEntry; index -= 1) {
    const entry = entries[index];
    if (entry.role === "captain" || entry.role === "system") return entry.text;
  }
  return "";
}
