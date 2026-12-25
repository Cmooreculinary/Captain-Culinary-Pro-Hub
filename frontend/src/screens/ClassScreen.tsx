import { useState } from "react";
import { Link, useParams } from "react-router-dom";

import { NotFound, PageHeader } from "../components/PageHeader";
import { Quiz } from "../components/Quiz";
import { Icon } from "../components/ui";
import { classes, levelLabel, units } from "../content/classes";
import { useSession } from "../session";

export function ClassScreen() {
  const { id } = useParams();
  const item = classes.find((entry) => entry.id === id);
  if (!item) return <NotFound what="class" to="/catalog" />;
  // The key gives each class its own practice ticks and quiz.
  return <ClassBody key={item.id} item={item} />;
}

function ClassBody({ item }: { item: (typeof classes)[number] }) {
  const { session, passClass } = useSession();
  const [done, setDone] = useState<string[]>([]);
  const [quizOpen, setQuizOpen] = useState(false);
  const reviewed = session.classesPassed.includes(item.id);
  const nextClass = classes[classes.indexOf(item) + 1];

  return (
    <div className="flex min-h-dvh flex-col pb-8">
      <PageHeader title={item.title} />
      <div className="space-y-6 px-5 pt-2">
        <div>
          <p className="text-xs font-bold tracking-widest text-primary uppercase">{units.find((unit) => unit.id === item.unit)?.title}</p>
          <p className="mt-2 text-lg leading-snug">{item.summary}</p>
          <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm text-text-secondary">
            <span className="inline-flex items-center gap-1"><Icon name="schedule" className="text-primary" /> {item.minutes} min</span>
            <span className="inline-flex items-center gap-1"><Icon name="signal_cellular_alt" className="text-primary" /> {levelLabel(item.levels)}</span>
            {reviewed && <span className="inline-flex items-center gap-1"><Icon name="check_circle" filled className="text-primary" /> Reviewed</span>}
          </div>
        </div>

        {item.sections.map((section) => (
          <section key={section.heading}>
            <h2 className="text-xl font-bold">{section.heading}</h2>
            <p className="mt-2 leading-relaxed text-text-secondary">{section.body}</p>
          </section>
        ))}

        <section>
          <h2 className="mb-3 text-xl font-bold">Practice</h2>
          {item.practice.map((task) => (
            <label key={task} className="mb-2 flex items-center gap-3 rounded-2xl bg-surface-dark p-4">
              <input
                type="checkbox"
                className="size-5 shrink-0 accent-[#f2930d]"
                checked={done.includes(task)}
                onChange={() => setDone((current) => (current.includes(task) ? current.filter((entry) => entry !== task) : [...current, task]))}
              />
              <span>{task}</span>
            </label>
          ))}
        </section>

        <section className="rounded-3xl bg-surface-dark p-5">
          <h2 className="text-lg font-bold">{reviewed ? "You passed this one, Chef." : "Ready to check yourself?"}</h2>
          <p className="mt-1 text-sm text-text-secondary">{item.quiz.length} questions. 80% marks the class reviewed.</p>
          <button type="button" className="mt-4 w-full rounded-full bg-primary py-3 font-bold text-black" onClick={() => setQuizOpen(true)}>
            {reviewed ? "Take the quiz again" : "Start the quiz"}
          </button>
        </section>

        <nav className="flex items-center justify-between text-sm font-bold" aria-label="Classes">
          <Link to="/catalog" className="inline-flex min-h-11 items-center">All classes</Link>
          {nextClass && (
            <Link to={`/class/${nextClass.id}`} className="inline-flex min-h-11 items-center gap-1 text-primary">
              Next: {nextClass.title} <Icon name="arrow_forward" className="text-base" />
            </Link>
          )}
        </nav>
      </div>
      {quizOpen && <Quiz questions={item.quiz} onPass={() => passClass(item.id)} onClose={() => setQuizOpen(false)} />}
    </div>
  );
}
