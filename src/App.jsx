import { useCallback, useEffect, useMemo, useState } from 'react';
import './App.css';
import questions from './Quiz-Data/questions.js';

/*
  Optional but recommended: add this to your index.html <head> for the intended fonts.
  The UI falls back to system fonts if you skip it.

  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@400;500;600&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet" />
*/

const DEFAULT_TIME = 30;
const AUTO_ADVANCE_MS = 2200;
const getTime = (q) => q?.timer || DEFAULT_TIME;
const formatTime = (sec) => `00:${String(Math.max(sec, 0)).padStart(2, '0')}`;

const SANS = "'IBM Plex Sans', ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif";
const MONO = "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";

const focusRing =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3340d9] focus-visible:ring-offset-2 focus-visible:ring-offset-[#f4f5f7]';

const btnPrimary = `inline-flex cursor-pointer items-center justify-center rounded-lg bg-[#3340d9] px-5 py-2.5 text-sm font-medium text-white shadow-sm transition-colors hover:bg-[#2a35b8] active:bg-[#232d9e] disabled:cursor-not-allowed disabled:bg-[#d9dce3] disabled:text-[#8a93a3] disabled:shadow-none ${focusRing}`;
const btnSecondary = `inline-flex cursor-pointer items-center justify-center rounded-lg border border-[#d5d9e0] bg-white px-4 py-2 text-sm font-medium text-[#2a3040] transition-colors hover:bg-[#eef0f4] disabled:cursor-not-allowed disabled:opacity-50 ${focusRing}`;

function InlineText({ text }) {
  if (!text || !text.includes('`')) return text;
  return text.split(/(`[^`]+`)/g).map((part, i) =>
    part.startsWith('`') && part.endsWith('`') ? (
      <code
        key={i}
        style={{ fontFamily: MONO }}
        className="mx-0.5 rounded bg-[#e8eaf6] px-1.5 py-0.5 text-[0.85em] text-[#2a35b8]"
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
    <div className={`overflow-hidden rounded-lg bg-[#161a24] ${compact ? 'mt-3' : 'mt-5'}`}>
      {!compact && (
        <div className="flex items-center justify-between border-b border-white/10 px-4 py-2 text-xs text-[#98a2b8]">
          <span>{lang ? lang.toLowerCase() : 'snippet'}</span>
          <span>
            {lines.length} {lines.length === 1 ? 'line' : 'lines'}
          </span>
        </div>
      )}
      <pre
        style={{ fontFamily: MONO }}
        className={`overflow-x-auto text-[#dfe3ee] ${
          compact ? 'px-3 py-2.5 text-xs leading-5' : 'px-4 py-3.5 text-[13px] leading-6'
        }`}
      >
        <code className="table w-full">
          {lines.map((line, i) => (
            <div key={i} className="table-row">
              {!compact && (
                <span className="table-cell w-8 select-none pr-4 text-right text-[#5d667c]">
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

function TimerRing({ value, total, tone }) {
  const r = 15;
  const c = 2 * Math.PI * r;
  const pct = total > 0 ? Math.max(value, 0) / total : 0;
  const stroke = { critical: '#c23b3b', warning: '#c98a1a', normal: '#3340d9' }[tone];
  return (
    <div role="timer" aria-label={`${value} seconds left`} className="flex items-center gap-2">
      <svg width="36" height="36" viewBox="0 0 36 36" className="-rotate-90">
        <circle cx="18" cy="18" r={r} fill="none" stroke="#e3e6ec" strokeWidth="3" />
        <circle
          cx="18"
          cy="18"
          r={r}
          fill="none"
          stroke={stroke}
          strokeWidth="3"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - pct)}
          style={{ transition: 'stroke-dashoffset 1s linear, stroke 0.3s' }}
        />
      </svg>
      <span
        style={{ fontFamily: MONO, color: tone === 'normal' ? '#2a3040' : stroke }}
        className="w-[3.2rem] text-sm font-medium tabular-nums"
      >
        {formatTime(value)}
      </span>
    </div>
  );
}

function Shell({ children }) {
  return (
    <div
      style={{ fontFamily: SANS }}
      className="min-h-screen bg-[#f4f5f7] text-[#161a23] antialiased"
    >
      {children}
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

  const resetState = () => {
    setAnswers([]);
    setCurrentIdx(0);
    setTimer(getTime(questions[0]));
    setIsPaused(false);
    setFinished(false);
    setReviewFilter('all');
  };

  const startQuiz = () => {
    resetState();
    setStarted(true);
  };

  const goHome = () => {
    resetState();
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
      <Shell>
        <div className="flex min-h-screen items-center justify-center px-4">
          <div className="w-full max-w-md rounded-xl border border-[#e2e5ea] bg-white p-6">
            <p className="font-semibold">No questions loaded</p>
            <p className="mt-1 text-sm text-[#5d6675]">
              Add entries to{' '}
              <code style={{ fontFamily: MONO }} className="rounded bg-[#eef0f4] px-1.5 py-0.5 text-xs">
                src/Quiz-Data/questions.js
              </code>
              .
            </p>
          </div>
        </div>
      </Shell>
    );
  }

  /* ---------------------------- START SCREEN ---------------------------- */
  if (!started) {
    return (
      <Shell>
        <main className="mx-auto flex min-h-screen w-full max-w-5xl items-center px-5 py-10 sm:px-8">
          <div className="grid w-full gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:gap-16">
            <div>
              <h1 className="text-[2rem] font-semibold leading-[1.15] tracking-tight sm:text-5xl">
                Frontend and DSA quiz
              </h1>
              <p className="mt-4 max-w-md text-base leading-7 text-[#5d6675]">
                Read the question, pick an answer before the clock runs out, and review every
                response at the end. Answers lock as soon as you choose one.
              </p>

              <div className="mt-8 flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:gap-5">
                <button type="button" onClick={startQuiz} className={`${btnPrimary} px-7 py-3 text-base`}>
                  Start quiz
                </button>
                <span className="text-sm text-[#7a8394]">
                  Press{' '}
                  <kbd
                    style={{ fontFamily: MONO }}
                    className="rounded border border-[#d5d9e0] bg-white px-1.5 py-0.5 text-xs text-[#2a3040]"
                  >
                    Enter
                  </kbd>{' '}
                  to move on after answering
                </span>
              </div>
            </div>

            <div className="rounded-2xl border border-[#e2e5ea] bg-white p-6 sm:p-7">
              <dl className="grid grid-cols-3 gap-4 border-b border-[#eceef2] pb-5">
                <div>
                  <dd className="text-2xl font-semibold tabular-nums">{total}</dd>
                  <dt className="mt-0.5 text-sm text-[#7a8394]">Questions</dt>
                </div>
                <div>
                  <dd className="text-2xl font-semibold tabular-nums">{timerSummary}</dd>
                  <dt className="mt-0.5 text-sm text-[#7a8394]">Per question</dt>
                </div>
                <div>
                  <dd className="text-2xl font-semibold">{categories.length || 1}</dd>
                  <dt className="mt-0.5 text-sm text-[#7a8394]">Topics</dt>
                </div>
              </dl>

              {categories.length > 0 && (
                <div className="mt-5 flex flex-wrap gap-2">
                  {categories.map((cat) => (
                    <span
                      key={cat}
                      className="rounded-full bg-[#eef0f4] px-3 py-1 text-sm text-[#2a3040]"
                    >
                      {cat}
                    </span>
                  ))}
                </div>
              )}

              <p className="mt-5 text-sm leading-6 text-[#7a8394]">
                Answer with the mouse, or press 1–4 / A–D on your keyboard.
              </p>
            </div>
          </div>
        </main>
      </Shell>
    );
  }

  /* ------------------------------ RESULTS ------------------------------ */
  if (finished) {
    const percent = Math.round((score / total) * 100);
    const skipped = answers.filter((a) => a && a.selected === null).length;
    const wrong = total - score - skipped;

    const reviewItems = questions
      .map((q, i) => {
        const selected = answers[i] ? answers[i].selected : null;
        const status = selected === q.answer ? 'correct' : selected === null ? 'skipped' : 'wrong';
        return { q, i, selected, status };
      })
      .filter((item) => reviewFilter === 'all' || item.status === reviewFilter);

    const verdict =
      percent >= 80 ? 'Strong result.' : percent >= 50 ? 'Solid start.' : 'Worth another pass.';

    const stats = [
      { label: 'Correct', value: score, bar: 'bg-[#1a7f4b]' },
      { label: 'Wrong', value: wrong, bar: 'bg-[#c23b3b]' },
      { label: 'Timed out', value: skipped, bar: 'bg-[#c98a1a]' },
    ];

    const statusStyle = {
      correct: { label: 'Correct', pill: 'bg-[#e4f4ec] text-[#14683d]', edge: 'border-l-[#1a7f4b]' },
      wrong: { label: 'Wrong', pill: 'bg-[#fbe8e8] text-[#a42f2f]', edge: 'border-l-[#c23b3b]' },
      skipped: { label: 'Timed out', pill: 'bg-[#fbf0dc] text-[#8a5d0d]', edge: 'border-l-[#c98a1a]' },
    };

    return (
      <Shell>
        <main className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6 sm:py-14">
          <section className="rounded-2xl border border-[#e2e5ea] bg-white p-6 sm:p-8">
            <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <p className="text-sm text-[#7a8394]">{verdict}</p>
                <p className="mt-1 flex items-baseline gap-3">
                  <span className="text-5xl font-semibold tabular-nums tracking-tight">
                    {score}
                    <span className="text-[#a3abb9]">/{total}</span>
                  </span>
                  <span className="text-lg text-[#5d6675]">{percent}%</span>
                </p>
              </div>
              <div className="flex gap-2.5">
                <button type="button" onClick={goHome} className={btnSecondary}>
                  Home
                </button>
                <button type="button" onClick={startQuiz} className={btnPrimary}>
                  Retry quiz
                </button>
              </div>
            </div>

            <div className="mt-7 grid grid-cols-3 gap-3 sm:gap-4">
              {stats.map((s) => (
                <div key={s.label}>
                  <div className={`h-1 rounded-full ${s.bar}`} />
                  <p className="mt-2.5 text-xl font-semibold tabular-nums">{s.value}</p>
                  <p className="text-sm text-[#7a8394]">{s.label}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="mt-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <h2 className="text-lg font-semibold">Review answers</h2>
              <div className="-mx-1 flex gap-1 overflow-x-auto px-1 pb-1">
                {[
                  ['all', `All ${total}`],
                  ['correct', `Correct ${score}`],
                  ['wrong', `Wrong ${wrong}`],
                  ['skipped', `Timed out ${skipped}`],
                ].map(([key, label]) => (
                  <button
                    type="button"
                    key={key}
                    onClick={() => setReviewFilter(key)}
                    aria-pressed={reviewFilter === key}
                    className={`shrink-0 cursor-pointer rounded-full px-3.5 py-1.5 text-sm transition-colors ${focusRing} ${
                      reviewFilter === key
                        ? 'bg-[#161a23] font-medium text-white'
                        : 'text-[#5d6675] hover:bg-[#e6e8ee]'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {reviewItems.length === 0 ? (
              <p className="mt-4 rounded-xl border border-dashed border-[#d5d9e0] px-5 py-10 text-center text-sm text-[#7a8394]">
                No questions match this filter. Try another one.
              </p>
            ) : (
              <ul className="mt-4 space-y-3">
                {reviewItems.map(({ q, i, selected, status }) => {
                  const st = statusStyle[status];
                  return (
                    <li
                      key={q.id ?? i}
                      className={`rounded-xl border border-l-4 border-[#e2e5ea] bg-white p-4 sm:p-5 ${st.edge}`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <p className="text-[15px] font-medium leading-6">
                          <span className="mr-2 text-[#a3abb9]">{i + 1}.</span>
                          <InlineText text={q.question} />
                        </p>
                        <span
                          className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium ${st.pill}`}
                        >
                          {st.label}
                        </span>
                      </div>

                      <CodeBlock code={q.code} lang={q.category} compact />

                      <dl className="mt-3 space-y-1 text-sm">
                        {status !== 'correct' && (
                          <div className="flex gap-2">
                            <dt className="w-24 shrink-0 text-[#7a8394]">Your answer</dt>
                            <dd
                              style={{ fontFamily: MONO }}
                              className={`min-w-0 break-words text-[13px] ${
                                selected === null ? 'text-[#8a5d0d]' : 'text-[#a42f2f]'
                              }`}
                            >
                              {selected === null ? 'No answer' : selected}
                            </dd>
                          </div>
                        )}
                        <div className="flex gap-2">
                          <dt className="w-24 shrink-0 text-[#7a8394]">Correct</dt>
                          <dd
                            style={{ fontFamily: MONO }}
                            className="min-w-0 break-words text-[13px] text-[#14683d]"
                          >
                            {q.answer}
                          </dd>
                        </div>
                      </dl>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </main>
      </Shell>
    );
  }

  /* ------------------------------- QUIZ -------------------------------- */
  const isCritical = timer <= 5;
  const isWarning = timer > 5 && timer <= 10;
  const timerTone = isCritical ? 'critical' : isWarning ? 'warning' : 'normal';
  const isCorrectAnswer = isAnswered && answer.selected === currentQuestion.answer;
  const hasCode = Boolean(currentQuestion.code && currentQuestion.code.trim());

  return (
    <Shell>
      <div className="flex min-h-screen flex-col">
        {/* Top bar */}
        <header className="sticky top-0 z-30 border-b border-[#e2e5ea] bg-white/90 backdrop-blur">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
            <div className="flex min-w-0 items-center gap-3">
              <button type="button" onClick={goHome} className={`${btnSecondary} px-3 py-1.5`}>
                Exit
              </button>
              <div className="min-w-0 leading-tight">
                <p className="text-sm font-medium tabular-nums">
                  Question {currentIdx + 1} <span className="text-[#a3abb9]">of {total}</span>
                </p>
                {currentQuestion.category && (
                  <p className="truncate text-xs text-[#7a8394]">{currentQuestion.category}</p>
                )}
              </div>
            </div>

            <div className="flex items-center gap-3 sm:gap-5">
              <span className="hidden text-sm text-[#5d6675] sm:inline">
                Score <strong className="font-semibold text-[#161a23] tabular-nums">{score}</strong>
              </span>
              <TimerRing value={timer} total={totalTime} tone={timerTone} />
              <button
                type="button"
                onClick={() => setIsPaused((p) => !p)}
                disabled={isAnswered}
                className={`${btnSecondary} px-3 py-1.5`}
              >
                {isPaused ? 'Resume' : 'Pause'}
              </button>
            </div>
          </div>

          {/* Progress segments */}
          <div className="mx-auto flex max-w-6xl gap-1 px-4 pb-2 sm:px-6" aria-label="Quiz progress">
            {questions.map((_, i) => {
              const past = answers[i];
              let bar = 'bg-[#e3e6ec]';
              if (past !== undefined) {
                bar =
                  past.selected === questions[i].answer
                    ? 'bg-[#1a7f4b]'
                    : past.selected === null
                      ? 'bg-[#c98a1a]'
                      : 'bg-[#c23b3b]';
              } else if (i === currentIdx) {
                bar = 'bg-[#3340d9]';
              }
              return <span key={i} className={`h-1 flex-1 rounded-full transition-colors ${bar}`} />;
            })}
          </div>
        </header>

        {/* Content */}
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-10">
          <div
            className={`relative grid gap-5 lg:gap-8 ${
              hasCode || currentQuestion.image
                ? 'lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]'
                : 'mx-auto max-w-2xl'
            }`}
          >
            {/* Pause overlay */}
            {isPaused && !isAnswered && (
              <div className="absolute inset-0 z-20 flex flex-col items-center justify-center rounded-2xl bg-[#f4f5f7]/95 p-6 text-center backdrop-blur-sm">
                <p className="text-lg font-semibold">Quiz paused</p>
                <p className="mt-1 text-sm text-[#5d6675]">
                  The timer is stopped at{' '}
                  <span style={{ fontFamily: MONO }}>{formatTime(timer)}</span>.
                </p>
                <button type="button" onClick={() => setIsPaused(false)} className={`${btnPrimary} mt-5`}>
                  Resume
                </button>
              </div>
            )}

            {/* Question pane */}
            <section className="min-w-0 rounded-2xl border border-[#e2e5ea] bg-white p-5 sm:p-7">
              <h1 className="text-lg font-semibold leading-snug sm:text-[1.4rem] sm:leading-8">
                <InlineText text={currentQuestion.question} />
              </h1>

              <CodeBlock code={currentQuestion.code} lang={currentQuestion.category} />

              {currentQuestion.image && (
                <div className="mt-5 flex justify-center overflow-hidden rounded-lg border border-[#e2e5ea] bg-[#fafbfc] p-3">
                  <img
                    src={currentQuestion.image}
                    alt={`Question ${currentIdx + 1} visual`}
                    className="max-h-64 w-auto max-w-full object-contain"
                  />
                </div>
              )}
            </section>

            {/* Answer pane */}
            <section className="min-w-0">
              <div className="space-y-2.5" role="group" aria-label="Answer options">
                {currentQuestion.options.map((option, index) => {
                  const letter = String.fromCharCode(65 + index);
                  const isSelected = answer?.selected === option;
                  const isCorrect = option === currentQuestion.answer;

                  let rowStyle =
                    'border-[#dfe2e8] bg-white text-[#161a23] hover:border-[#3340d9]/50 hover:bg-[#f7f8fe]';
                  let keyStyle = 'bg-[#eef0f4] text-[#5d6675]';

                  if (isAnswered && isCorrect) {
                    rowStyle = 'border-[#1a7f4b] bg-[#eaf6f0] text-[#161a23]';
                    keyStyle = 'bg-[#1a7f4b] text-white';
                  } else if (isAnswered && isSelected) {
                    rowStyle = 'border-[#c23b3b] bg-[#fcefef] text-[#161a23]';
                    keyStyle = 'bg-[#c23b3b] text-white';
                  } else if (isAnswered) {
                    rowStyle = 'border-[#e8eaee] bg-[#f8f9fa] text-[#9aa2b1]';
                    keyStyle = 'bg-[#eef0f4] text-[#b4bbc8]';
                  }

                  return (
                    <button
                      type="button"
                      key={index}
                      disabled={isAnswered}
                      onClick={() => record(option)}
                      className={`flex w-full cursor-pointer items-start gap-3.5 rounded-xl border px-4 py-3.5 text-left transition-colors disabled:cursor-default ${focusRing} ${rowStyle}`}
                    >
                      <span
                        style={{ fontFamily: MONO }}
                        className={`mt-px flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-xs font-medium ${keyStyle}`}
                      >
                        {letter}
                      </span>
                      <span
                        style={{ fontFamily: MONO }}
                        className="min-w-0 flex-1 break-words text-[13px] leading-6 sm:text-sm"
                      >
                        {option}
                      </span>
                      {isAnswered && isCorrect && (
                        <span aria-label="Correct answer" className="text-sm font-semibold text-[#1a7f4b]">
                          ✓
                        </span>
                      )}
                      {isAnswered && isSelected && !isCorrect && (
                        <span aria-label="Your answer" className="text-sm font-semibold text-[#c23b3b]">
                          ✕
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Feedback and next */}
              <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div role="status" className="min-h-[1.5rem] text-sm">
                  {!isAnswered ? (
                    <span className="text-[#7a8394]">Choose an option, or press 1–4 / A–D.</span>
                  ) : timedOut ? (
                    <span className="text-[#8a5d0d]">
                      Time is up. The answer is{' '}
                      <strong style={{ fontFamily: MONO }} className="text-[13px] font-medium">
                        {currentQuestion.answer}
                      </strong>
                      .
                    </span>
                  ) : isCorrectAnswer ? (
                    <span className="font-medium text-[#14683d]">Correct.</span>
                  ) : (
                    <span className="text-[#a42f2f]">
                      Not quite. The answer is{' '}
                      <strong style={{ fontFamily: MONO }} className="text-[13px] font-medium">
                        {currentQuestion.answer}
                      </strong>
                      .
                    </span>
                  )}
                </div>

                <button
                  type="button"
                  onClick={goNext}
                  disabled={!isAnswered}
                  className={`${btnPrimary} w-full sm:w-auto`}
                >
                  {isLast ? 'See results' : 'Next question'}
                </button>
              </div>
            </section>
          </div>
        </main>
      </div>
    </Shell>
  );
}

export default App;
