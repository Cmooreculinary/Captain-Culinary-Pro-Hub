import { Link } from "react-router-dom";

import { LessonCard } from "../components/LessonCard";
import { Icon, journeyTabs, TabBar } from "../components/ui";
import { useSession } from "../session";

export function JourneyScreen() {
  const { session } = useSession();

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="flex items-center gap-3 px-4 pt-5">
        <Link to="/" aria-label="Home" className="flex size-11 items-center justify-center"><Icon name="arrow_back" /></Link>
        <h1 className="text-lg font-bold">My Journey</h1>
      </header>

      <section className="flex-1 px-4 pt-5 pb-6">
        <h2 className="text-3xl font-extrabold">{session.lessonReviewed ? "1 of 1 lesson reviewed" : "Your journey starts here, Chef."}</h2>
        <p className="mt-2 mb-5 text-sm text-text-secondary">
          {session.lessonReviewed ? "Nice work, Chef." : "Pass the short quiz to mark the lesson reviewed."} Progress is saved in this browser.
        </p>
        <LessonCard />
      </section>
      <TabBar tabs={journeyTabs} />
    </div>
  );
}
