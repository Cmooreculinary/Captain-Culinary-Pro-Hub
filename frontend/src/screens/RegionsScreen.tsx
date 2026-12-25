import { Link, useParams } from "react-router-dom";

import { DishCard } from "../components/DishCard";
import { NotFound, PageHeader } from "../components/PageHeader";
import { discoverTabs, Icon, TabBar } from "../components/ui";
import { findDishes } from "../content/dishes";
import { regions } from "../content/regions";

export function RegionsScreen() {
  return (
    <div className="flex min-h-dvh flex-col">
      <PageHeader title="Regional Flavors" />
      <p className="px-5 pt-2 text-sm text-text-secondary">Pick a region. Every dish opens a full walkthrough, one action at a time.</p>
      <ul className="flex flex-1 flex-col gap-3 px-4 py-5">
        {regions.map((region) => {
          const cover = findDishes(region.dishIds).find((dish) => dish.image)?.image;
          return (
            <li key={region.id}>
              <Link to={`/regions/${region.id}`} className="relative flex min-h-32 items-end overflow-hidden rounded-3xl bg-surface-dark p-4">
                {cover ? (
                  <img src={cover} alt="" className="absolute inset-0 h-full w-full object-cover" />
                ) : (
                  <Icon name={region.icon} className="absolute -right-3 -bottom-4 text-[130px] text-primary/20" />
                )}
                {cover && <span className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/55 to-transparent" />}
                <span className="relative">
                  <span className="block text-2xl font-extrabold">{region.title}</span>
                  <span className="block text-sm text-gray-200">{region.tagline}</span>
                  <span className="mt-1 block text-xs font-bold text-primary">{region.dishIds.length} dishes ready</span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
      <TabBar tabs={discoverTabs} />
    </div>
  );
}

export function RegionScreen() {
  const { id } = useParams();
  const region = regions.find((item) => item.id === id);
  if (!region) return <NotFound what="region" to="/regions" />;

  return (
    <div className="flex min-h-dvh flex-col">
      <PageHeader title={region.title} />
      <div className="flex-1 space-y-6 px-5 pt-3 pb-8">
        <p className="leading-relaxed text-text-secondary">{region.about}</p>
        <section>
          <h2 className="mb-3 text-lg font-bold">Cook now</h2>
          <div className="flex flex-col gap-3">
            {findDishes(region.dishIds).map((dish) => <DishCard key={dish.id} dish={dish} />)}
          </div>
        </section>
        <section>
          <h2 className="mb-3 text-lg font-bold">What you will practice</h2>
          <ul className="flex flex-col gap-2 text-sm">
            {region.techniques.map((item) => (
              <li key={item} className="flex gap-2"><Icon name="check_circle" className="text-primary" /> {item}</li>
            ))}
          </ul>
        </section>
        <section>
          <h2 className="mb-3 text-lg font-bold">Stock the pantry</h2>
          <ul className="flex flex-wrap gap-2 text-sm">
            {region.pantry.map((item) => <li key={item} className="rounded-full bg-white/5 px-3 py-2">{item}</li>)}
          </ul>
        </section>
      </div>
      <TabBar tabs={discoverTabs} />
    </div>
  );
}
