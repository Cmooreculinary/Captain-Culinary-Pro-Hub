import { Link } from "react-router-dom";

import { Icon, journeyTabs, TabBar } from "../components/ui";
import { classes, units } from "../content/classes";
import { useSession } from "../session";

export function JourneyScreen() {
  const { session } = useSession();
  const reviewed = (id: string) => session.classesPassed.includes(id);
  const count = classes.filter((item) => reviewed(item.id)).length;
  const next = classes.find((item) => !reviewed(item.id));

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="flex items-center gap-3 px-4 pt-5">
        <Link to="/" aria-label="Home" className="flex size-11 items-center justify-center"><Icon name="arrow_back" /></Link>
        <h1 className="text-lg font-bold">My Journey</h1>
      </header>

      <section className="flex-1 px-4 pt-5 pb-6">
        <h2 className="text-3xl font-extrabold">{count > 0 ? `${count} of ${classes.length} classes reviewed` : "Your journey starts here, Chef."}</h2>
        <p className="mt-2 mb-5 text-sm text-text-secondary">
          Pass a class quiz to mark it reviewed. Progress is saved in this browser.
        </p>
        {next ? (
          <Link to={`/class/${next.id}`} className="flex items-center justify-between gap-3 rounded-3xl bg-primary p-5 text-black">
            <span>
              <span className="block text-xs font-bold uppercase">Up next</span>
              <span className="block text-xl font-extrabold">{next.title}</span>
            </span>
            <Icon name="arrow_forward" />
          </Link>
        ) : (
          <p className="rounded-3xl bg-surface-dark p-5 font-bold">Every class reviewed. Nice work, Chef.</p>
        )}
        <ul className="mt-6 flex flex-col gap-3">
          {units.map((unit) => {
            const items = classes.filter((item) => item.unit === unit.id);
            return (
              <li key={unit.id} className="flex items-center justify-between gap-3 rounded-2xl bg-surface-dark p-4">
                <span className="font-bold">{unit.title}</span>
                <span className="shrink-0 text-sm text-text-secondary">{items.filter((item) => reviewed(item.id)).length} of {items.length}</span>
              </li>
            );
          })}
        </ul>
        {session.lessonReviewed && <p className="mt-4 text-sm text-text-secondary">Extra practice reviewed: Mastering the Julienne Cut.</p>}
      </section>
      <TabBar tabs={journeyTabs} />
    </div>
  );
}
