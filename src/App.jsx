import { useCallback, useEffect, useMemo, useState } from 'react';
import './App.css';
import questions from './Quiz-Data/questions.js';

const DEFAULT_TIME = 30;
const AUTO_ADVANCE_MS = 2200; // pause after "time's up" before moving on
const getTime = (q) => q?.timer || DEFAULT_TIME;

/*
  Design tokens
  ink     #1f2a27   text + borders
  sage    #dfe9e3   page background
  paper   #ffffff   cards
  mustard #f2b134   accent / warning
  tomato  #e0553a   wrong / critical
  leaf    #2f9e6b   correct
  teal    #2a7f7a   primary / timer
*/

const css = `
@import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,400;12..96,500;12..96,600;12..96,700;12..96,800&display=swap');
.qz-root { font-family: 'Bricolage Grotesque', ui-sans-serif, system-ui, sans-serif; }
.qz-root ::selection { background: #f2b134; color: #1f2a27; }

/* ---------- keyframes ---------- */
@keyframes qz-card-in   { from { opacity: 0; transform: translateY(18px) scale(.98); } to { opacity: 1; transform: none; } }
@keyframes qz-slide-in  { from { opacity: 0; transform: translateX(28px); } to { opacity: 1; transform: none; } }
@keyframes qz-opt-in    { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: none; } }
@keyframes qz-pop       { 0% { transform: scale(1); } 40% { transform: scale(1.03); } 100% { transform: scale(1); } }
@keyframes qz-shake     { 0%,100% { transform: translateX(0); } 20% { transform: translateX(-7px); } 40% { transform: translateX(6px); } 60% { transform: translateX(-4px); } 80% { transform: translateX(3px); } }
@keyframes qz-pulse     { 0%,100% { transform: scale(1); } 50% { transform: scale(1.12); } }
@keyframes qz-bob       { 0%,100% { transform: translateY(0) rotate(-3deg); } 50% { transform: translateY(-8px) rotate(3deg); } }
@keyframes qz-wobble    { 0%,100% { transform: rotate(0); } 25% { transform: rotate(-2deg); } 75% { transform: rotate(2deg); } }
@keyframes qz-fade      { from { opacity: 0; } to { opacity: 1; } }
@keyframes qz-count     { from { opacity: 0; transform: scale(.6); } to { opacity: 1; transform: scale(1); } }

/* ---------- utility classes ---------- */
.qz-card-in   { animation: qz-card-in .55s cubic-bezier(.2,.8,.2,1) both; }
.qz-slide-in  { animation: qz-slide-in .4s cubic-bezier(.2,.8,.2,1) both; }
.qz-opt-in    { animation: qz-opt-in .4s cubic-bezier(.2,.8,.2,1) both; }
.qz-pop       { animation: qz-pop .35s ease-out; }
.qz-shake     { animation: qz-shake .45s ease-in-out; }
.qz-pulse     { animation: qz-pulse 1s ease-in-out infinite; }
.qz-bob       { animation: qz-bob 3s ease-in-out infinite; }
.qz-wobble    { animation: qz-wobble 2.4s ease-in-out infinite; }
.qz-fade      { animation: qz-fade .4s ease both; }
.qz-count     { animation: qz-count .35s cubic-bezier(.2,.8,.2,1) both; }

@media (prefers-reduced-motion: reduce) {
  .qz-root *, .qz-root *::before, .qz-root *::after {
    animation-duration: .001ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: .001ms !important;
  }
}
`;

function Ring({ percent, color, size = 64, stroke = 6, children }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const offset = c * (1 - Math.min(Math.max(percent, 0), 100) / 100);
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90" aria-hidden="true">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#1f2a27" strokeOpacity="0.12" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={offset}
          className="transition-[stroke-dashoffset,stroke] duration-1000 ease-linear"
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">{children}</div>
    </div>
  );
}

function Shell({ children }) {
  return (
    <div className="qz-root flex min-h-screen flex-col items-center justify-center bg-[#dfe9e3] px-4 py-10 text-[#1f2a27] sm:px-6">
      <style>{css}</style>
      {children}
    </div>
  );
}

function App() {
  const [started, setStarted] = useState(false); // quiz does NOT run until Start is clicked
  const [countdown, setCountdown] = useState(null); // 3..2..1 before the first question
  const [currentidx, setCurrentidx] = useState(0);
  // answers[i] = { selected: string | null } (null => timed out)
  const [answers, setAnswers] = useState([]);
  const [timer, setTimer] = useState(getTime(questions[0]));
  const [isPaused, setIsPaused] = useState(false);
  const [finished, setFinished] = useState(false);

  const total = questions.length;
  const currentQuestion = questions[currentidx];
  const totalTime = getTime(currentQuestion);
  const answer = answers[currentidx];
  const isAnswered = answer !== undefined;
  const timedOut = isAnswered && answer.selected === null;
  const isLast = currentidx === total - 1;

  const score = useMemo(
    () =>
      answers.reduce(
        (sum, a, i) => (a && a.selected === questions[i].answer ? sum + 1 : sum),
        0
      ),
    [answers]
  );

  const record = useCallback(
    (selected) => {
      setAnswers((prev) => {
        if (prev[currentidx] !== undefined) return prev; // locked once answered
        const next = [...prev];
        next[currentidx] = { selected };
        return next;
      });
    },
    [currentidx]
  );

  const goNext = useCallback(() => {
    if (currentidx >= total - 1) {
      setFinished(true);
      return;
    }
    const nextIdx = currentidx + 1;
    setCurrentidx(nextIdx);
    setTimer(getTime(questions[nextIdx]));
    setIsPaused(false);
  }, [currentidx, total]);

  const begin = () => {
    setAnswers([]);
    setCurrentidx(0);
    setTimer(getTime(questions[0]));
    setIsPaused(false);
    setFinished(false);
    setCountdown(3); // 3-2-1 then the quiz starts
  };

  const backToStart = () => {
    setStarted(false);
    setCountdown(null);
    setAnswers([]);
    setCurrentidx(0);
    setTimer(getTime(questions[0]));
    setIsPaused(false);
    setFinished(false);
  };

  // 3-2-1 get-ready countdown, then start the quiz
  useEffect(() => {
    if (countdown === null) return;
    if (countdown === 0) {
      setCountdown(null);
      setStarted(true);
      return;
    }
    const id = setTimeout(() => setCountdown((c) => c - 1), 800);
    return () => clearTimeout(id);
  }, [countdown]);

  // Question countdown: only runs once the quiz has started
  useEffect(() => {
    if (!started || finished || isAnswered || isPaused) return;
    if (timer <= 0) {
      record(null);
      return;
    }
    const id = setTimeout(() => setTimer((t) => t - 1), 1000);
    return () => clearTimeout(id);
  }, [started, timer, isPaused, isAnswered, finished, record]);

  // Timed out with nothing selected: show the answer, then move on
  useEffect(() => {
    if (!started || finished || !timedOut) return;
    const id = setTimeout(goNext, AUTO_ADVANCE_MS);
    return () => clearTimeout(id);
  }, [started, timedOut, finished, goNext]);

  if (!total) {
    return (
      <Shell>
        <div className="rounded-2xl border border-[#1f2a27]/15 bg-white p-8 text-center shadow-sm">
          <p className="text-lg font-semibold">No questions found</p>
          <p className="mt-1 text-sm text-[#1f2a27]/60">Add some to Quiz-Data/questions.js.</p>
        </div>
      </Shell>
    );
  }

  /* ------------------------------ GET READY ----------------------------- */
  if (countdown !== null && !started) {
    return (
      <Shell>
        <div className="flex flex-col items-center">
          <p className="qz-fade mb-4 text-lg font-semibold text-[#1f2a27]/70">Get ready…</p>
          <div
            key={countdown}
            className="qz-count flex h-40 w-40 items-center justify-center rounded-full border-2 border-[#1f2a27] bg-[#f2b134] text-7xl font-extrabold shadow-[5px_5px_0_0_#1f2a27]"
            role="status"
            aria-live="assertive"
          >
            {countdown === 0 ? 'Go!' : countdown}
          </div>
        </div>
      </Shell>
    );
  }

  /* ------------------------------ START SCREEN -------------------------- */
  if (!started) {
    const totalSeconds = questions.reduce((s, q) => s + getTime(q), 0);
    const mins = Math.ceil(totalSeconds / 60);
    return (
      <Shell>
        <div className="qz-card-in w-full max-w-xl">
          <div className="rounded-2xl border-2 border-[#1f2a27] bg-white p-6 text-center shadow-[5px_5px_0_0_#1f2a27] sm:p-10">
            <div className="qz-bob mx-auto flex h-20 w-20 items-center justify-center rounded-2xl border-2 border-[#1f2a27] bg-[#f2b134] shadow-[3px_3px_0_0_#1f2a27]">
              <span className="text-4xl font-extrabold">?</span>
            </div>

            <h1 className="mt-6 text-3xl font-extrabold tracking-tight sm:text-4xl">Ready for the quiz?</h1>
            <p className="mx-auto mt-2 max-w-sm text-[#1f2a27]/65">
              Answer before the timer runs out. The quiz begins only when you press Start.
            </p>

            <dl className="mt-8 grid grid-cols-3 divide-x divide-[#1f2a27]/15 rounded-xl border border-[#1f2a27]/15 bg-[#f6f9f7] text-center">
              {[
                [total, 'Questions'],
                [`~${mins} min`, 'Total time'],
                [`${DEFAULT_TIME}s`, 'Per question'],
              ].map(([value, label], i) => (
                <div key={label} className="qz-opt-in py-4" style={{ animationDelay: `${250 + i * 110}ms` }}>
                  <dd className="text-xl font-bold tabular-nums">{value}</dd>
                  <dt className="text-sm text-[#1f2a27]/60">{label}</dt>
                </div>
              ))}
            </dl>

            <button
              onClick={begin}
              className="qz-wobble mt-8 w-full cursor-pointer rounded-xl border-2 border-[#1f2a27] bg-[#f2b134] px-6 py-4 text-lg font-bold shadow-[3px_3px_0_0_#1f2a27] transition hover:bg-[#f6c05a] active:translate-x-[3px] active:translate-y-[3px] active:shadow-none focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#2a7f7a]"
            >
              Start quiz
            </button>
          </div>
        </div>
      </Shell>
    );
  }

  /* ------------------------------ RESULTS ------------------------------ */
  if (finished) {
    const percent = Math.round((score / total) * 100);
    const skipped = answers.filter((a) => a && a.selected === null).length;
    const wrong = total - score - skipped;
    const headline =
      percent >= 90 ? 'Outstanding' : percent >= 70 ? 'Well done' : percent >= 40 ? 'Good effort' : 'Keep practising';
    const ringColor = percent >= 70 ? '#2f9e6b' : percent >= 40 ? '#f2b134' : '#e0553a';

    return (
      <Shell>
        <div className="w-full max-w-2xl space-y-5">
          <div className="qz-card-in rounded-2xl border-2 border-[#1f2a27] bg-white p-6 shadow-[5px_5px_0_0_#1f2a27] sm:p-10">
            <div className="flex flex-col items-center text-center">
              <Ring percent={percent} color={ringColor} size={148} stroke={12}>
                <div>
                  <p className="text-4xl font-extrabold leading-none tabular-nums">
                    {score}
                    <span className="text-xl font-semibold text-[#1f2a27]/50">/{total}</span>
                  </p>
                  <p className="mt-1 text-sm font-medium text-[#1f2a27]/60">{percent}%</p>
                </div>
              </Ring>
              <h1 className="qz-count mt-6 text-3xl font-extrabold tracking-tight" style={{ animationDelay: '300ms' }}>
                {headline}
              </h1>
              <p className="qz-fade mt-1 text-[#1f2a27]/60" style={{ animationDelay: '450ms' }}>
                You answered {score} of {total} questions correctly.
              </p>
            </div>

            <dl className="mt-8 grid grid-cols-3 divide-x divide-[#1f2a27]/15 rounded-xl border border-[#1f2a27]/15 bg-[#f6f9f7] text-center">
              {[
                ['Correct', score, 'text-[#2f9e6b]'],
                ['Wrong', wrong, 'text-[#e0553a]'],
                ['Skipped', skipped, 'text-[#b9800a]'],
              ].map(([label, value, color], i) => (
                <div key={label} className="qz-opt-in py-4" style={{ animationDelay: `${500 + i * 120}ms` }}>
                  <dd className={`text-2xl font-bold tabular-nums ${color}`}>{value}</dd>
                  <dt className="text-sm text-[#1f2a27]/60">{label}</dt>
                </div>
              ))}
            </dl>

            <div className="mt-8 grid gap-3 sm:grid-cols-2">
              <button
                onClick={begin}
                className="cursor-pointer rounded-xl border-2 border-[#1f2a27] bg-[#f2b134] px-6 py-3.5 text-base font-bold shadow-[3px_3px_0_0_#1f2a27] transition hover:bg-[#f6c05a] active:translate-x-[3px] active:translate-y-[3px] active:shadow-none focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#2a7f7a]"
              >
                Play again
              </button>
              <button
                onClick={backToStart}
                className="cursor-pointer rounded-xl border-2 border-[#1f2a27] bg-white px-6 py-3.5 text-base font-bold shadow-[3px_3px_0_0_#1f2a27] transition hover:bg-[#f6f9f7] active:translate-x-[3px] active:translate-y-[3px] active:shadow-none focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#2a7f7a]"
              >
                Back to start
              </button>
            </div>
          </div>

          {/* Review */}
          <div className="qz-card-in rounded-2xl border border-[#1f2a27]/15 bg-white p-5 shadow-sm sm:p-6" style={{ animationDelay: '250ms' }}>
            <h2 className="text-lg font-bold">Review your answers</h2>
            <ul className="mt-4 divide-y divide-[#1f2a27]/10">
              {questions.map((q, i) => {
                const selected = answers[i] ? answers[i].selected : null;
                const ok = selected === q.answer;
                const status = ok ? 'Correct' : selected === null ? 'Skipped' : 'Wrong';
                const dot = ok ? 'bg-[#2f9e6b]' : selected === null ? 'bg-[#f2b134]' : 'bg-[#e0553a]';
                return (
                  <li key={q.id ?? i} className="qz-opt-in flex gap-3 py-3.5" style={{ animationDelay: `${400 + i * 60}ms` }}>
                    <span className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${dot}`} aria-label={status} />
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold leading-snug">
                        {i + 1}. {q.question}
                      </p>
                      <p className="mt-1 text-sm text-[#1f2a27]/70">
                        {ok ? (
                          <>You answered {q.answer}</>
                        ) : (
                          <>
                            {selected === null ? 'No answer (time up)' : `You answered ${selected}`}
                            {' · '}
                            <span className="font-semibold text-[#2f9e6b]">Correct: {q.answer}</span>
                          </>
                        )}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </Shell>
    );
  }

  /* ------------------------------- QUIZ -------------------------------- */
  const timerPercent = totalTime > 0 ? (timer / totalTime) * 100 : 0;
  const isCritical = timer <= 5;
  const isWarning = timer > 5 && timer <= 10;
  const timerColor = isCritical ? '#e0553a' : isWarning ? '#f2b134' : '#2a7f7a';
  const progress = ((currentidx + (isAnswered ? 1 : 0)) / total) * 100;
  const isCorrectAnswer = isAnswered && answer.selected === currentQuestion.answer;

  return (
    <Shell>
      <div className="w-full max-w-2xl space-y-5">
        {/* Header */}
        <header className="qz-fade flex items-center gap-4">
          <div className="min-w-0 flex-1">
            <div className="flex items-baseline justify-between gap-3">
              <p className="text-sm font-semibold">
                Question {currentidx + 1} <span className="font-medium text-[#1f2a27]/55">of {total}</span>
              </p>
              <p
                key={score}
                className={`rounded-full bg-[#1f2a27] px-3 py-1 text-xs font-semibold tabular-nums text-white ${score > 0 ? 'qz-pop' : ''}`}
              >
                Score {score}
              </p>
            </div>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-[#1f2a27]/12" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={currentidx + 1}>
              <div className="h-full rounded-full bg-[#1f2a27] transition-all duration-500" style={{ width: `${progress}%` }} />
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className={isCritical && !isAnswered && !isPaused ? 'qz-pulse' : ''}>
              <Ring percent={timerPercent} color={timerColor} size={60} stroke={6}>
                <span
                  role="timer"
                  className={`text-base font-bold tabular-nums ${isCritical && !isAnswered ? 'text-[#e0553a]' : ''}`}
                >
                  {timer}
                </span>
              </Ring>
            </div>
            <button
              onClick={() => setIsPaused((p) => !p)}
              disabled={isAnswered}
              title={isPaused ? 'Resume timer' : 'Pause timer'}
              aria-label={isPaused ? 'Resume timer' : 'Pause timer'}
              className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border-2 border-[#1f2a27] bg-white transition hover:bg-[#f2b134] disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:bg-white focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#2a7f7a]"
            >
              {isPaused ? (
                <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z" /></svg>
              ) : (
                <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24"><path d="M6 5h4v14H6zm8 0h4v14h-4z" /></svg>
              )}
            </button>
          </div>
        </header>

        {/* Question card — key makes it re-animate on every new question */}
        <main
          key={currentidx}
          className="qz-slide-in overflow-hidden rounded-2xl border-2 border-[#1f2a27] bg-white shadow-[5px_5px_0_0_#1f2a27]"
        >
          <div className="p-5 sm:p-8">
            <h1 className="text-xl font-bold leading-snug tracking-tight sm:text-2xl">
              {currentQuestion.question}
            </h1>

            {currentQuestion.image && (
              <div className="mt-5 flex justify-center rounded-xl border border-[#1f2a27]/15 bg-[#f6f9f7] p-3">
                <img
                  src={currentQuestion.image}
                  alt={`Question ${currentQuestion.id ?? currentidx + 1} visual`}
                  className="max-h-64 w-auto rounded-lg object-contain"
                />
              </div>
            )}

            <div className="mt-6 grid gap-3" role="group" aria-label="Answer options">
              {currentQuestion.options.map((option, index) => {
                const letter = String.fromCharCode(65 + index);
                const isSelected = answer?.selected === option;
                const isCorrect = option === currentQuestion.answer;

                let card = 'border-[#1f2a27]/20 bg-white hover:border-[#1f2a27] hover:bg-[#f6f9f7] hover:-translate-y-0.5';
                let badge = 'border-[#1f2a27]/30 bg-white text-[#1f2a27]';
                let fx = '';

                if (isAnswered && isCorrect) {
                  card = 'border-[#2f9e6b] bg-[#eaf7f0]';
                  badge = 'border-[#2f9e6b] bg-[#2f9e6b] text-white';
                  fx = 'qz-pop';
                } else if (isAnswered && isSelected) {
                  card = 'border-[#e0553a] bg-[#fdeeea]';
                  badge = 'border-[#e0553a] bg-[#e0553a] text-white';
                  fx = 'qz-shake';
                } else if (isAnswered) {
                  card = 'border-[#1f2a27]/10 bg-white opacity-50';
                }

                return (
                  <div key={index} className="qz-opt-in" style={{ animationDelay: `${120 + index * 80}ms` }}>
                    <button
                      type="button"
                      disabled={isAnswered}
                      onClick={() => record(option)}
                      className={`flex w-full cursor-pointer items-center gap-4 rounded-xl border-2 p-3.5 text-left transition disabled:cursor-default focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#2a7f7a] ${card} ${fx}`}
                    >
                      <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border-2 text-sm font-bold transition-colors ${badge}`}>
                        {letter}
                      </span>
                      <span className="flex-1 text-base font-medium leading-snug">{option}</span>
                      {isAnswered && isCorrect && (
                        <svg className="qz-count h-5 w-5 shrink-0 text-[#2f9e6b]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                        </svg>
                      )}
                      {isAnswered && isSelected && !isCorrect && (
                        <svg className="qz-count h-5 w-5 shrink-0 text-[#e0553a]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M6 6l12 12M18 6L6 18" />
                        </svg>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>

            {/* Feedback */}
            {isAnswered && (
              <div
                role="status"
                className={`qz-opt-in mt-5 rounded-xl border-l-4 px-4 py-3 text-sm ${
                  timedOut
                    ? 'border-[#f2b134] bg-[#fff6e0]'
                    : isCorrectAnswer
                      ? 'border-[#2f9e6b] bg-[#eaf7f0]'
                      : 'border-[#e0553a] bg-[#fdeeea]'
                }`}
              >
                {timedOut ? (
                  <>
                    <p className="font-bold">Time's up</p>
                    <p className="mt-0.5">
                      The answer was {currentQuestion.answer}. Moving on {isLast ? 'to your score' : 'to the next question'}…
                    </p>
                  </>
                ) : isCorrectAnswer ? (
                  <p className="font-bold">Correct! You earned a point.</p>
                ) : (
                  <>
                    <p className="font-bold">Not quite</p>
                    <p className="mt-0.5">The answer was {currentQuestion.answer}.</p>
                  </>
                )}
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="flex items-center justify-between gap-3 border-t-2 border-[#1f2a27] bg-[#f6f9f7] px-5 py-4 sm:px-8">
            <p className="text-sm text-[#1f2a27]/65">
              {isPaused
                ? 'Timer paused'
                : isAnswered
                  ? timedOut
                    ? 'Advancing automatically'
                    : 'Continue when you are ready'
                  : 'Choose an answer before time runs out'}
            </p>
            <button
              onClick={goNext}
              disabled={!isAnswered}
              className="cursor-pointer rounded-xl border-2 border-[#1f2a27] bg-[#f2b134] px-5 py-2.5 text-sm font-bold shadow-[3px_3px_0_0_#1f2a27] transition hover:bg-[#f6c05a] active:translate-x-[3px] active:translate-y-[3px] active:shadow-none disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#2a7f7a]"
            >
              {isLast ? 'See results' : 'Next question'}
            </button>
          </div>
        </main>
      </div>
    </Shell>
  );
}

export default App;
