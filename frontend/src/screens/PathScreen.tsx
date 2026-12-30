import { Link } from "react-router-dom";

import { LessonCard } from "../components/LessonCard";
import { discoverTabs, Icon, TabBar } from "../components/ui";
import { media } from "../media";
import { useSession } from "../session";

export function PathScreen() {
  const { session, signOut } = useSession();

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="flex items-center justify-between border-b border-white/10 p-4">
        <div className="flex items-center gap-3">
          <span className="flex size-12 items-center justify-center rounded-full border-2 border-primary text-primary">
            <Icon name="person" />
          </span>
          <div>
            <h1 className="text-lg font-bold">{session.name || "Chef"}</h1>
            <p className="text-xs text-text-secondary">Saved in this browser only</p>
          </div>
        </div>
        {session.name || session.lessonReviewed || session.classesPassed.length > 0 ? (
          <button type="button" className="min-h-11 px-2 text-sm font-bold text-text-secondary" onClick={signOut}>
            Clear my info
          </button>
        ) : (
          <Link to="/login" className="flex min-h-11 items-center px-2 text-sm font-bold text-primary">Add your name</Link>
        )}
      </header>

      <section className="px-4 pt-6">
        <h2 className="mb-3 text-lg font-bold">Cook with Cap</h2>
        <article className="overflow-hidden rounded-3xl bg-surface-dark">
          <img src={media.steak} alt="" className="h-36 w-full object-cover" />
          <div className="p-4">
            <h3 className="text-xl font-bold">Seared Steak</h3>
            <p className="mt-1 text-sm text-text-secondary">One action at a time, from a clear station to the first slice.</p>
            <Link to="/cook" className="mt-4 flex items-center justify-center gap-2 rounded-full bg-primary py-3 font-bold text-black">
              <Icon name="play_circle" /> Start Cooking
            </Link>
          </div>
        </article>
      </section>

      <section className="flex-1 px-4 py-6">
        <h2 className="mb-3 text-lg font-bold">Lesson</h2>
        <LessonCard />
      </section>
      <TabBar tabs={discoverTabs} />
    </div>
  );
}
