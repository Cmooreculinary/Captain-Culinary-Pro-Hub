import { useNavigate } from "react-router-dom";

import { Icon } from "./ui";

export function PageHeader({ title }: { title: string }) {
  const navigate = useNavigate();
  return (
    <header className="flex items-center gap-2 px-4 pt-4">
      <button type="button" aria-label="Back" className="flex size-11 items-center justify-center" onClick={() => navigate(-1)}>
        <Icon name="arrow_back" />
      </button>
      <h1 className="text-2xl font-extrabold">{title}</h1>
    </header>
  );
}

export function NotFound({ what, to }: { what: string; to: string }) {
  const navigate = useNavigate();
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-4 px-6 text-center">
      <h1 className="text-2xl font-extrabold">That {what} is not here, Chef.</h1>
      <button type="button" className="rounded-full bg-primary px-6 py-3 font-bold text-black" onClick={() => navigate(to, { replace: true })}>
        See what is ready
      </button>
    </div>
  );
}
