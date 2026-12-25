import { FormEvent, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import { Icon } from "../components/ui";
import { media } from "../media";
import { useSession } from "../session";

// No account service is connected yet, so this screen must not ask for an email or password.
export function LoginScreen() {
  const navigate = useNavigate();
  const { session, signIn } = useSession();
  const [name, setName] = useState(session.name);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    signIn(name);
    navigate("/discover");
  };

  return (
    <div className="relative flex min-h-dvh flex-col">
      <div
        className="absolute inset-0 bg-cover bg-center opacity-40"
        style={{ backgroundImage: `url('${media.loginTable}')` }}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-background-dark via-background-dark/85 to-background-dark" />
      <div className="relative flex flex-1 flex-col px-6 pt-16 pb-8">
        <Link to="/" className="mb-8 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-text-secondary" aria-label="Back to welcome">
          <Icon name="arrow_back" /> Welcome
        </Link>
        <div className="mb-8 flex flex-col items-center text-center">
          <div className="mb-4 flex size-16 items-center justify-center rounded-full bg-primary/15 text-primary">
            <Icon name="skillet" className="text-4xl" />
          </div>
          <h1 className="text-3xl font-extrabold">What should Cap call you?</h1>
          <p className="mt-2 text-text-secondary">Accounts are not open yet. Your name stays in this browser.</p>
        </div>

        <form className="flex flex-col gap-4" onSubmit={submit}>
          <label className="text-sm font-semibold">
            Name
            <input
              className="mt-2 w-full rounded-2xl border border-white/10 bg-[#2d2418] px-4 py-3 outline-none focus:border-primary"
              value={name}
              onChange={(event) => setName(event.target.value)}
              autoComplete="given-name"
              maxLength={40}
            />
          </label>
          <button type="submit" className="mt-2 flex items-center justify-center gap-2 rounded-full bg-primary py-4 text-base font-bold text-black">
            Let&apos;s Cook <Icon name="arrow_forward" />
          </button>
        </form>
      </div>
    </div>
  );
}
