import { useCallback, useEffect, useMemo, useState } from 'react';
import './App.css';
import questions from './Quiz-Data/questions.js';

const DEFAULT_TIME = 30;
const AUTO_ADVANCE_MS = 2200; // pause after "time's up" before moving on
const getTime = (q) => q?.timer || DEFAULT_TIME;

const css = `
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=JetBrains+Mono:wght@500;700&display=swap');

.qz-root {
  font-family: 'Plus Jakarta Sans', ui-sans-serif, system-ui, -apple-system, sans-serif;
}
.qz-mono {
  font-family: 'JetBrains Mono', ui-monospace, SFMono-Regular, monospace;
}
.qz-root ::selection {
  background: rgba(139, 92, 246, 0.35);
  color: #ffffff;
}
.qz-grid-bg {
  background-image: radial-gradient(rgba(255, 255, 255, 0.07) 1px, transparent 1px);
  background-size: 28px 28px;
}
@keyframes qzFadeUp {
  from {
    opacity: 0;
    transform: translateY(10px) scale(0.99);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}
.qz-animate-in {
  animation: qzFadeUp 0.32s cubic-bezier(0.16, 1, 0.3, 1) both;
}
`;

function renderQuestionText(text) {
  if (!text || !text.includes('`')) return text;
  return text.split(/(`[^`]+`)/g).map((part, idx) =>
    part.startsWith('`') && part.endsWith('`') ? (
      <code
        key={idx}
        className="qz-mono mx-0.5 rounded-md border border-white/10 bg-white/[0.07] px-1.5 py-0.5 text-[0.88em] font-medium text-indigo-200"
      >
        {part.slice(1, -1)}
      </code>
    ) : (
      part
    )
  );
}

function CodeBlock({ code, label, compact = false }) {
  if (!code || !code.trim()) return null;
  const lines = code.replace(/\n$/, '').split('\n');

  return (
    <div
      className={`overflow-hidden rounded-2xl border border-white/10 bg-[#0b0d17]/90 shadow-inner ${
        compact ? 'mt-3' : 'mt-4'
      }`}
    >
      {!compact && (
        <div className="flex items-center justify-between border-b border-white/[0.08] bg-white/[0.03] px-3.5 py-2">
          <div className="flex items-center gap-1.5" aria-hidden="true">
            <span className="h-2.5 w-2.5 rounded-full bg-rose-400/60" />
            <span className="h-2.5 w-2.5 rounded-full bg-amber-400/60" />
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/60" />
          </div>
          <span className="qz-mono text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
            {label || 'Code'}
          </span>
        </div>
      )}

      <pre
        className={`qz-mono overflow-x-auto text-left text-indigo-100/95 ${
          compact
            ? 'px-3.5 py-2.5 text-xs leading-relaxed'
            : 'px-4 py-3.5 text-xs leading-relaxed sm:text-sm sm:leading-6'
        }`}
      >
        <code className="table w-full">
          {lines.map((line, i) => (
            <div key={i} className="table-row">
              {!compact && (
                <span className="table-cell select-none pr-4 text-right text-zinc-600">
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

function Ring({ percent, color, trackColor = 'rgba(255,255,255,0.1)', size = 60, stroke = 5, children }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const offset = c * (1 - Math.min(Math.max(percent, 0), 100) / 100);

  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90" aria-hidden="true">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={trackColor} strokeWidth={stroke} />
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
          style={{ filter: `drop-shadow(0 0 6px ${color}66)` }}
          className="transition-[stroke-dashoffset,stroke] duration-700 ease-out"
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">{children}</div>
    </div>
  );
}

function Shell({ children }) {
  return (
    <div className="qz-root relative flex min-h-screen w-full flex-col items-center justify-center overflow-x-hidden bg-[#07080d] px-3.5 py-6 text-zinc-100 sm:px-6 sm:py-10">
      <style>{css}</style>

      {/* Ambient mesh backdrop */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden="true">
        <div className="qz-grid-bg absolute inset-0 opacity-60" />
        <div className="absolute -top-32 left-1/2 h-[28rem] w-[28rem] -translate-x-1/2 rounded-full bg-indigo-600/20 blur-[120px] sm:h-[36rem] sm:w-[36rem]" />
        <div className="absolute -bottom-32 -left-24 h-80 w-80 rounded-full bg-fuchsia-600/15 blur-[110px]" />
        <div className="absolute right-0 bottom-1/4 h-72 w-72 rounded-full bg-cyan-500/10 blur-[110px]" />
      </div>

      <div className="relative z-10 flex w-full flex-col items-center">{children}</div>
    </div>
  );
}

function App() {
  const [started, setStarted] = useState(false);
  const [currentidx, setCurrentidx] = useState(0);
  // answers[i] = { selected: string | null } (null => timed out)
  const [answers, setAnswers] = useState([]);
  const [timer, setTimer] = useState(getTime(questions[0]));
  const [isPaused, setIsPaused] = useState(false);
  const [finished, setFinished] = useState(false);
  const [reviewFilter, setReviewFilter] = useState('all');

  const total = questions.length;
  const currentQuestion = questions[currentidx];
  const totalTime = getTime(currentQuestion);
  const answer = answers[currentidx];
  const isAnswered = answer !== undefined;
  const timedOut = isAnswered && answer.selected === null;
  const isLast = currentidx === total - 1;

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

  const startQuiz = () => {
    setAnswers([]);
    setCurrentidx(0);
    setTimer(getTime(questions[0]));
    setIsPaused(false);
    setFinished(false);
    setReviewFilter('all');
    setStarted(true);
  };

  const goHome = () => {
    setAnswers([]);
    setCurrentidx(0);
    setTimer(getTime(questions[0]));
    setIsPaused(false);
    setFinished(false);
    setReviewFilter('all');
    setStarted(false);
  };

  // Countdown: only runs once started, stops when answered, paused or finished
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

  // Keyboard shortcuts during quiz (1-4 / A-D to answer, Enter for next)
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
        <div className="w-full max-w-md rounded-3xl border border-white/10 bg-white/[0.04] p-8 text-center backdrop-blur-2xl">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.06] text-zinc-300">
            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
            </svg>
          </div>
          <p className="mt-4 text-lg font-bold text-white">No questions found</p>
          <p className="mt-1 text-sm text-zinc-400">Add questions to Quiz-Data/questions.js to launch the quiz.</p>
        </div>
      </Shell>
    );
  }

  /* ---------------------------- START SCREEN ---------------------------- */
  if (!started) {
    return (
      <Shell>
        <div className="qz-animate-in w-full max-w-2xl">
          <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-white/[0.03] p-6 shadow-[0_24px_80px_-20px_rgba(0,0,0,0.75)] backdrop-blur-2xl sm:p-10">
            {/* Subtle top highlight line */}
            <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-indigo-400/50 to-transparent" />

            {/* Top badge */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="inline-flex items-center gap-2 rounded-full border border-indigo-400/25 bg-indigo-500/10 px-3.5 py-1 text-xs font-semibold tracking-wide text-indigo-300">
                <span className="h-1.5 w-1.5 rounded-full bg-indigo-400 shadow-[0_0_8px_#818cf8]" />
                INTERACTIVE CHALLENGE
              </span>
              <span className="qz-mono text-xs text-zinc-400">
                {total} {total === 1 ? 'QUESTION' : 'QUESTIONS'} READY
              </span>
            </div>

            {/* Hero heading */}
            <div className="mt-6">
              <h1 className="bg-gradient-to-b from-white via-white to-zinc-400 bg-clip-text text-3xl font-extrabold tracking-tight text-transparent sm:text-5xl sm:leading-[1.1]">
                Put your skills to the test.
              </h1>
              <p className="mt-3 max-w-lg text-sm leading-relaxed text-zinc-400 sm:text-base">
                Race the countdown on every question, get instant answer validation, and review your full breakdown when you finish.
              </p>
            </div>

            {/* Bento Stats */}
            <dl className="mt-7 grid grid-cols-3 gap-2.5 sm:gap-3.5">
              <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-3.5 sm:p-4">
                <dt className="text-[11px] font-medium uppercase tracking-wider text-zinc-400 sm:text-xs">Questions</dt>
                <dd className="qz-mono mt-1.5 text-xl font-bold text-white sm:text-2xl">{total}</dd>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-3.5 sm:p-4">
                <dt className="text-[11px] font-medium uppercase tracking-wider text-zinc-400 sm:text-xs">Timer</dt>
                <dd className="qz-mono mt-1.5 text-xl font-bold text-indigo-300 sm:text-2xl">{timerSummary}</dd>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-3.5 sm:p-4">
                <dt className="text-[11px] font-medium uppercase tracking-wider text-zinc-400 sm:text-xs">Scoring</dt>
                <dd className="qz-mono mt-1.5 text-xl font-bold text-emerald-400 sm:text-2xl">+1 pt</dd>
              </div>
            </dl>

            {/* Feature pills / rules */}
            <div className="mt-6 grid gap-2.5 sm:grid-cols-2">
              {[
                ['Instant feedback', 'Answers lock immediately with visual cues.'],
                ['Auto-advance', 'Timed-out questions reveal the answer & move on.'],
                ['Pause anytime', 'Freeze the countdown whenever you need a break.'],
                ['Keyboard ready', 'Use A–D or 1–4 keys and Enter for speed.'],
              ].map(([title, desc]) => (
                <div
                  key={title}
                  className="flex items-start gap-3 rounded-2xl border border-white/[0.06] bg-white/[0.02] p-3.5"
                >
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-indigo-500/20 text-indigo-300">
                    <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-zinc-100 sm:text-sm">{title}</p>
                    <p className="mt-0.5 text-xs leading-snug text-zinc-400">{desc}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* CTA */}
            <button
              type="button"
              onClick={startQuiz}
              className="group mt-8 flex w-full cursor-pointer items-center justify-center gap-2.5 rounded-2xl bg-gradient-to-r from-indigo-500 via-violet-500 to-fuchsia-500 px-6 py-4 text-sm font-bold text-white shadow-[0_12px_36px_-10px_rgba(139,92,246,0.7)] transition duration-200 hover:brightness-110 hover:shadow-[0_16px_44px_-8px_rgba(139,92,246,0.85)] active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#07080d] sm:text-base"
            >
              <span>Start Quiz</span>
              <svg
                className="h-5 w-5 transition-transform duration-200 group-hover:translate-x-1"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2.5}
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
              </svg>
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

    const tier =
      percent >= 90
        ? { label: 'Outstanding', sub: 'Near-perfect mastery across the board.', color: '#34d399', badge: 'border-emerald-400/30 bg-emerald-500/15 text-emerald-300' }
        : percent >= 70
          ? { label: 'Well Done', sub: 'Strong accuracy and solid command of the topic.', color: '#34d399', badge: 'border-emerald-400/30 bg-emerald-500/15 text-emerald-300' }
          : percent >= 40
            ? { label: 'Good Effort', sub: 'Solid foundation — review the misses below to level up.', color: '#fbbf24', badge: 'border-amber-400/30 bg-amber-500/15 text-amber-300' }
            : { label: 'Keep Practising', sub: 'Every attempt builds intuition. Check the answers below.', color: '#fb7185', badge: 'border-rose-400/30 bg-rose-500/15 text-rose-300' };

    const reviewItems = questions
      .map((q, i) => {
        const selected = answers[i] ? answers[i].selected : null;
        const status = selected === q.answer ? 'correct' : selected === null ? 'skipped' : 'wrong';
        return { q, i, selected, status };
      })
      .filter((item) => reviewFilter === 'all' || item.status === reviewFilter);

    return (
      <Shell>
        <div className="qz-animate-in w-full max-w-3xl space-y-5">
          {/* Bento Summary Card */}
          <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-white/[0.03] p-5 shadow-[0_24px_80px_-20px_rgba(0,0,0,0.75)] backdrop-blur-2xl sm:p-8">
            <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/25 to-transparent" />

            <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-center sm:text-left">
              <Ring percent={percent} color={tier.color} size={136} stroke={10}>
                <div className="text-center">
                  <p className="qz-mono text-3xl font-bold leading-none text-white">
                    {percent}
                    <span className="text-base text-zinc-400">%</span>
                  </p>
                  <p className="qz-mono mt-1 text-xs text-zinc-400">
                    {score}/{total}
                  </p>
                </div>
              </Ring>

              <div className="flex-1 text-center sm:text-left">
                <span className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${tier.badge}`}>
                  Quiz Completed
                </span>
                <h1 className="mt-2.5 text-2xl font-extrabold tracking-tight text-white sm:text-4xl">
                  {tier.label}
                </h1>
                <p className="mt-1.5 text-sm text-zinc-400 sm:text-base">{tier.sub}</p>
              </div>
            </div>

            {/* 3 Stat Tiles */}
            <dl className="mt-7 grid grid-cols-3 gap-2.5 sm:gap-3.5">
              <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/[0.07] p-3.5 text-center sm:p-4">
                <dd className="qz-mono text-2xl font-bold text-emerald-400 sm:text-3xl">{score}</dd>
                <dt className="mt-1 text-xs font-medium text-emerald-200/70">Correct</dt>
              </div>
              <div className="rounded-2xl border border-rose-500/20 bg-rose-500/[0.07] p-3.5 text-center sm:p-4">
                <dd className="qz-mono text-2xl font-bold text-rose-400 sm:text-3xl">{wrong}</dd>
                <dt className="mt-1 text-xs font-medium text-rose-200/70">Wrong</dt>
              </div>
              <div className="rounded-2xl border border-amber-500/20 bg-amber-500/[0.07] p-3.5 text-center sm:p-4">
                <dd className="qz-mono text-2xl font-bold text-amber-400 sm:text-3xl">{skipped}</dd>
                <dt className="mt-1 text-xs font-medium text-amber-200/70">Skipped</dt>
              </div>
            </dl>

            {/* Actions */}
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={startQuiz}
                className="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-indigo-500 via-violet-500 to-fuchsia-500 px-6 py-3.5 text-sm font-bold text-white shadow-[0_12px_32px_-10px_rgba(139,92,246,0.7)] transition hover:brightness-110 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 sm:text-base"
              >
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
                Play Again
              </button>
              <button
                type="button"
                onClick={goHome}
                className="flex cursor-pointer items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/[0.04] px-6 py-3.5 text-sm font-semibold text-zinc-200 transition hover:border-white/20 hover:bg-white/[0.08] active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 sm:text-base"
              >
                Back to Home
              </button>
            </div>
          </div>

          {/* Review Card with Filter Tabs */}
          <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-5 backdrop-blur-2xl sm:p-7">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <h2 className="text-lg font-bold text-white">Answer Breakdown</h2>
              <div className="flex flex-wrap gap-1.5">
                {[
                  ['all', `All (${total})`],
                  ['correct', `Correct (${score})`],
                  ['wrong', `Wrong (${wrong})`],
                  ['skipped', `Skipped (${skipped})`],
                ].map(([key, label]) => {
                  const active = reviewFilter === key;
                  return (
                    <button
                      type="button"
                      key={key}
                      onClick={() => setReviewFilter(key)}
                      className={`cursor-pointer rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                        active
                          ? 'bg-white text-zinc-950'
                          : 'border border-white/10 bg-white/[0.03] text-zinc-400 hover:bg-white/[0.08] hover:text-zinc-200'
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>

            {reviewItems.length === 0 ? (
              <p className="py-8 text-center text-sm text-zinc-500">No questions in this category.</p>
            ) : (
              <ul className="mt-5 space-y-3">
                {reviewItems.map(({ q, i, selected, status }) => {
                  const styleMap = {
                    correct: {
                      border: 'border-emerald-500/20 bg-emerald-500/[0.04]',
                      pill: 'bg-emerald-500/15 text-emerald-300',
                      label: 'Correct',
                    },
                    wrong: {
                      border: 'border-rose-500/20 bg-rose-500/[0.04]',
                      pill: 'bg-rose-500/15 text-rose-300',
                      label: 'Wrong',
                    },
                    skipped: {
                      border: 'border-amber-500/20 bg-amber-500/[0.04]',
                      pill: 'bg-amber-500/15 text-amber-300',
                      label: 'Skipped',
                    },
                  }[status];

                  return (
                    <li
                      key={q.id ?? i}
                      className={`rounded-2xl border p-4 transition ${styleMap.border}`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <p className="text-sm font-semibold leading-snug text-zinc-100 sm:text-base">
                          <span className="qz-mono mr-2 text-xs text-zinc-500">
                            {String(i + 1).padStart(2, '0')}
                          </span>
                          {renderQuestionText(q.question)}
                        </p>
                        <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${styleMap.pill}`}>
                          {styleMap.label}
                        </span>
                      </div>

                      <CodeBlock code={q.code} label={q.category} compact />

                      <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-zinc-400 sm:text-sm">
                        {status === 'correct' ? (
                          <span>
                            Your answer: <span className="font-semibold text-emerald-300">{q.answer}</span>
                          </span>
                        ) : (
                          <>
                            <span>
                              {selected === null ? (
                                <span className="text-amber-300">No answer (time expired)</span>
                              ) : (
                                <>
                                  Your answer: <span className="font-semibold text-rose-300">{selected}</span>
                                </>
                              )}
                            </span>
                            <span>
                              Correct: <span className="font-semibold text-emerald-300">{q.answer}</span>
                            </span>
                          </>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
      </Shell>
    );
  }

  /* ------------------------------- QUIZ -------------------------------- */
  const timerPercent = totalTime > 0 ? (timer / totalTime) * 100 : 0;
  const isCritical = timer <= 5;
  const isWarning = timer > 5 && timer <= 10;
  const timerColor = isCritical ? '#fb7185' : isWarning ? '#fbbf24' : '#818cf8';
  const progress = ((currentidx + (isAnswered ? 1 : 0)) / total) * 100;
  const isCorrectAnswer = isAnswered && answer.selected === currentQuestion.answer;
  const useTwoColumns =
    currentQuestion.options.length === 4 &&
    currentQuestion.options.every((opt) => String(opt).length <= 34);

  return (
    <Shell>
      <div className="w-full max-w-2xl space-y-4 sm:space-y-5">
        {/* Top HUD Bar */}
        <header className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 backdrop-blur-xl sm:px-5">
          {/* Left: Home + Progress meta */}
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <button
              type="button"
              onClick={goHome}
              title="Back to start"
              aria-label="Back to start"
              className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-zinc-300 transition hover:border-white/20 hover:bg-white/[0.09] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
            >
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
              </svg>
            </button>

            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <p className="qz-mono text-xs font-bold text-zinc-200 sm:text-sm">
                  Q{String(currentidx + 1).padStart(2, '0')}
                  <span className="font-medium text-zinc-500"> / {String(total).padStart(2, '0')}</span>
                </p>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/20 bg-emerald-500/10 px-2.5 py-0.5 text-xs font-semibold text-emerald-300">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  <span className="qz-mono">{score}</span> pts
                </span>
              </div>

              {/* Segmented bar for <= 15 questions, smooth gradient bar otherwise */}
              {total <= 15 ? (
                <div
                  className="mt-2 flex gap-1"
                  role="progressbar"
                  aria-valuemin={0}
                  aria-valuemax={total}
                  aria-valuenow={currentidx + 1}
                >
                  {questions.map((_, i) => {
                    const past = answers[i];
                    let segClass = 'bg-white/10';
                    if (past !== undefined) {
                      segClass =
                        past.selected === questions[i].answer
                          ? 'bg-emerald-400'
                          : past.selected === null
                            ? 'bg-amber-400'
                            : 'bg-rose-400';
                    } else if (i === currentidx) {
                      segClass = 'bg-indigo-400 shadow-[0_0_8px_rgba(129,140,248,0.8)]';
                    }
                    return <span key={i} className={`h-1.5 flex-1 rounded-full transition-all duration-300 ${segClass}`} />;
                  })}
                </div>
              ) : (
                <div
                  className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/10"
                  role="progressbar"
                  aria-valuemin={0}
                  aria-valuemax={total}
                  aria-valuenow={currentidx + 1}
                >
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-indigo-400 via-violet-400 to-fuchsia-400 transition-all duration-500"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              )}
            </div>
          </div>

          {/* Right: Timer Ring + Pause */}
          <div className="flex items-center gap-2.5">
            <Ring percent={timerPercent} color={timerColor} size={50} stroke={4.5}>
              <span
                role="timer"
                className={`qz-mono text-sm font-bold ${
                  isCritical && !isAnswered ? 'animate-pulse text-rose-400' : 'text-zinc-100'
                }`}
              >
                {timer}
              </span>
            </Ring>

            <button
              type="button"
              onClick={() => setIsPaused((p) => !p)}
              disabled={isAnswered}
              title={isPaused ? 'Resume timer' : 'Pause timer'}
              aria-label={isPaused ? 'Resume timer' : 'Pause timer'}
              className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border border-white/10 bg-white/[0.05] text-zinc-200 transition hover:border-indigo-400/40 hover:bg-indigo-500/15 hover:text-white disabled:cursor-not-allowed disabled:opacity-35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
            >
              {isPaused ? (
                <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M8 5v14l11-7z" />
                </svg>
              ) : (
                <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M6 5h4v14H6zm8 0h4v14h-4z" />
                </svg>
              )}
            </button>
          </div>
        </header>

        {/* Main Question Card */}
        <main
          key={currentidx}
          className="qz-animate-in relative overflow-hidden rounded-3xl border border-white/10 bg-white/[0.03] shadow-[0_24px_80px_-20px_rgba(0,0,0,0.75)] backdrop-blur-2xl"
        >
          <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-indigo-400/40 to-transparent" />

          {/* Pause Overlay */}
          {isPaused && !isAnswered && (
            <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-[#07080d]/85 p-6 text-center backdrop-blur-md">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-indigo-400/30 bg-indigo-500/15 text-indigo-300">
                <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M6 5h4v14H6zm8 0h4v14h-4z" />
                </svg>
              </div>
              <h2 className="mt-4 text-xl font-bold text-white">Quiz Paused</h2>
              <p className="mt-1 text-sm text-zinc-400">
                Take a breather. Your timer is frozen at <span className="qz-mono font-semibold text-zinc-200">{timer}s</span>.
              </p>
              <button
                type="button"
                onClick={() => setIsPaused(false)}
                className="mt-6 cursor-pointer rounded-xl bg-gradient-to-r from-indigo-500 to-violet-500 px-6 py-2.5 text-sm font-bold text-white shadow-[0_8px_24px_-6px_rgba(139,92,246,0.7)] transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
              >
                Resume Quiz
              </button>
            </div>
          )}

          <div className="p-5 sm:p-8">
            {currentQuestion.category && (
              <span className="mb-3 inline-flex items-center rounded-full border border-indigo-400/25 bg-indigo-500/10 px-3 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-indigo-300">
                {currentQuestion.category}
              </span>
            )}

            <h1 className="text-lg font-bold leading-snug tracking-tight text-white sm:text-2xl">
              {renderQuestionText(currentQuestion.question)}
            </h1>

            <CodeBlock code={currentQuestion.code} label={currentQuestion.category} />

            {currentQuestion.image && (
              <div className="mt-5 flex justify-center overflow-hidden rounded-2xl border border-white/10 bg-black/30 p-3">
                <img
                  src={currentQuestion.image}
                  alt={`Question ${currentQuestion.id ?? currentidx + 1} visual`}
                  className="max-h-60 w-auto rounded-xl object-contain sm:max-h-72"
                />
              </div>
            )}

            {/* Answer Options */}
            <div
              className={`mt-6 grid gap-3 ${useTwoColumns ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1'}`}
              role="group"
              aria-label="Answer options"
            >
              {currentQuestion.options.map((option, index) => {
                const letter = String.fromCharCode(65 + index);
                const isSelected = answer?.selected === option;
                const isCorrect = option === currentQuestion.answer;

                let card =
                  'border-white/10 bg-white/[0.03] text-zinc-100 hover:border-indigo-400/50 hover:bg-indigo-500/[0.08] active:scale-[0.99]';
                let badge = 'border-white/15 bg-white/[0.06] text-zinc-300 group-hover:border-indigo-400/50 group-hover:text-indigo-200';

                if (isAnswered && isCorrect) {
                  card = 'border-emerald-400/60 bg-emerald-500/[0.12] text-white shadow-[0_0_24px_-8px_rgba(52,211,153,0.45)]';
                  badge = 'border-emerald-400 bg-emerald-500 text-zinc-950';
                } else if (isAnswered && isSelected) {
                  card = 'border-rose-400/60 bg-rose-500/[0.12] text-white shadow-[0_0_24px_-8px_rgba(251,113,133,0.45)]';
                  badge = 'border-rose-400 bg-rose-500 text-white';
                } else if (isAnswered) {
                  card = 'border-white/[0.06] bg-white/[0.015] text-zinc-500 opacity-45';
                  badge = 'border-white/10 bg-white/[0.03] text-zinc-500';
                }

                return (
                  <button
                    type="button"
                    key={index}
                    disabled={isAnswered}
                    onClick={() => record(option)}
                    className={`group flex min-h-[56px] w-full cursor-pointer items-center gap-3.5 rounded-2xl border p-3.5 text-left transition duration-200 disabled:cursor-default focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 sm:p-4 ${card}`}
                  >
                    <span
                      className={`qz-mono flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border text-xs font-bold transition ${badge}`}
                    >
                      {letter}
                    </span>
                    <span className="flex-1 text-sm font-medium leading-snug sm:text-base">{option}</span>

                    {isAnswered && isCorrect && (
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-400">
                        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                        </svg>
                      </span>
                    )}
                    {isAnswered && isSelected && !isCorrect && (
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-rose-500/20 text-rose-400">
                        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M6 6l12 12M18 6L6 18" />
                        </svg>
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Feedback Banner */}
            {isAnswered && (
              <div
                role="status"
                className={`qz-animate-in mt-5 flex items-start gap-3 rounded-2xl border px-4 py-3.5 text-sm ${
                  timedOut
                    ? 'border-amber-400/30 bg-amber-500/10 text-amber-200'
                    : isCorrectAnswer
                      ? 'border-emerald-400/30 bg-emerald-500/10 text-emerald-200'
                      : 'border-rose-400/30 bg-rose-500/10 text-rose-200'
                }`}
              >
                <span className="mt-0.5 shrink-0">
                  {timedOut ? (
                    <svg className="h-5 w-5 text-amber-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  ) : isCorrectAnswer ? (
                    <svg className="h-5 w-5 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  ) : (
                    <svg className="h-5 w-5 text-rose-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9.75 9.75l4.5 4.5m0-4.5l-4.5 4.5M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  )}
                </span>
                <div>
                  {timedOut ? (
                    <>
                      <p className="font-bold text-amber-300">Time&apos;s up!</p>
                      <p className="mt-0.5 text-xs text-amber-100/80 sm:text-sm">
                        Correct answer: <span className="font-semibold text-white">{currentQuestion.answer}</span>. Moving on{' '}
                        {isLast ? 'to results' : 'automatically'}…
                      </p>
                    </>
                  ) : isCorrectAnswer ? (
                    <p className="font-bold text-emerald-300">Spot on! +1 point added to your score.</p>
                  ) : (
                    <>
                      <p className="font-bold text-rose-300">Not quite right</p>
                      <p className="mt-0.5 text-xs text-rose-100/80 sm:text-sm">
                        The right answer was <span className="font-semibold text-white">{currentQuestion.answer}</span>.
                      </p>
                    </>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Card Footer */}
          <div className="flex flex-col-reverse gap-3 border-t border-white/10 bg-white/[0.02] px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-8">
            <p className="text-center text-xs text-zinc-400 sm:text-left sm:text-sm">
              {isAnswered
                ? timedOut
                  ? 'Advancing automatically — or press Enter'
                  : 'Press Enter or click to continue'
                : 'Select an option (A–D or 1–4) before time runs out'}
            </p>
            <button
              type="button"
              onClick={goNext}
              disabled={!isAnswered}
              className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 via-violet-500 to-fuchsia-500 px-5 py-3 text-sm font-bold text-white shadow-[0_8px_24px_-6px_rgba(139,92,246,0.65)] transition hover:brightness-110 active:scale-[0.99] disabled:cursor-not-allowed disabled:bg-white/10 disabled:bg-none disabled:text-zinc-500 disabled:shadow-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 sm:w-auto sm:py-2.5"
            >
              <span>{isLast ? 'See Results' : 'Next Question'}</span>
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
              </svg>
            </button>
          </div>
        </main>
      </div>
    </Shell>
  );
}

export default App;
