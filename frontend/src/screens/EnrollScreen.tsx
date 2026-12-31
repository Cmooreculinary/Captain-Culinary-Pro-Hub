import { Link, useNavigate } from "react-router-dom";

import { coachAvailable } from "../coach";
import { Icon } from "../components/ui";
import { media } from "../media";
import { checkoutUrl, PRICE } from "../program";

const perks = [
  ["restaurant", "All 16 weeks of the program"],
  ["model_training", coachAvailable ? "Live coaching, one action at a time" : "Written steps, one action at a time"],
];

export function EnrollScreen() {
  const navigate = useNavigate();

  return (
    <div className="flex min-h-dvh flex-col pb-28">
      <header className="flex items-center gap-3 px-4 pt-4">
        <button type="button" aria-label="Back" onClick={() => navigate(-1)}>
          <Icon name="arrow_back" />
        </button>
        <div>
          <h1 className="text-lg font-bold">Enrollment Summary</h1>
          <p className="text-sm text-text-secondary">16-week cooking program</p>
        </div>
      </header>
      <img src={media.enrollHero} alt="" className="mx-4 mt-4 h-40 w-[calc(100%-2rem)] rounded-3xl object-cover" />
      <div className="px-5 pt-5">
        <h2 className="text-3xl font-extrabold">16-Week Mastery Program</h2>
        <div className="mt-4 rounded-3xl border border-surface-border bg-[#342918] p-5">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-bold tracking-widest text-primary uppercase">{checkoutUrl ? "One-time payment" : "Planned price"}</p>
              <h3 className="text-lg font-bold">Full Program</h3>
            </div>
            <p className="text-3xl font-extrabold">{PRICE}</p>
          </div>
          <p className="mt-1 text-sm text-text-secondary">You pay on a secure checkout page; this app never sees your card number.</p>
          <ul className="mt-4 flex flex-col gap-3">
            {perks.map(([icon, label]) => (
              <li key={label} className="flex items-center gap-3 text-sm">
                <Icon name={icon} className="text-primary" /> {label}
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-4 flex gap-4 text-xs text-text-secondary">
          <span className="inline-flex items-center gap-1"><Icon name="lock" className="text-sm" /> Secure checkout</span>
        </div>
        <p className="mt-4 text-xs leading-relaxed text-text-secondary">
          By proceeding, you agree to our <Link className="underline" to="/terms">Terms of Service</Link> and{" "}
          <Link className="underline" to="/privacy">Privacy Policy</Link>.
        </p>
      </div>
      <div className="fixed bottom-0 left-1/2 w-full max-w-md -translate-x-1/2 bg-gradient-to-t from-background-dark px-5 py-4">
        {checkoutUrl ? (
          <Link to="/pay" className="flex items-center justify-center gap-2 rounded-full bg-primary py-4 font-bold text-black">
            Proceed to Payment <Icon name="arrow_forward" />
          </Link>
        ) : (
          <>
            <p className="mb-3 text-center text-sm">Enrollment is not open yet. The lessons are not finished.</p>
            <Link to="/lesson" className="flex items-center justify-center gap-2 rounded-full bg-primary py-4 font-bold text-black">
              Try the first lesson free <Icon name="arrow_forward" />
            </Link>
          </>
        )}
      </div>
    </div>
  );
}
