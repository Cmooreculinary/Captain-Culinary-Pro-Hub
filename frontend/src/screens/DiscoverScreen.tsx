import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import { coachAvailable } from "../coach";
import { discoverTabs, Icon, TabBar } from "../components/ui";
import { classes } from "../content/classes";
import { findDishes } from "../content/dishes";
import { masters } from "../content/masters";
import { regions } from "../content/regions";
import { recipes } from "../program";
import { useSession } from "../session";

const kitchen = [
  { to: "/catalog", icon: "school", title: "Classes", detail: `${classes.length} ready` },
  { to: "/regions", icon: "public", title: "Regions", detail: `${regions.length} ready` },
  { to: "/masters", icon: "menu_book", title: "Masters", detail: `${masters.length} ready` },
];

const filters = ["All", "Quick", "Dinner", "Asian"];

function recipeNote(recipe: (typeof recipes)[number]) {
  if (!coachAvailable && findDishes([recipe.id]).length === 0) return "No written steps yet";
  return `${recipe.time} · ${recipe.level}`;
}

export function DiscoverScreen() {
  const navigate = useNavigate();
  const { session } = useSession();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("All");
  const name = session.name || "Chef";

  const visible = useMemo(() => {
    const text = query.trim().toLowerCase();
    return recipes.filter((recipe) => {
      const matchesText = !text || recipe.title.toLowerCase().includes(text);
      const matchesFilter =
        filter === "All" ||
        (filter === "Quick" && parseInt(recipe.time, 10) <= 20) ||
        (filter === "Dinner" && ["ramen", "pasta", "burger", "curry", "risotto"].includes(recipe.id)) ||
        (filter === "Asian" && ["ramen", "curry"].includes(recipe.id));
      return matchesText && matchesFilter;
    });
  }, [filter, query]);

  const picked = visible.filter((recipe) => recipe.picked);
  const others = visible.filter((recipe) => !recipe.picked);

  return (
    <div className="flex min-h-dvh flex-col pb-2">
      <header className="flex items-center justify-between px-5 pt-6">
        <div>
          <p className="text-sm text-text-secondary">What are we cooking today?</p>
          <h1 className="text-2xl font-extrabold">Ready to cook, {name}?</h1>
        </div>
        <button type="button" aria-label="Open profile" onClick={() => navigate("/path")}>
          <span className="flex size-12 items-center justify-center rounded-full border-2 border-primary text-primary">
            <Icon name="person" />
          </span>
        </button>
      </header>

      <nav className="mt-5 grid grid-cols-3 gap-3 px-5" aria-label="Your kitchen">
        {kitchen.map((item) => (
          <Link key={item.to} to={item.to} className="flex flex-col items-center rounded-2xl border border-white/5 bg-surface-dark px-2 py-4 text-center">
            <Icon name={item.icon} className="text-3xl text-primary" />
            <span className="mt-1 text-sm font-bold">{item.title}</span>
            <span className="text-xs text-text-secondary">{item.detail}</span>
          </Link>
        ))}
      </nav>

      <label className="mx-5 mt-5 flex items-center gap-2 rounded-full bg-white/5 px-4">
        <Icon name="search" className="text-text-secondary" />
        <input
          className="w-full bg-transparent py-3 outline-none"
          placeholder="Search recipes"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          aria-label="Search recipes"
        />
      </label>

      <div className="no-scrollbar mt-4 flex gap-2 overflow-x-auto px-5">
        {filters.map((item) => (
          <button
            key={item}
            type="button"
            className={`shrink-0 rounded-full px-4 py-2 text-sm font-bold ${
              filter === item ? "bg-primary text-black" : "bg-white/5 text-text-secondary"
            }`}
            onClick={() => setFilter(item)}
          >
            {item}
          </button>
        ))}
      </div>

      <section className="mt-6 px-5">
        <h2 className="mb-3 flex items-center gap-2 text-lg font-bold">
          <Icon name="smart_toy" className="text-primary" /> Picked by Captain Culinary
        </h2>
        <div className="no-scrollbar -mx-5 flex gap-4 overflow-x-auto px-5">
          {picked.map((recipe) => (
            <button
              key={recipe.id}
              type="button"
              className="w-56 shrink-0 text-left"
              onClick={() => navigate(`/cook?recipe=${recipe.id}`)}
            >
              <div className="relative h-40 overflow-hidden rounded-3xl">
                <img src={recipe.image} alt="" className="h-full w-full object-cover" />
              </div>
              <p className="mt-2 font-bold">{recipe.title}</p>
              <p className="text-xs text-text-secondary">
                {recipeNote(recipe)}
              </p>
            </button>
          ))}
          {picked.length === 0 && <p className="text-sm text-text-secondary">Nothing in this filter yet.</p>}
        </div>
      </section>

      <section className="mt-6 flex-1 px-5">
        <h2 className="mb-3 text-lg font-bold">More to cook</h2>
        <div className="grid grid-cols-2 gap-3">
          {others.map((recipe) => (
            <button
              key={recipe.id}
              type="button"
              className="text-left"
              onClick={() => navigate(`/cook?recipe=${recipe.id}`)}
            >
              <img src={recipe.image} alt="" className="h-28 w-full rounded-2xl object-cover" />
              <p className="mt-2 text-sm font-bold">{recipe.title}</p>
              <p className="text-xs text-text-secondary">
                {recipeNote(recipe)}
              </p>
            </button>
          ))}
        </div>
        <Link to="/program" className="mt-6 mb-4 block rounded-2xl bg-primary py-3 text-center font-bold text-black">
          View the 16-week program
        </Link>
      </section>
      <TabBar tabs={discoverTabs} />
    </div>
  );
}
