import { Link } from "react-router-dom";

import { media } from "../media";
import { lesson } from "../program";
import { useSession } from "../session";

export function LessonCard() {
  const { session } = useSession();
  return (
    <article className="overflow-hidden rounded-3xl bg-surface-dark">
      <img src={media.julienne} alt="" className="h-36 w-full object-cover" />
      <div className="p-4">
        <p className="text-xs font-bold text-primary uppercase">{session.lessonReviewed ? "Reviewed" : "Ready to start"}</p>
        <h3 className="text-xl font-bold">{lesson.title}</h3>
        <p className="mt-1 text-sm text-text-secondary">{lesson.detail}</p>
        <Link to="/lesson" className="mt-4 flex items-center justify-center rounded-full bg-primary py-3 font-bold text-black">
          {session.lessonReviewed ? "Open the lesson again" : "Start the lesson"}
        </Link>
      </div>
    </article>
  );
}
