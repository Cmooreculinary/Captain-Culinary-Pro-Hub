import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";

import { Cap } from "../components/Cap";
import { Icon, Sheet } from "../components/ui";
import { coachAvailable, useCoach } from "../coach";
import { parseVoiceCommand, remainingSeconds, stepContext, stepMessage } from "../cook";
import { findDishes } from "../content/dishes";
import { media } from "../media";
import { recipes, recipeSteps, steakSteps } from "../program";

function formatClock(total: number) {
  const minutes = Math.floor(total / 60);
  const seconds = total % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

/** A short beep. Sound is a bonus, so every failure is ignored. */
function beep(context: AudioContext | null) {
  if (!context) return;
  try {
    void context.resume().catch(() => undefined);
    const tone = context.createOscillator();
    const volume = context.createGain();
    tone.frequency.value = 880;
    volume.gain.value = 0.4;
    tone.connect(volume);
    volume.connect(context.destination);
    tone.start();
    tone.stop(context.currentTime + 0.6);
  } catch {
    // The "Time is up" text still shows.
  }
}

export function CookScreen() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const recipeId = params.get("recipe") ?? "";
  const dish = findDishes([recipeId])[0];
  // Older recipes without a written walkthrough open with the station setup only.
  const recipe = dish ? undefined : recipes.find((item) => item.id === recipeId);
  const title = dish?.title ?? recipe?.title;
  const image = dish ? dish.image : (recipe?.image ?? media.steak);
  const coach = useCoach();
  const steps = useMemo(() => dish?.steps ?? (recipe ? recipeSteps(recipe.title) : steakSteps), [dish, recipe]);
  const [stepIndex, setStepIndex] = useState(0);
  const [running, setRunning] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [timeUp, setTimeUp] = useState(false);
  // Coach lines before this position belong to an earlier step.
  const [stepMark, setStepMark] = useState(0);
  const endsAtRef = useRef(0);
  const mainRef = useRef<HTMLElement>(null);
  const replyRef = useRef<HTMLParagraphElement>(null);
  const audioRef = useRef<AudioContext | null>(null);
  const speechRef = useRef<(transcript: string) => void>(() => undefined);
  const [sheet, setSheet] = useState<"more" | "ingredients" | "steps" | null>(null);

  useEffect(() => {
    coach.connect();
    // The socket is created once for this screen.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // The timer counts to a deadline, so a locked phone or sleeping tab does not stretch it.
  useEffect(() => {
    if (!running) return;
    let finished = false;
    const tick = () => {
      if (finished) return;
      const left = remainingSeconds(endsAtRef.current, Date.now());
      setSeconds(left);
      if (left > 0) return;
      finished = true;
      setRunning(false);
      setTimeUp(true);
      beep(audioRef.current);
      try {
        navigator.vibrate?.([300, 150, 300]);
      } catch {
        // Vibration is a bonus.
      }
    };
    const timer = window.setInterval(tick, 250);
    document.addEventListener("visibilitychange", tick);
    tick();
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [running]);

  useEffect(
    () => () => {
      void audioRef.current?.close().catch(() => undefined);
    },
    [],
  );

  const step = steps[stepIndex] ?? steps[0];
  coach.contextRef.current = stepContext(stepIndex + 1, steps.length, title ?? "the steak", step);
  const latestCoachLine = coach.entries.slice(stepMark).reverse().find((entry) => entry.role === "captain" || entry.role === "system");
  const liveText = coach.streamingText || latestCoachLine?.text;

  // A new step starts at the top. Cap's reply then scrolls into view, since it may be a fire answer.
  useEffect(() => {
    if (mainRef.current) mainRef.current.scrollTop = 0;
  }, [stepIndex]);
  useEffect(() => {
    replyRef.current?.scrollIntoView({ block: "nearest" });
  }, [liveText]);

  const ingredients = useMemo(
    () =>
      dish
        ? dish.ingredients
        : recipe
        ? [
            `${recipe.title}`,
            recipe.time,
            recipe.level,
            coachAvailable ? "Tell Cap what you have on the board before you start." : "No written ingredient list yet.",
          ]
        : ["1 steak, patted dry", "Neutral oil, a thin coat", "Salt", "A stable pan", "Instant-read thermometer"],
    [dish, recipe],
  );

  const showStep = (index: number) => {
    setStepIndex(index);
    setSeconds(steps[index]?.seconds ?? 0);
    setRunning(false);
    setTimeUp(false);
    setStepMark(coach.entries.length);
    const next = steps[index];
    if (next) coach.moveTo(stepMessage(index + 1, steps.length, title ?? "the steak", next));
  };

  const goToStep = (nextIndex: number) => {
    if (nextIndex >= 0 && nextIndex < steps.length) showStep(nextIndex);
  };

  const toggleTimer = () => {
    if (running) {
      const left = remainingSeconds(endsAtRef.current, Date.now());
      // At zero, leave it running so the next tick rings.
      if (left > 0) {
        setSeconds(left);
        setRunning(false);
      }
      return;
    }
    // Created inside the tap, or an iPhone will not let it sound later.
    try {
      audioRef.current ??= new AudioContext();
      void audioRef.current.resume().catch(() => undefined);
    } catch {
      // No sound on this browser.
    }
    const left = seconds > 0 ? seconds : (step.seconds ?? 0);
    endsAtRef.current = Date.now() + left * 1000;
    setSeconds(left);
    setTimeUp(false);
    setRunning(true);
  };

  // Speech results arrive later, so they must act on the step showing then.
  speechRef.current = (transcript) => {
    const command = parseVoiceCommand(transcript);
    if (command) goToStep(command === "next" ? stepIndex + 1 : stepIndex - 1);
    else if (transcript) coach.sendText(transcript);
  };

  const listen = () => {
    const recognitionCtor = (window as Window & { webkitSpeechRecognition?: new () => {
      lang: string;
      onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
      onerror: (() => void) | null;
      start: () => void;
    } }).webkitSpeechRecognition;
    if (!recognitionCtor) {
      document.getElementById("coach-input")?.focus();
      return;
    }
    const recognition = new recognitionCtor();
    recognition.lang = "en-US";
    recognition.onresult = (event) => {
      speechRef.current(event.results[0]?.[0]?.transcript ?? "");
    };
    recognition.onerror = () => {
      document.getElementById("coach-input")?.focus();
    };
    recognition.start();
  };

  return (
    <div className="relative flex h-dvh flex-col overflow-hidden">
      <header className="flex items-center justify-between px-4 pt-4 pb-2">
        <button type="button" className="flex size-10 items-center justify-center rounded-full bg-white/5" aria-label="Close session" onClick={() => navigate(-1)}>
          <Icon name="close" />
        </button>
        <div className="flex flex-col items-center gap-1.5">
          <h2 className="text-xs font-bold tracking-[0.2em] text-text-secondary uppercase">
            Step {stepIndex + 1} of {steps.length}
          </h2>
          <div className="flex items-center gap-1.5">
            {steps.slice(0, 5).map((_, index) => (
              <span
                key={index}
                className={`rounded-full ${index === Math.min(stepIndex, 4) ? "size-2 bg-primary" : "size-1.5 bg-white/20"}`}
              />
            ))}
          </div>
        </div>
        <button type="button" className="flex size-10 items-center justify-center rounded-full bg-white/5" aria-label="Session tools" onClick={() => setSheet("more")}>
          <Icon name="more_vert" />
        </button>
      </header>

      <main ref={mainRef} className="cook-main flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto px-5 pt-2 pb-4">
        <div className={`cook-hero relative aspect-[4/3] w-full shrink-0 overflow-hidden rounded-[2rem] bg-[#262018] ring-1 ring-white/5 ${step.seconds ? "min-h-48" : ""}`}>
          {coach.cameraActive ? (
            <video ref={coach.videoRef} className="h-full w-full object-cover" autoPlay muted playsInline />
          ) : image ? (
            <img src={image} alt="" className="h-full w-full object-cover" />
          ) : (
            <span className="cook-hero-icon flex h-full items-start justify-center pt-4 text-primary/60">
              <Icon name="restaurant" className="text-5xl" />
            </span>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/20" />
          {step.seconds && (
            <>
              <button
                type="button"
                className="absolute inset-0 flex items-center justify-center"
                aria-label={running ? "Pause timer" : "Start timer"}
                onClick={toggleTimer}
              >
                <span className="flex size-16 items-center justify-center rounded-full border border-white/20 bg-white/10 backdrop-blur-md">
                  <Icon name={running ? "pause" : "play_arrow"} filled className="text-4xl" />
                </span>
              </button>
              <div className="absolute top-4 right-4 flex items-center gap-2 rounded-2xl border border-white/10 bg-black/60 px-4 py-2 backdrop-blur-xl">
                <Icon name="timer" className="text-primary" />
                <span className="font-mono text-xl font-bold tracking-widest">{timeUp ? "Time is up" : formatClock(seconds)}</span>
              </div>
            </>
          )}
          <div className="absolute right-4 bottom-4 left-4 flex gap-3">
            <button type="button" className="flex h-10 flex-1 items-center justify-center gap-2 rounded-xl border border-white/10 bg-black/40 text-xs font-bold tracking-wide uppercase" onClick={() => setSheet("ingredients")}>
              <Icon name="inventory_2" className="text-sm" /> Ingredients
            </button>
            <button type="button" className="flex h-10 flex-1 items-center justify-center gap-2 rounded-xl border border-white/10 bg-black/40 text-xs font-bold tracking-wide uppercase" onClick={() => setSheet("steps")}>
              <Icon name="format_list_bulleted" className="text-sm" /> Full Steps
            </button>
          </div>
        </div>

        <div>
          <h1 className="mb-1 text-lg font-bold text-primary">{title ?? step.title}</h1>
          {!dish?.chefTested && (dish || !recipe) && <p className="mb-1 text-sm text-amber-200">Not chef-tested yet</p>}
          <h3 className="text-3xl leading-[1.1] font-bold tracking-tight">{step.action}</h3>
          <p className="mt-2 text-lg leading-relaxed text-[#cbb290]">{step.detail}</p>
          {step.seconds && <p className="mt-2 text-xs text-text-secondary">Keep this screen open. A locked phone may not ring.</p>}
        </div>

        <div className="relative shrink-0 overflow-hidden rounded-2xl border border-primary/20 bg-gradient-to-br from-[#2e2518] to-[#1f1912] p-4">
          <div className="flex items-start gap-4">
            <Cap
              view="face"
              gesturing={Boolean(coach.streamingText) || coach.speaking}
              className="size-16 shrink-0 rounded-full border-2 border-primary"
            />
            <div>
              <div className="mb-1 flex items-center gap-2">
                <p className="text-xs font-bold tracking-widest text-primary uppercase">Captain AI</p>
                <span className="rounded-full bg-white/5 px-2 py-0.5 text-[10px] text-text-secondary">
                  {!coachAvailable ? "Written steps" : coach.connection === "ready" ? "Line ready" : coach.connection}
                </span>
              </div>
              {/* The written line stays: it can carry a caution. */}
              <p className="text-sm leading-snug text-gray-200">{step.insight}</p>
              {liveText && <p ref={replyRef} className="mt-2 scroll-mb-4 text-sm leading-snug text-gray-200">{liveText}</p>}
              {coach.connection !== "ready" && <p className="mt-2 text-xs text-text-secondary">{coach.runtimeNote}</p>}
            </div>
          </div>
        </div>
        <div className="sr-only" role="status" aria-live="assertive">
          {timeUp ? "Time is up" : ""}
        </div>
        <p className="text-xs leading-relaxed text-white/45">
          One action at a time. A camera frame is only transported. It is not a doneness, allergen, or safety check.
        </p>
        <div ref={coach.transcriptRef} className="sr-only" aria-live="polite">
          {liveText}
        </div>
      </main>

      <div className="cook-panel z-30 shrink-0 border-t border-white/10 bg-background-dark px-6 pt-3 pb-6">
        <form className="cook-row mb-4 flex items-center gap-2" onSubmit={coach.submit}>
          <input
            id="coach-input"
            value={coach.input}
            onChange={(event) => coach.setInput(event.target.value)}
            placeholder={coachAvailable ? "Tell Cap what you see" : "Live coaching is off for now"}
            disabled={!coachAvailable}
            maxLength={4000}
            aria-label="Coaching instruction"
            className="h-12 flex-1 rounded-full border border-white/10 bg-black/30 px-4 outline-none"
          />
          <button type="submit" className="rounded-full bg-primary px-4 py-3 text-sm font-bold text-black" disabled={coach.connection !== "ready" || !coach.input.trim()}>
            Send
          </button>
        </form>
        <div className="cook-row mb-4 flex justify-center">
          <button type="button" className="flex items-center gap-3 rounded-full border border-primary/30 bg-[#262018]/80 px-6 py-3" onClick={listen}>
            <Icon name="mic" filled className="text-primary" />
            <span className="flex items-end gap-1" aria-hidden="true">
              {[0, 1, 2, 3, 4].map((bar) => (
                <span key={bar} className="wave-bar" style={{ animationDelay: `${bar * 0.12}s` }} />
              ))}
            </span>
            <span className="text-sm font-semibold">Say &quot;Next Step&quot;</span>
          </button>
        </div>
        <div className="grid grid-cols-3 items-center gap-3">
          <button type="button" className="flex flex-col items-center gap-1 text-xs font-bold text-text-secondary disabled:opacity-40" onClick={() => goToStep(stepIndex - 1)} disabled={stepIndex === 0}>
            <Icon name="replay_10" /> Rewind
          </button>
          <button type="button" className="mx-auto flex size-16 items-center justify-center rounded-full bg-white text-black" aria-label="Stop response" onClick={coach.interrupt} disabled={coach.connection !== "ready"}>
            <Icon name="pause" filled className="text-3xl" />
          </button>
          <button type="button" className="flex items-center justify-center gap-1 rounded-full bg-primary py-3 text-sm font-bold text-black disabled:opacity-40" onClick={() => goToStep(stepIndex + 1)} disabled={stepIndex >= steps.length - 1}>
            {stepIndex >= steps.length - 1 ? "Last step" : <>Next Step <Icon name="arrow_forward" /></>}
          </button>
        </div>
        <Link to="/lesson" className="mt-3 block text-center text-xs font-semibold text-text-secondary">
          Open the knife-skills lesson
        </Link>
      </div>

      {sheet === "ingredients" && (
        <Sheet title="Ingredients" onClose={() => setSheet(null)}>
          <ul className="flex flex-col gap-2">
            {ingredients.map((item) => (
              <li key={item} className="rounded-xl bg-white/5 px-3 py-2">{item}</li>
            ))}
          </ul>
          {dish && (
            <p className="mt-4 text-sm text-text-secondary">
              {dish.allergens.length > 0
                ? `Common allergens here: ${dish.allergens.join(", ")}.`
                : "No common allergen is named in this list, but stock, spice blends and sauces can contain them."}{" "}
              This list may not be complete. Check every label.
            </p>
          )}
        </Sheet>
      )}
      {sheet === "steps" && (
        <Sheet title="Full steps" onClose={() => setSheet(null)}>
          <ol className="flex flex-col gap-3">
            {steps.map((item, index) => (
              <li key={index}>
                <button type="button" className="w-full text-left" onClick={() => { showStep(index); setSheet(null); }}>
                  <span className="text-xs font-bold text-primary">Step {index + 1}</span>
                  <p className="font-semibold">{item.action}</p>
                </button>
              </li>
            ))}
          </ol>
        </Sheet>
      )}
      {sheet === "more" && (
        <Sheet title="Session tools" onClose={() => setSheet(null)}>
          <p className="mb-3 text-sm text-text-secondary">{coach.runtimeNote}</p>
          <p className="mb-4 text-xs text-white/40">Session {coach.sessionId.slice(0, 8).toUpperCase()}</p>
          <div className="flex flex-col gap-2">
            {coachAvailable && (
              <>
                <button type="button" className="rounded-2xl bg-white/5 px-4 py-3 text-left font-semibold" onClick={() => { coach.contextRef.current = ""; coach.sendText("Start the egg test"); }}>
                  Start the egg test
                </button>
                <button type="button" className="rounded-2xl bg-white/5 px-4 py-3 text-left font-semibold" onClick={() => void coach.enableCamera()}>
                  {coach.cameraActive ? "Camera is on" : "Enable station camera"}
                </button>
                <button type="button" className="rounded-2xl bg-white/5 px-4 py-3 text-left font-semibold" onClick={coach.sendCameraFrame} disabled={!coach.cameraActive}>
                  Send one frame
                </button>
                <label className="flex items-center justify-between rounded-2xl bg-white/5 px-4 py-3 font-semibold">
                  Browser voice playback
                  <input type="checkbox" checked={coach.speakReplies} onChange={(event) => coach.setSpeakReplies(event.target.checked)} />
                </label>
              </>
            )}
          </div>
        </Sheet>
      )}
    </div>
  );
}
