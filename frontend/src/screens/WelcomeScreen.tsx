import { useState } from "react";
import { Link } from "react-router-dom";

import { coachAvailable } from "../coach";
import { Cap } from "../components/Cap";
import { Icon, Sheet } from "../components/ui";

const links = [
  { to: "/cook", label: coachAvailable ? "Live cooking" : "Cooking" },
  { to: "/discover", label: "Recipe discovery" },
  { to: "/path", label: "Learning path" },
  { to: "/program", label: "16-week program" },
  { to: "/catalog", label: "Course catalog" },
  { to: "/journey", label: "My journey" },
];

export function WelcomeScreen() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="relative flex min-h-dvh flex-col">
      <header className="absolute top-0 z-10 flex w-full items-center justify-between p-6">
        <div className="flex items-center gap-2">
          <Icon name="soup_kitchen" className="text-primary text-[28px]" />
          <span className="text-sm font-bold tracking-wider uppercase">Captain Culinary</span>
        </div>
        <button type="button" className="text-white/80" aria-label="Open menu" onClick={() => setMenuOpen(true)}>
          <Icon name="menu" />
        </button>
      </header>

      <main className="flex flex-1 flex-col items-center px-6 pt-24 pb-8">
        <div className="relative mb-6 aspect-[3/4] w-full max-w-sm overflow-hidden rounded-2xl border border-white/5 bg-slate-900 shadow-2xl">
          <Cap view="hero" gesturing label="Captain Culinary, your robot chef coach" className="h-full w-full" />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-transparent" />
          <div className={`absolute top-4 right-4 flex items-center gap-2 rounded-full px-3 py-1.5 shadow-lg ${coachAvailable ? "animate-pulse bg-red-500/90" : "bg-slate-900/90"}`}>
            <span className="size-2 rounded-full bg-white" />
            <span className="text-[10px] font-bold tracking-wider text-white uppercase">{coachAvailable ? "Live Feedback" : "Written steps"}</span>
          </div>
          <div className="absolute right-4 bottom-6 left-4 flex flex-col gap-3">
            {coachAvailable && (
              <div className="max-w-[80%] self-end rounded-2xl rounded-tr-sm border border-white/10 bg-slate-900/60 p-3 backdrop-blur-md">
                <p className="text-xs text-white/90">How do I know the slices are thin enough?</p>
              </div>
            )}
            <div className="flex items-start gap-3">
              <Cap view="face" gesturing={false} className="size-10 shrink-0 rounded-full border-2 border-primary" />
              <div className="flex-1 rounded-2xl rounded-tl-sm border border-primary/20 bg-slate-800/95 p-3.5">
                <div className="mb-1 flex items-center gap-2">
                  <span className="text-[10px] font-bold tracking-wide text-primary uppercase">Captain Culinary</span>
                  <Icon name={coachAvailable ? "graphic_eq" : "checklist"} className="text-[14px] text-primary" />
                </div>
                <p className="text-xs leading-snug font-medium text-slate-200">
                  {coachAvailable
                    ? "Tell me what you see, Chef. Matchstick-thin is the mark. One check, then we adjust."
                    : "Matchstick-thin is the mark, Chef. Start with a clear station."}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="flex w-full max-w-sm flex-col gap-3 text-center">
          <h1 className="text-4xl leading-[1.1] font-extrabold tracking-tight">
            <span className="block">{coachAvailable ? "Live Chef in" : "A Chef in"}</span>
            <span className="block text-primary">Your Kitchen.</span>
          </h1>
          <p className="mx-auto mt-2 max-w-[95%] text-sm leading-relaxed font-medium text-white/60">
            {coachAvailable
              ? "Cap is your AI kitchen coach. He coaches one action at a time, from what you tell him."
              : "Follow Cap's written steps, one action at a time. Live coaching is not switched on yet."}
          </p>
          <div className="mt-2 flex flex-wrap justify-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-white/5 px-3 py-1 text-[11px] font-bold">
              <Icon name="checklist" className="text-[16px] text-primary" /> One step at a time
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-white/5 px-3 py-1 text-[11px] font-bold">
              <Icon name={coachAvailable ? "record_voice_over" : "menu_book"} className="text-[16px] text-primary" /> {coachAvailable ? "Conversational" : "Written steps"}
            </span>
          </div>
        </div>

        <div className="mt-auto flex w-full max-w-sm flex-col gap-4 pt-6">
          <Link
            to="/cook"
            className="flex w-full items-center justify-center rounded-full border-2 border-primary py-4 text-base font-bold tracking-wide text-primary"
          >
            {coachAvailable ? "Start Cooking Live" : "Start Cooking"}
          </Link>
          <Link to="/login" className="py-2 text-center text-sm font-bold">
            Tell Cap your name
          </Link>
        </div>
      </main>

      <footer className="pb-6 text-center">
        <p className="text-[10px] text-white/30">
          By continuing, you agree to our <Link className="underline" to="/terms">Terms</Link> &{" "}
          <Link className="underline" to="/privacy">Privacy Policy</Link>.
        </p>
      </footer>

      {menuOpen && (
        <Sheet title="Captain Culinary" onClose={() => setMenuOpen(false)}>
          <div className="flex flex-col gap-2">
            {links.map((link) => (
              <Link key={link.to} to={link.to} className="rounded-2xl bg-white/5 px-4 py-3 font-semibold" onClick={() => setMenuOpen(false)}>
                {link.label}
              </Link>
            ))}
          </div>
        </Sheet>
      )}
    </div>
  );
}
