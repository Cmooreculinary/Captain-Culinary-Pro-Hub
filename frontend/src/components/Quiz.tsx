import { useState } from "react";

import type { Question } from "../content/types";

const PASS = 0.8;

/** A quiz in a bottom sheet. Every answer is explained before the next question. */
export function Quiz({ questions, onPass, onClose }: { questions: Question[]; onPass: () => void; onClose: () => void }) {
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [correct, setCorrect] = useState(0);
  const [finished, setFinished] = useState(false);

  const question = questions[index];
  const passed = correct / questions.length >= PASS;
  const score = Math.round((correct / questions.length) * 100);

  const choose = (option: number) => {
    if (picked !== null) return;
    setPicked(option);
    if (option === question.answer) setCorrect(correct + 1);
  };

  const next = () => {
    if (index + 1 < questions.length) {
      setIndex(index + 1);
      setPicked(null);
      return;
    }
    setFinished(true);
    if (passed) onPass();
  };

  const restart = () => {
    setIndex(0);
    setPicked(null);
    setCorrect(0);
    setFinished(false);
  };

  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center bg-black/60" role="presentation">
      <div role="dialog" aria-modal="true" aria-label="Quiz" className="max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-t-3xl bg-[#2a2118] p-5">
        {finished ? (
          <>
            <h2 className="text-2xl font-extrabold">{passed ? "Nice work, Chef." : "One more pass, Chef."}</h2>
            <p className="mt-2 text-text-secondary">
              Score {score}%. {passed ? "Class reviewed." : "80% marks it reviewed."}
            </p>
            {!passed && (
              <button type="button" className="mt-4 w-full rounded-full bg-primary py-3 font-bold text-black" onClick={restart}>
                Try again
              </button>
            )}
            <button type="button" className={`mt-3 w-full rounded-full py-3 font-bold ${passed ? "bg-primary text-black" : "bg-white/10"}`} onClick={onClose}>
              Close
            </button>
          </>
        ) : (
          <>
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold text-primary">Question {index + 1} of {questions.length}</p>
              <button type="button" className="min-h-11 px-2 text-sm font-bold text-text-secondary" onClick={onClose}>Close</button>
            </div>
            <h2 className="mt-1 text-xl font-bold">{question.prompt}</h2>
            <div className="mt-4 flex flex-col gap-2">
              {question.options.map((option, optionIndex) => {
                const isAnswer = picked !== null && optionIndex === question.answer;
                const isMiss = picked === optionIndex && optionIndex !== question.answer;
                return (
                  <button
                    key={option}
                    type="button"
                    disabled={picked !== null}
                    className={`rounded-2xl border px-4 py-3 text-left ${
                      isAnswer ? "border-primary bg-primary/20" : isMiss ? "border-white/40 bg-white/5" : "border-transparent bg-white/5"
                    }`}
                    onClick={() => choose(optionIndex)}
                  >
                    {option}
                    {isAnswer && <span className="block text-xs font-bold text-primary">Right answer</span>}
                    {isMiss && <span className="block text-xs font-bold text-text-secondary">Your pick</span>}
                  </button>
                );
              })}
            </div>
            <div aria-live="polite">
              {picked !== null && (
                <>
                  <p className="mt-4 text-sm text-text-secondary">{question.why}</p>
                  <button type="button" className="mt-4 w-full rounded-full bg-primary py-3 font-bold text-black" onClick={next}>
                    {index + 1 < questions.length ? "Next question" : "See my score"}
                  </button>
                </>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
