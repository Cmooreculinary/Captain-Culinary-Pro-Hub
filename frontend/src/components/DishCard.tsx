import { Link } from "react-router-dom";

import type { Dish } from "../content/types";
import { Icon } from "./ui";

export function DishCard({ dish }: { dish: Dish }) {
  return (
    <Link to={`/cook?recipe=${dish.id}`} className="flex items-center gap-3 rounded-2xl border border-white/5 bg-surface-dark p-3">
      {dish.image ? (
        <img src={dish.image} alt="" className="size-20 shrink-0 rounded-xl object-cover" />
      ) : (
        <span className="flex size-20 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-primary">
          <Icon name="restaurant" className="text-3xl" />
        </span>
      )}
      <span className="min-w-0 flex-1">
        <span className="block font-bold">{dish.title}</span>
        <span className="block text-xs text-text-secondary">
          {dish.minutes} min · {dish.level} · Serves {dish.serves}
        </span>
        {!dish.chefTested && <span className="mt-1 block text-xs text-amber-200">Not chef-tested yet</span>}
        <span className="mt-1 block text-sm font-bold text-primary">Cook it, step by step</span>
      </span>
      <Icon name="chevron_right" className="text-text-secondary" />
    </Link>
  );
}
