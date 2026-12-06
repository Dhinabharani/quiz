import { useCallback, useEffect, useMemo, useState } from 'react';
import './App.css';
import questions from './Quiz-Data/questions.js';

const DEFAULT_TIME = 30;
const AUTO_ADVANCE_MS = 2200;
const getTime = (q) => q?.timer || DEFAULT_TIME;

const formatTime = (sec) => `00:${String(Math.max(sec, 0)).padStart(2, '0')}`;

function InlineText({ text }) {
  if (!text || !text.includes('`')) return text;
  return text.split(/(`[^`]+`)/g).map((part, i) =>
    part.startsWith('`') && part.endsWith('`') ? (
      <code
        key={i}
        className="mx-0.5 rounded border border-zinc-700/80 bg-zinc-800/80 px-1.5 py-0.5 font-mono text-[0.85em] text-zinc-100"
      >
        {part.slice(1, -1)}
      </code>
    ) : (
      part
    )
  );
}

function CodeBlock({ code, lang, compact = false }) {
  if (!code || !code.trim()) return null;
  const lines = code.replace(/\n$/, '').split('\n');

  return (
    <div
      className={`overflow-hidden rounded-lg border border-zinc-800 bg-[#09090b] ${
        compact ? 'mt-3' : 'mt-4'
      }`}
    >
      {!compact && (
        <div className="flex items-center justify-between border-b border-zinc-800/90 bg-zinc-900/60 px-3.5 py-1.5">
          <span className="font-mono text-[11px] text-zinc-400">
            {lang ? lang.toLowerCase() : 'snippet'}
          </span>
          <span className="font-mono text-[11px] text-zinc-600">
            {lines.length} {lines.length === 1 ? 'line' : 'lines'}
          </span>
        </div>
      )}

      <pre
        className={`overflow-x-auto font-mono text-zinc-200 ${
          compact ? 'px-3 py-2.5 text-xs leading-5' : 'px-3.5 py-3 text-[13px] leading-6'
        }`}
      >
        <code className="table w-full">
          {lines.map((line, i) => (
            <div key={i} className="table-row">
              {!compact && (
                <span className="table-cell w-7 select-none pr-3 text-right text-zinc-600">
                  {i + 1}
                </span>
              )}
              <span className="table-cell whitespace-pre">{line || ' '}</span>
            </div>
          ))}
        </code>
      </pre>
    </div>
  );
}

function App() {
  const [started, setStarted] = useState(false);
  const [currentIdx, setCurrentIdx] = useState(0);
  // answers[i] = { selected: string | null } (null => timed out)
  const [answers, setAnswers] = useState([]);
  const [timer, setTimer] = useState(getTime(questions[0]));
  const [isPaused, setIsPaused] = useState(false);
  const [finished, setFinished] = useState(false);
  const [reviewFilter, setReviewFilter] = useState('all');

  const total = questions.length;
  const currentQuestion = questions[currentIdx];
  const totalTime = getTime(currentQuestion);
  const answer = answers[currentIdx];
  const isAnswered = answer !== undefined;
  const timedOut = isAnswered && answer.selected === null;
  const isLast = currentIdx === total - 1;

  const categories = useMemo(
    () => [...new Set(questions.map((q) => q.category).filter(Boolean))],
    []
  );

  const timerSummary = useMemo(() => {
    if (!total) return `${DEFAULT_TIME}s`;
    const times = questions.map(getTime);
    const min = Math.min(...times);
    const max = Math.max(...times);
    return min === max ? `${min}s` : `${min}–${max}s`;
  }, [total]);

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
        if (prev[currentIdx] !== undefined) return prev;
        const next = [...prev];
        next[currentIdx] = { selected };
        return next;
      });
    },
    [currentIdx]
  );

  const goNext = useCallback(() => {
    if (currentIdx >= total - 1) {
      setFinished(true);
      return;
    }
    const nextIdx = currentIdx + 1;
    setCurrentIdx(nextIdx);
    setTimer(getTime(questions[nextIdx]));
    setIsPaused(false);
  }, [currentIdx, total]);

  const startQuiz = () => {
    setAnswers([]);
    setCurrentIdx(0);
    setTimer(getTime(questions[0]));
    setIsPaused(false);
    setFinished(false);
    setReviewFilter('all');
    setStarted(true);
  };

  const goHome = () => {
    setAnswers([]);
    setCurrentIdx(0);
    setTimer(getTime(questions[0]));
    setIsPaused(false);
    setFinished(false);
    setReviewFilter('all');
    setStarted(false);
  };

  useEffect(() => {
    if (!started || finished || isAnswered || isPaused) return;
    if (timer <= 0) {
      record(null);
      return;
    }
    const id = setTimeout(() => setTimer((t) => t - 1), 1000);
    return () => clearTimeout(id);
  }, [started, timer, isPaused, isAnswered, finished, record]);

  useEffect(() => {
    if (!started || finished || !timedOut) return;
    const id = setTimeout(goNext, AUTO_ADVANCE_MS);
    return () => clearTimeout(id);
  }, [started, timedOut, finished, goNext]);

  useEffect(() => {
    if (!started || finished || !currentQuestion) return;
    const onKeyDown = (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === 'Enter' && isAnswered) {
        e.preventDefault();
        goNext();
        return;
      }
      if (isPaused || isAnswered) return;

      const idxNum = Number(e.key) - 1;
      if (idxNum >= 0 && idxNum < currentQuestion.options.length) {
        record(currentQuestion.options[idxNum]);
        return;
      }

      const lower = e.key.toLowerCase();
      if (lower.length === 1 && lower >= 'a' && lower <= 'z') {
        const letterIdx = lower.charCodeAt(0) - 97;
        if (letterIdx >= 0 && letterIdx < currentQuestion.options.length) {
          record(currentQuestion.options[letterIdx]);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [started, finished, currentQuestion, isAnswered, isPaused, record, goNext]);

  if (!total) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0c0c0e] px-4 text-zinc-100 antialiased">
        <div className="w-full max-w-md rounded-xl border border-zinc-800 bg-[#121215] p-6">
          <p className="font-mono text-sm font-semibold text-zinc-100">No questions loaded</p>
          <p className="mt-1 text-sm text-zinc-400">
            Add entries to <code className="font-mono text-zinc-300">src/Quiz-Data/questions.js</code>.
          </p>
        </div>
      </div>
    );
  }

  /* ---------------------------- START SCREEN ---------------------------- */
  if (!started) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0c0c0e] px-4 py-10 text-zinc-100 antialiased">
        <div className="w-full max-w-xl rounded-xl border border-zinc-800 bg-[#121215]">
          <div className="border-b border-zinc-800 px-6 py-5 sm:px-7">
            <p className="font-mono text-xs text-zinc-500">technical-quiz / v1</p>
            <h1 className="mt-2 text-2xl font-semibold tracking-tight text-zinc-50 sm:text-3xl">
              Frontend &amp; DSA Quiz
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-zinc-400">
              {total} timed multiple-choice questions. Answers lock on selection, and timed-out questions move on automatically.
            </p>
          </div>

          <div className="divide-y divide-zinc-800/80 px-6 sm:px-7">
            <dl className="grid grid-cols-3 gap-4 py-4">
              <div>
                <dt className="text-xs text-zinc-500">Questions</dt>
                <dd className="mt-0.5 font-mono text-base font-semibold text-zinc-100">{total}</dd>
              </div>
              <div>
                <dt className="text-xs text-zinc-500">Time / Q</dt>
                <dd className="mt-0.5 font-mono text-base font-semibold text-zinc-100">{timerSummary}</dd>
              </div>
              <div>
                <dt className="text-xs text-zinc-500">Controls</dt>
                <dd className="mt-0.5 font-mono text-base font-semibold text-zinc-100">1–4 / A–D</dd>
              </div>
            </dl>

            {categories.length > 0 && (
              <div className="py-4">
                <p className="text-xs text-zinc-500">Topics</p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {categories.map((cat) => (
                    <span
                      key={cat}
                      className="rounded-md border border-zinc-800 bg-zinc-900 px-2.5 py-1 font-mono text-xs text-zinc-300"
                    >
                      {cat}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="flex flex-col gap-3 border-t border-zinc-800 bg-zinc-900/40 px-6 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-7">
            <span className="text-xs text-zinc-500">
              Press <kbd className="rounded border border-zinc-700 bg-zinc-800 px-1.5 py-0.5 font-mono text-[11px] text-zinc-300">Enter</kbd> after answering to advance
            </span>
            <button
              type="button"
              onClick={startQuiz}
              className="cursor-pointer rounded-lg bg-zinc-100 px-5 py-2.5 text-sm font-semibold text-zinc-950 transition hover:bg-white active:bg-zinc-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400"
            >
              Start Quiz
            </button>
          </div>
        </div>
      </div>
    );
  }

  /* ------------------------------ RESULTS ------------------------------ */
  if (finished) {
    const percent = Math.round((score / total) * 100);
    const skipped = answers.filter((a) => a && a.selected === null).length;
    const wrong = total - score - skipped;

    const correctPct = (score / total) * 100;
    const wrongPct = (wrong / total) * 100;
    const skippedPct = (skipped / total) * 100;

    const reviewItems = questions
      .map((q, i) => {
        const selected = answers[i] ? answers[i].selected : null;
        const status = selected === q.answer ? 'correct' : selected === null ? 'skipped' : 'wrong';
        return { q, i, selected, status };
      })
      .filter((item) => reviewFilter === 'all' || item.status === reviewFilter);

    return (
      <div className="min-h-screen bg-[#0c0c0e] px-4 py-8 text-zinc-100 antialiased sm:py-12">
        <div className="mx-auto w-full max-w-3xl space-y-6">
          {/* Summary */}
          <section className="rounded-xl border border-zinc-800 bg-[#121215] p-6">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="font-mono text-xs text-zinc-500">RESULT SUMMARY</p>
                <div className="mt-1 flex items-baseline gap-3">
                  <span className="font-mono text-4xl font-bold tracking-tight text-zinc-50">
                    {score}/{total}
                  </span>
                  <span className="font-mono text-lg text-zinc-400">{percent}%</span>
                </div>
              </div>

              <div className="flex gap-2.5">
                <button
                  type="button"
                  onClick={goHome}
                  className="cursor-pointer rounded-lg border border-zinc-700 bg-zinc-900 px-4 py-2 text-sm font-medium text-zinc-200 transition hover:border-zinc-600 hover:bg-zinc-800"
                >
                  Home
                </button>
                <button
                  type="button"
                  onClick={startQuiz}
                  className="cursor-pointer rounded-lg bg-zinc-100 px-4 py-2 text-sm font-semibold text-zinc-950 transition hover:bg-white"
                >
                  Retry Quiz
                </button>
              </div>
            </div>

            {/* Proportional bar */}
            <div className="mt-5 flex h-2 overflow-hidden rounded-full bg-zinc-800">
              {correctPct > 0 && <div className="bg-emerald-500" style={{ width: `${correctPct}%` }} />}
              {wrongPct > 0 && <div className="bg-red-500" style={{ width: `${wrongPct}%` }} />}
              {skippedPct > 0 && <div className="bg-amber-500" style={{ width: `${skippedPct}%` }} />}
            </div>

            <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 font-mono text-xs text-zinc-400">
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                {score} correct
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-red-500" />
                {wrong} wrong
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-amber-500" />
                {skipped} timed out
              </span>
            </div>
          </section>

          {/* Breakdown */}
          <section className="overflow-hidden rounded-xl border border-zinc-800 bg-[#121215]">
            <div className="flex flex-col gap-3 border-b border-zinc-800 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
              <h2 className="text-sm font-semibold text-zinc-100">Review</h2>
              <div className="flex flex-wrap gap-1.5">
                {[
                  ['all', `All (${total})`],
                  ['correct', `Correct (${score})`],
                  ['wrong', `Wrong (${wrong})`],
                  ['skipped', `Timed out (${skipped})`],
                ].map(([key, label]) => (
                  <button
                    type="button"
                    key={key}
                    onClick={() => setReviewFilter(key)}
                    className={`cursor-pointer rounded-md px-2.5 py-1 font-mono text-xs transition ${
                      reviewFilter === key
                        ? 'bg-zinc-100 font-semibold text-zinc-950'
                        : 'border border-zinc-800 bg-zinc-900 text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {reviewItems.length === 0 ? (
              <p className="px-5 py-10 text-center text-sm text-zinc-500">
                No questions match this filter.
              </p>
            ) : (
              <ul className="divide-y divide-zinc-800/80">
                {reviewItems.map(({ q, i, selected, status }) => {
                  const statusBadge = {
                    correct: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400',
                    wrong: 'border-red-500/30 bg-red-500/10 text-red-400',
                    skipped: 'border-amber-500/30 bg-amber-500/10 text-amber-400',
                  }[status];

                  const statusLabel = {
                    correct: 'PASS',
                    wrong: 'FAIL',
                    skipped: 'TIMEOUT',
                  }[status];

                  return (
                    <li key={q.id ?? i} className="px-5 py-4">
                      <div className="flex items-start justify-between gap-3">
                        <p className="text-sm font-medium leading-snug text-zinc-100">
                          <span className="mr-2 font-mono text-xs text-zinc-500">
                            #{String(i + 1).padStart(2, '0')}
                          </span>
                          <InlineText text={q.question} />
                        </p>
                        <span
                          className={`shrink-0 rounded border px-2 py-0.5 font-mono text-[10px] font-semibold ${statusBadge}`}
                        >
                          {statusLabel}
                        </span>
                      </div>

                      <CodeBlock code={q.code} lang={q.category} compact />

                      <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 font-mono text-xs text-zinc-400">
                        {status === 'correct' ? (
                          <span>
                            answer: <span className="text-emerald-400">{q.answer}</span>
                          </span>
                        ) : (
                          <>
                            <span>
                              yours:{' '}
                              <span className={selected === null ? 'text-amber-400' : 'text-red-400'}>
                                {selected === null ? 'none' : selected}
                              </span>
                            </span>
                            <span>
                              expected: <span className="text-emerald-400">{q.answer}</span>
                            </span>
                          </>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </div>
      </div>
    );
  }

  /* ------------------------------- QUIZ -------------------------------- */
  const timerPercent = totalTime > 0 ? (timer / totalTime) * 100 : 0;
  const isCritical = timer <= 5;
  const isWarning = timer > 5 && timer <= 10;
  const isCorrectAnswer = isAnswered && answer.selected === currentQuestion.answer;

  const timerBarColor = isCritical
    ? 'bg-red-500'
    : isWarning
      ? 'bg-amber-400'
      : 'bg-zinc-200';

  const timerTextColor = isCritical
    ? 'border-red-500/40 bg-red-500/10 text-red-400'
    : isWarning
      ? 'border-amber-500/40 bg-amber-500/10 text-amber-300'
      : 'border-zinc-800 bg-zinc-900 text-zinc-200';

  return (
    <div className="flex min-h-screen flex-col bg-[#0c0c0e] text-zinc-100 antialiased">
      {/* Top Bar */}
      <header className="border-b border-zinc-800/90 bg-[#101013]">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={goHome}
              className="cursor-pointer rounded-md border border-zinc-800 bg-zinc-900 px-2.5 py-1.5 text-xs font-medium text-zinc-300 transition hover:border-zinc-700 hover:text-zinc-100"
            >
              ← Exit
            </button>
            <span className="font-mono text-xs text-zinc-400">
              <strong className="text-zinc-100">{currentIdx + 1}</strong> / {total}
            </span>
            {currentQuestion.category && (
              <span className="hidden rounded border border-zinc-800 bg-zinc-900 px-2 py-0.5 font-mono text-[11px] text-zinc-400 sm:inline-block">
                {currentQuestion.category}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2.5">
            <span className="font-mono text-xs text-zinc-400">
              score <strong className="text-zinc-100">{score}</strong>
            </span>

            <span
              role="timer"
              className={`rounded-md border px-2.5 py-1 font-mono text-xs font-semibold tabular-nums ${timerTextColor}`}
            >
              {formatTime(timer)}
            </span>

            <button
              type="button"
              onClick={() => setIsPaused((p) => !p)}
              disabled={isAnswered}
              className="cursor-pointer rounded-md border border-zinc-800 bg-zinc-900 px-2.5 py-1 text-xs font-medium text-zinc-300 transition hover:border-zinc-700 hover:text-zinc-100 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {isPaused ? 'Resume' : 'Pause'}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center px-4 py-6 sm:py-10">
        <div className="relative overflow-hidden rounded-xl border border-zinc-800 bg-[#121215]">
          {/* Timer progress hairline */}
          <div className="h-0.5 w-full bg-zinc-800">
            <div
              className={`h-full transition-[width] duration-1000 linear ${timerBarColor}`}
              style={{ width: `${timerPercent}%` }}
            />
          </div>

          {/* Pause Overlay */}
          {isPaused && !isAnswered && (
            <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-[#0c0c0e]/95 p-6 text-center">
              <p className="font-mono text-xs text-zinc-500">PAUSED</p>
              <p className="mt-1 text-base font-medium text-zinc-200">
                Timer stopped at <span className="font-mono">{formatTime(timer)}</span>
              </p>
              <button
                type="button"
                onClick={() => setIsPaused(false)}
                className="mt-5 cursor-pointer rounded-lg bg-zinc-100 px-5 py-2 text-sm font-semibold text-zinc-950 transition hover:bg-white"
              >
                Resume
              </button>
            </div>
          )}

          {/* Question Body */}
          <div className="p-5 sm:p-7">
            <div className="flex items-center justify-between gap-2 sm:hidden">
              {currentQuestion.category && (
                <span className="mb-2 inline-block rounded border border-zinc-800 bg-zinc-900 px-2 py-0.5 font-mono text-[11px] text-zinc-400">
                  {currentQuestion.category}
                </span>
              )}
            </div>

            <h1 className="text-base font-semibold leading-snug text-zinc-50 sm:text-xl">
              <InlineText text={currentQuestion.question} />
            </h1>

            <CodeBlock code={currentQuestion.code} lang={currentQuestion.category} />

            {currentQuestion.image && (
              <div className="mt-4 flex justify-center overflow-hidden rounded-lg border border-zinc-800 bg-[#09090b] p-3">
                <img
                  src={currentQuestion.image}
                  alt={`Question ${currentIdx + 1} visual`}
                  className="max-h-64 w-auto object-contain"
                />
              </div>
            )}

            {/* Options */}
            <div
              className="mt-6 space-y-2.5"
              role="group"
              aria-label="Answer options"
            >
              {currentQuestion.options.map((option, index) => {
                const letter = String.fromCharCode(65 + index);
                const isSelected = answer?.selected === option;
                const isCorrect = option === currentQuestion.answer;

                let rowStyle =
                  'border-zinc-800 bg-zinc-900/40 text-zinc-200 hover:border-zinc-600 hover:bg-zinc-800/60';
                let keyStyle = 'border-zinc-700 bg-zinc-800 text-zinc-400';

                if (isAnswered && isCorrect) {
                  rowStyle = 'border-emerald-500/70 bg-emerald-500/10 text-zinc-50';
                  keyStyle = 'border-emerald-500 bg-emerald-500 text-zinc-950';
                } else if (isAnswered && isSelected) {
                  rowStyle = 'border-red-500/70 bg-red-500/10 text-zinc-50';
                  keyStyle = 'border-red-500 bg-red-500 text-white';
                } else if (isAnswered) {
                  rowStyle = 'border-zinc-800/60 bg-transparent text-zinc-500 opacity-50';
                  keyStyle = 'border-zinc-800 bg-zinc-900 text-zinc-600';
                }

                return (
                  <button
                    type="button"
                    key={index}
                    disabled={isAnswered}
                    onClick={() => record(option)}
                    className={`flex w-full cursor-pointer items-center gap-3.5 rounded-lg border px-3.5 py-3 text-left transition disabled:cursor-default focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400 ${rowStyle}`}
                  >
                    <span
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded border font-mono text-xs font-semibold ${keyStyle}`}
                    >
                      {letter}
                    </span>
                    <span className="flex-1 font-mono text-xs leading-snug sm:text-sm">
                      {option}
                    </span>
                    {isAnswered && isCorrect && (
                      <span className="font-mono text-xs font-semibold text-emerald-400">
                        ✓
                      </span>
                    )}
                    {isAnswered && isSelected && !isCorrect && (
                      <span className="font-mono text-xs font-semibold text-red-400">
                        ✕
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Footer Bar */}
          <div className="flex flex-col gap-3 border-t border-zinc-800 bg-zinc-900/40 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-7">
            <div role="status" className="text-xs sm:text-sm">
              {!isAnswered ? (
                <span className="text-zinc-500">Pick an option or press 1–4 / A–D</span>
              ) : timedOut ? (
                <span className="text-amber-400">
                  Time&apos;s up — answer: <strong className="font-mono text-zinc-100">{currentQuestion.answer}</strong>
                </span>
              ) : isCorrectAnswer ? (
                <span className="text-emerald-400">Correct.</span>
              ) : (
                <span className="text-red-400">
                  Incorrect — expected <strong className="font-mono text-zinc-100">{currentQuestion.answer}</strong>
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={goNext}
              disabled={!isAnswered}
              className="cursor-pointer rounded-lg bg-zinc-100 px-4 py-2 text-sm font-semibold text-zinc-950 transition hover:bg-white disabled:cursor-not-allowed disabled:bg-zinc-800 disabled:text-zinc-500"
            >
              {isLast ? 'Finish →' : 'Next →'}
            </button>
          </div>
        </div>

        {/* Question progress dots */}
        <div className="mt-4 flex gap-1" aria-label="Quiz progress">
          {questions.map((_, i) => {
            const past = answers[i];
            let bar = 'bg-zinc-800';
            if (past !== undefined) {
              bar =
                past.selected === questions[i].answer
                  ? 'bg-emerald-500/80'
                  : past.selected === null
                    ? 'bg-amber-500/80'
                    : 'bg-red-500/80';
            } else if (i === currentIdx) {
              bar = 'bg-zinc-300';
            }
            return <span key={i} className={`h-1 flex-1 rounded-full ${bar}`} />;
          })}
        </div>
      </main>
    </div>
  );
}

export default App;
