import { Link, useParams } from "react-router-dom";

import { DishCard } from "../components/DishCard";
import { NotFound, PageHeader } from "../components/PageHeader";
import { discoverTabs, Icon, TabBar } from "../components/ui";
import { findDishes } from "../content/dishes";
import { masters } from "../content/masters";

export function MastersScreen() {
  return (
    <div className="flex min-h-dvh flex-col">
      <PageHeader title="Cooking With The Masters" />
      <p className="px-5 pt-2 text-sm text-text-secondary">Learn who they were. Then cook something from their world.</p>
      <ul className="flex flex-1 flex-col gap-3 px-4 py-5">
        {masters.map((master) => (
          <li key={master.id}>
            <Link to={`/masters/${master.id}`} className="block rounded-3xl border border-white/5 bg-surface-dark p-4">
              <span className="flex items-center gap-4">
                <span className="flex size-14 shrink-0 items-center justify-center rounded-full bg-primary/15 text-primary">
                  <Icon name={master.icon} className="text-3xl" />
                </span>
                <span>
                  <span className="block text-xl font-extrabold">{master.name}</span>
                  <span className="block text-sm text-text-secondary">{master.years} · {master.known}</span>
                </span>
              </span>
              <span className="mt-4 flex items-center justify-between rounded-2xl bg-white/5 px-4 py-3">
                <span className="font-bold">{master.lessonTitle}</span>
                <span className="flex items-center text-sm font-bold text-primary">Start <Icon name="arrow_forward" className="text-base" /></span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <TabBar tabs={discoverTabs} />
    </div>
  );
}

export function MasterScreen() {
  const { id } = useParams();
  const master = masters.find((item) => item.id === id);
  if (!master) return <NotFound what="chef" to="/masters" />;

  return (
    <div className="flex min-h-dvh flex-col">
      <PageHeader title={master.name} />
      <div className="flex-1 space-y-6 px-5 pt-1 pb-8">
        <div>
          <p className="text-sm text-text-secondary">{master.years} · {master.known}</p>
          <h2 className="mt-3 text-3xl font-extrabold text-primary">{master.lessonTitle}</h2>
        </div>
        {master.sections.map((section) => (
          <section key={section.heading}>
            <h3 className="text-lg font-bold">{section.heading}</h3>
            <p className="mt-1 leading-relaxed text-text-secondary">{section.body}</p>
          </section>
        ))}
        <section>
          <h3 className="mb-3 text-lg font-bold">Cook it with Cap</h3>
          <div className="flex flex-col gap-3">
            {findDishes(master.dishIds).map((dish) => <DishCard key={dish.id} dish={dish} />)}
          </div>
        </section>
        <section className="text-xs text-text-secondary">
          <p>This is a history lesson written for Captain Culinary. {master.name} did not take part in or endorse this app. The recipes are our own.</p>
          <p className="mt-2 font-bold">Where the history comes from</p>
          <ul className="mt-1 flex flex-col">
            {master.sources.map((source) => (
              <li key={source.url}>
                <a className="inline-flex min-h-8 items-center underline" href={source.url} target="_blank" rel="noreferrer">{source.label}</a>
              </li>
            ))}
          </ul>
        </section>
      </div>
      <TabBar tabs={discoverTabs} />
    </div>
  );
}
