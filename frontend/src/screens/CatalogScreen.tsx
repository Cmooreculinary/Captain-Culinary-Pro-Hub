import { Link } from "react-router-dom";

import { LessonCard } from "../components/LessonCard";
import { PageHeader } from "../components/PageHeader";
import { Icon, journeyTabs, TabBar } from "../components/ui";
import { classes, levelLabel, units } from "../content/classes";
import { curriculum } from "../program";
import { useSession } from "../session";

export function CatalogScreen() {
  const { session } = useSession();

  return (
    <div className="flex min-h-dvh flex-col">
      <PageHeader title="Classes" />
      <p className="px-5 pt-2 text-sm text-text-secondary">{classes.length} classes are ready. Start at the top, or jump in where you like.</p>

      <div className="flex-1 space-y-8 px-4 py-5">
        {units.map((unit) => (
          <section key={unit.id}>
            <h2 className="mb-3 px-1 font-bold"><span className="text-primary">Part {unit.id}</span> · {unit.title}</h2>
            <ul className="flex flex-col gap-3">
              {classes.filter((item) => item.unit === unit.id).map((item) => {
                const reviewed = session.classesPassed.includes(item.id);
                return (
                  <li key={item.id}>
                    <Link to={`/class/${item.id}`} className="flex items-center gap-3 rounded-2xl border border-white/5 bg-surface-dark p-4">
                      <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary/15 text-primary">
                        <Icon name={reviewed ? "check" : item.icon} />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block font-bold">{item.title}</span>
                        <span className="block text-xs text-text-secondary">
                          {item.minutes} min · {levelLabel(item.levels)}{reviewed && " · Reviewed"}
                        </span>
                      </span>
                      <Icon name="chevron_right" className="text-text-secondary" />
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}

        <section>
          <h2 className="mb-3 px-1 font-bold">Extra practice</h2>
          <LessonCard />
        </section>

        <section>
          <h2 className="px-1 font-bold">Planned for the 16-week program</h2>
          <p className="mt-1 mb-3 px-1 text-sm text-text-secondary">The full weekly program is not available yet.</p>
          <ul className="flex flex-col gap-3">
            {curriculum.map((item) => (
              <li key={item.title} className="flex items-center gap-3 rounded-2xl border border-white/5 p-4">
                <Icon name={item.icon} className="text-text-secondary" />
                <div>
                  <p className="font-bold">{item.title}</p>
                  <p className="text-xs font-bold text-primary uppercase">{item.weeks}</p>
                  <p className="text-sm text-text-secondary">{item.detail}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>
      </div>
      <TabBar tabs={journeyTabs} />
    </div>
  );
}
