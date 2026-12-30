/** Pure cooking-screen logic, kept apart from React so it can be tested. */

/** Whole seconds left until the deadline. Stays right after the phone sleeps. */
export function remainingSeconds(endsAt: number, now: number): number {
  return Math.max(0, Math.ceil((endsAt - now) / 1000));
}

export type VoiceCommand = "next" | "back";

const commands: Record<string, VoiceCommand> = {
  next: "next",
  "next step": "next",
  repeat: "back",
  "go back": "back",
  "last step": "back",
  rewind: "back",
};

/** A command only when it is the whole phrase. A question stays a question for Cap. */
export function parseVoiceCommand(transcript: string): VoiceCommand | null {
  const phrase = transcript
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .replace(/ please$/, "");
  return Object.hasOwn(commands, phrase) ? commands[phrase] : null;
}

/** Tells the coach where the chef is, since the coach does not see the screen. */
export function stepMessage(n: number, total: number, title: string, step: { action: string; detail: string }): string {
  return `I am on step ${n} of ${total} of "${title}". My screen says: ${step.action} ${step.detail} Coach me on this one step only.`;
}

const MAX_MESSAGE = 4000; // The server refuses longer messages.

/** A question with the chef's place in the recipe under it. Left out when it would not fit. */
export function withContext(question: string, context: string): string {
  const full = `${question}\n\n(${context})`;
  return context && full.length <= MAX_MESSAGE ? full : question;
}

/** The chef's place in the recipe, as background to a question. */
export function stepContext(n: number, total: number, title: string, step: { action: string }): string {
  return `I am on step ${n} of ${total} of "${title}". My screen says: ${step.action}`;
}
