import { useNavigate } from "react-router-dom";

import { LessonCard } from "../components/LessonCard";
import { Icon, journeyTabs, TabBar } from "../components/ui";
import { curriculum } from "../program";

export function CatalogScreen() {
  const navigate = useNavigate();

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="flex items-center gap-3 px-4 pt-4">
        <button type="button" aria-label="Back" className="flex size-11 items-center justify-center" onClick={() => navigate(-1)}>
          <Icon name="arrow_back" />
        </button>
        <h1 className="text-2xl font-extrabold">Course Catalog</h1>
      </header>

      <section className="px-4 pt-5">
        <h2 className="mb-3 font-bold">Ready now</h2>
        <LessonCard />
      </section>

      <section className="flex-1 px-4 py-6">
        <h2 className="font-bold">Planned for the 16-week program</h2>
        <p className="mt-1 mb-3 text-sm text-text-secondary">These lessons are not available yet.</p>
        <ul className="flex flex-col gap-3">
          {curriculum.map((item) => (
            <li key={item.title} className="flex items-center gap-3 rounded-2xl border border-white/5 bg-surface-dark p-4">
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
      <TabBar tabs={journeyTabs} />
    </div>
  );
}
