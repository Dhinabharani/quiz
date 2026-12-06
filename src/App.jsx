import { useCallback, useEffect, useMemo, useState } from 'react';
import './App.css';
import questions from './Quiz-Data/questions.js';

const DEFAULT_TIME = 30;
const AUTO_ADVANCE_MS = 2200;
const getTime = (q) => q?.timer || DEFAULT_TIME;

const css = `
@import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,400;12..96,500;12..96,600;12..96,700;12..96,800&family=JetBrains+Mono:wght@400;500;600&display=swap');

.qz-root {
  font-family: 'Bricolage Grotesque', ui-sans-serif, system-ui, sans-serif;
  background-color: #d9eae2;
  background-image:
    radial-gradient(at 10% 12%, rgba(242, 177, 52, 0.32) 0px, transparent 48%),
    radial-gradient(at 90% 18%, rgba(42, 127, 122, 0.28) 0px, transparent 50%),
    radial-gradient(at 82% 88%, rgba(47, 158, 107, 0.24) 0px, transparent 52%),
    radial-gradient(at 14% 86%, rgba(224, 85, 58, 0.14) 0px, transparent 45%);
}
.qz-root ::selection { background: #f2b134; color: #1f2a27; }
.qz-mono { font-family: 'JetBrains Mono', ui-monospace, SFMono-Regular, monospace; }

.qz-grid-bg {
  background-image: radial-gradient(rgba(31, 42, 39, 0.14) 1.2px, transparent 1.2px);
  background-size: 26px 26px;
}

/* ---------- keyframes ---------- */
@keyframes qz-card-in   { from { opacity: 0; transform: translateY(18px) scale(.98); } to { opacity: 1; transform: none; } }
@keyframes qz-slide-in  { from { opacity: 0; transform: translateX(28px); } to { opacity: 1; transform: none; } }
@keyframes qz-opt-in    { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: none; } }
@keyframes qz-pop       { 0% { transform: scale(1); } 40% { transform: scale(1.04); } 100% { transform: scale(1); } }
@keyframes qz-shake     { 0%,100% { transform: translateX(0); } 20% { transform: translateX(-7px); } 40% { transform: translateX(6px); } 60% { transform: translateX(-4px); } 80% { transform: translateX(3px); } }
@keyframes qz-pulse     { 0%,100% { transform: scale(1); } 50% { transform: scale(1.1); } }
@keyframes qz-bob       { 0%,100% { transform: translateY(0) rotate(-3deg); } 50% { transform: translateY(-8px) rotate(3deg); } }
@keyframes qz-float     { 0%,100% { transform: translateY(0) translateX(0) rotate(0deg); } 50% { transform: translateY(-16px) translateX(8px) rotate(4deg); } }
@keyframes qz-fade      { from { opacity: 0; } to { opacity: 1; } }
@keyframes qz-count     { from { opacity: 0; transform: scale(.55); } to { opacity: 1; transform: scale(1); } }
@keyframes qz-drain     { from { width: 100%; } to { width: 0%; } }

/* ---------- utility classes ---------- */
.qz-card-in   { animation: qz-card-in .5s cubic-bezier(.2,.8,.2,1) both; }
.qz-slide-in  { animation: qz-slide-in .38s cubic-bezier(.2,.8,.2,1) both; }
.qz-opt-in    { animation: qz-opt-in .38s cubic-bezier(.2,.8,.2,1) both; }
.qz-pop       { animation: qz-pop .35s ease-out; }
.qz-shake     { animation: qz-shake .45s ease-in-out; }
.qz-pulse     { animation: qz-pulse 1s ease-in-out infinite; }
.qz-bob       { animation: qz-bob 3.2s ease-in-out infinite; }
.qz-float     { animation: qz-float 9s ease-in-out infinite; }
.qz-float-rev { animation: qz-float 11s ease-in-out infinite reverse; }
.qz-fade      { animation: qz-fade .35s ease both; }
.qz-count     { animation: qz-count .32s cubic-bezier(.2,.8,.2,1) both; }
.qz-drain     { animation: qz-drain ${AUTO_ADVANCE_MS}ms linear forwards; }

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
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="#1f2a27"
          strokeOpacity="0.12"
          strokeWidth={stroke}
        />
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

function CodeBlock({ code, label = 'snippet.js' }) {
  const lines = code.trim().split('\n');
  return (
    <div className="mt-4 overflow-hidden rounded-xl border-2 border-[#1f2a27] bg-[#16201d] text-[#eaf4ef] shadow-[3px_3px_0_0_#1f2a27]">
      <div className="flex items-center justify-between border-b border-white/10 bg-[#1e2c28] px-3.5 py-2">
        <div className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#e0553a]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#f2b134]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#2f9e6b]" />
        </div>
        <span className="qz-mono text-[11px] font-medium text-[#a3beb4]">{label}</span>
      </div>
      <pre className="qz-mono overflow-x-auto px-4 py-3.5 text-sm leading-relaxed sm:text-[15px]">
        <code>
          {lines.map((line, i) => (
            <div key={i} className="flex gap-4">
              <span className="w-4 shrink-0 select-none text-right text-[#628075]">{i + 1}</span>
              <span className="whitespace-pre">{line}</span>
            </div>
          ))}
        </code>
      </pre>
    </div>
  );
}

function Shell({ children }) {
  return (
    <div className="qz-root relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-4 py-10 text-[#1f2a27] sm:px-6">
      <style>{css}</style>

      {/* Architectural dot grid overlay */}
      <div className="qz-grid-bg pointer-events-none fixed inset-0 opacity-75" aria-hidden="true" />

      {/* Subtle ambient decorative symbols */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden select-none" aria-hidden="true">
        <span className="qz-float qz-mono absolute top-[10%] left-[6%] hidden text-5xl font-bold text-[#1f2a27]/[0.06] sm:block">
          {'{ }'}
        </span>
        <span className="qz-float-rev qz-mono absolute top-[18%] right-[8%] hidden text-4xl font-bold text-[#2a7f7a]/[0.11] sm:block">
          {'</>'}
        </span>
        <span className="qz-float qz-mono absolute bottom-[14%] left-[10%] hidden text-4xl font-bold text-[#2f9e6b]/[0.11] md:block">
          {'[ ]'}
        </span>
        <span className="qz-float-rev qz-mono absolute right-[10%] bottom-[12%] hidden text-5xl font-bold text-[#1f2a27]/[0.06] md:block">
          {'=>'}
        </span>
      </div>

      <div className="relative z-10 flex w-full flex-col items-center">{children}</div>
    </div>
  );
}

function App() {
  const [started, setStarted] = useState(false);
  const [countdown, setCountdown] = useState(null);
  const [currentidx, setCurrentidx] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [timer, setTimer] = useState(getTime(questions[0]));
  const [isPaused, setIsPaused] = useState(false);
  const [finished, setFinished] = useState(false);
  const [reviewFilter, setReviewFilter] = useState('all');

  const totalSlides = questions.length;
  const gradedCount = useMemo(() => questions.filter((q) => !q.isWarmup).length, []);
  const topics = useMemo(
    () => [...new Set(questions.filter((q) => !q.isWarmup && q.category).map((q) => q.category))],
    []
  );

  const currentQuestion = questions[currentidx];
  const isWarmup = Boolean(currentQuestion?.isWarmup);
  const totalTime = getTime(currentQuestion);
  const answer = answers[currentidx];
  const isAnswered = answer !== undefined;
  const timedOut = isAnswered && answer.selected === null;
  const isLast = currentidx === totalSlides - 1;

  // Graded question number (1..15) ignoring warm-up slides
  const gradedNumber = useMemo(() => {
    let count = 0;
    for (let i = 0; i <= currentidx; i++) {
      if (!questions[i]?.isWarmup) count++;
    }
    return count;
  }, [currentidx]);

  const { score, currentStreak, bestStreak } = useMemo(() => {
    let sc = 0;
    let cur = 0;
    let best = 0;
    for (let i = 0; i < questions.length; i++) {
      if (questions[i].isWarmup) continue;
      const a = answers[i];
      if (!a) break;
      if (a.selected === questions[i].answer) {
        sc++;
        cur++;
        if (cur > best) best = cur;
      } else {
        cur = 0;
      }
    }
    return { score: sc, currentStreak: cur, bestStreak: best };
  }, [answers]);

  const record = useCallback(
    (selected) => {
      setAnswers((prev) => {
        if (prev[currentidx] !== undefined) return prev;
        const next = [...prev];
        next[currentidx] = { selected };
        return next;
      });
    },
    [currentidx]
  );

  const goNext = useCallback(() => {
    if (currentidx >= totalSlides - 1) {
      setFinished(true);
      return;
    }
    const nextIdx = currentidx + 1;
    setCurrentidx(nextIdx);
    setTimer(getTime(questions[nextIdx]));
    setIsPaused(false);
  }, [currentidx, totalSlides]);

  const begin = useCallback(() => {
    setAnswers([]);
    setCurrentidx(0);
    setTimer(getTime(questions[0]));
    setIsPaused(false);
    setFinished(false);
    setReviewFilter('all');
    setCountdown(3);
  }, []);

  const backToStart = () => {
    setStarted(false);
    setCountdown(null);
    setAnswers([]);
    setCurrentidx(0);
    setTimer(getTime(questions[0]));
    setIsPaused(false);
    setFinished(false);
  };

  // 3-2-1 countdown before quiz begins
  useEffect(() => {
    if (countdown === null) return;
    if (countdown === 0) {
      const id = setTimeout(() => {
        setCountdown(null);
        setStarted(true);
      }, 550);
      return () => clearTimeout(id);
    }
    const id = setTimeout(() => setCountdown((c) => c - 1), 750);
    return () => clearTimeout(id);
  }, [countdown]);

  // Per-question timer
  useEffect(() => {
    if (!started || finished || isAnswered || isPaused) return;
    if (timer <= 0) {
      record(null);
      return;
    }
    const id = setTimeout(() => setTimer((t) => t - 1), 1000);
    return () => clearTimeout(id);
  }, [started, timer, isPaused, isAnswered, finished, record]);

  // Auto-advance after timeout
  useEffect(() => {
    if (!started || finished || !timedOut) return;
    const id = setTimeout(goNext, AUTO_ADVANCE_MS);
    return () => clearTimeout(id);
  }, [started, timedOut, finished, goNext]);

  // Keyboard shortcuts (1-4 / A-D to answer, Enter/Space for next, P to pause)
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      if (!started && countdown === null && e.key === 'Enter') {
        e.preventDefault();
        begin();
        return;
      }

      if (!started || finished) return;

      const key = e.key.toLowerCase();
      if (!isAnswered) {
        if (key === 'p') {
          e.preventDefault();
          setIsPaused((p) => !p);
          return;
        }
        if (isPaused) return;
        const idxMap = { '1': 0, '2': 1, '3': 2, '4': 3, a: 0, b: 1, c: 2, d: 3 };
        const optIndex = idxMap[key];
        if (optIndex !== undefined && optIndex < currentQuestion.options.length) {
          e.preventDefault();
          record(currentQuestion.options[optIndex]);
        }
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        goNext();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [started, countdown, finished, isAnswered, isPaused, currentQuestion, record, goNext, begin]);

  if (!totalSlides) {
    return (
      <Shell>
        <div className="rounded-2xl border-2 border-[#1f2a27] bg-white p-8 text-center shadow-[5px_5px_0_0_#1f2a27]">
          <p className="text-lg font-bold">No questions found</p>
          <p className="mt-1 text-sm text-[#1f2a27]/65">Add some questions to Quiz-Data/questions.js.</p>
        </div>
      </Shell>
    );
  }

  /* ------------------------------ GET READY ----------------------------- */
  if (countdown !== null && !started) {
    return (
      <Shell>
        <div className="flex flex-col items-center">
          <span className="qz-fade mb-5 rounded-full border-2 border-[#1f2a27] bg-white px-4 py-1 text-xs font-bold tracking-wider uppercase shadow-[2px_2px_0_0_#1f2a27]">
            Level 1 Starting
          </span>
          <div
            key={countdown}
            className={`qz-count flex h-44 w-44 items-center justify-center rounded-full border-2 border-[#1f2a27] text-7xl font-extrabold shadow-[6px_6px_0_0_#1f2a27] ${
              countdown === 0 ? 'bg-[#2f9e6b] text-white' : 'bg-[#f2b134] text-[#1f2a27]'
            }`}
            role="status"
            aria-live="assertive"
          >
            {countdown === 0 ? 'GO!' : countdown}
          </div>
        </div>
      </Shell>
    );
  }

  /* ------------------------------ START SCREEN -------------------------- */
  if (!started) {
    const gradedQs = questions.filter((q) => !q.isWarmup);
    const totalSeconds = gradedQs.reduce((s, q) => s + getTime(q), 0);
    const mins = Math.ceil(totalSeconds / 60);
    const minT = Math.min(...gradedQs.map(getTime));
    const maxT = Math.max(...gradedQs.map(getTime));
    const timeRange = minT === maxT ? `${maxT}s` : `${minT}–${maxT}s`;

    return (
      <Shell>
        <div className="qz-card-in w-full max-w-xl">
          <div className="overflow-hidden rounded-3xl border-2 border-[#1f2a27] bg-white/95 shadow-[7px_7px_0_0_#1f2a27] backdrop-blur-sm">
            {/* Top accent strip */}
            <div className="flex items-center justify-between border-b-2 border-[#1f2a27] bg-[#16201d] px-6 py-3 text-white">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-[#2f9e6b]" />
                <span className="qz-mono text-xs font-semibold tracking-wide text-[#b9d4c9]">
                  QUIZ_LEVEL_01.JSX
                </span>
              </div>
              <span className="rounded-full bg-[#f2b134] px-2.5 py-0.5 text-[11px] font-extrabold text-[#1f2a27] uppercase">
                Level 1
              </span>
            </div>

            <div className="p-6 text-center sm:p-10">
              <div className="qz-bob mx-auto flex h-20 w-20 items-center justify-center rounded-2xl border-2 border-[#1f2a27] bg-[#f2b134] shadow-[4px_4px_0_0_#1f2a27]">
                <span className="qz-mono text-3xl font-extrabold">{'</>'}</span>
              </div>

              <h1 className="mt-6 text-3xl font-extrabold tracking-tight sm:text-4xl">
                Dev & DSA Quiz
              </h1>
              <p className="mx-auto mt-2 max-w-sm text-sm text-[#1f2a27]/70 sm:text-base">
                Test your JavaScript, React, CSS, and Data Structures fundamentals before the clock runs out.
              </p>

              {/* Topic pills */}
              {topics.length > 0 && (
                <div className="mt-5 flex flex-wrap justify-center gap-2">
                  {topics.map((topic) => (
                    <span
                      key={topic}
                      className="rounded-full border border-[#1f2a27]/20 bg-[#edf5f1] px-3 py-1 text-xs font-semibold text-[#1f2a27]/85"
                    >
                      {topic}
                    </span>
                  ))}
                </div>
              )}

              <dl className="mt-7 grid grid-cols-3 divide-x divide-[#1f2a27]/15 rounded-2xl border-2 border-[#1f2a27]/15 bg-[#f5faf7] text-center">
                {[
                  [gradedCount, 'Questions'],
                  [`~${mins} min`, 'Est. time'],
                  [timeRange, 'Per question'],
                ].map(([value, label], i) => (
                  <div key={label} className="qz-opt-in py-4" style={{ animationDelay: `${200 + i * 90}ms` }}>
                    <dd className="text-xl font-extrabold tabular-nums">{value}</dd>
                    <dt className="text-xs font-medium text-[#1f2a27]/60 sm:text-sm">{label}</dt>
                  </div>
                ))}
              </dl>

              <button
                onClick={begin}
                className="mt-7 flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-[#1f2a27] bg-[#f2b134] px-6 py-4 text-lg font-extrabold shadow-[4px_4px_0_0_#1f2a27] transition hover:-translate-y-0.5 hover:bg-[#f6c05a] active:translate-x-[3px] active:translate-y-[3px] active:shadow-none focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#2a7f7a]"
              >
                <span>Start Level 1 Quiz</span>
                <span aria-hidden="true">→</span>
              </button>

              <p className="mt-3 text-xs text-[#1f2a27]/50">
                Tip: Use keys <kbd className="qz-mono rounded border border-[#1f2a27]/20 bg-[#f5faf7] px-1.5 py-0.5">1–4</kbd> or{' '}
                <kbd className="qz-mono rounded border border-[#1f2a27]/20 bg-[#f5faf7] px-1.5 py-0.5">A–D</kbd> to answer fast
              </p>
            </div>
          </div>
        </div>
      </Shell>
    );
  }

  /* ------------------------------ RESULTS ------------------------------ */
  if (finished) {
    const gradedItems = questions
      .map((q, idx) => ({ q, idx, ans: answers[idx] }))
      .filter(({ q }) => !q.isWarmup);

    const percent = gradedCount > 0 ? Math.round((score / gradedCount) * 100) : 0;
    const skipped = gradedItems.filter(({ ans }) => !ans || ans.selected === null).length;
    const wrong = gradedCount - score - skipped;

    const headline =
      percent >= 90
        ? 'Absolute Legend! 🏆'
        : percent >= 70
          ? 'Solid Work! 💪'
          : percent >= 40
            ? 'Good Effort! 👍'
            : 'Keep Practising! ⚡';
    const ringColor = percent >= 70 ? '#2f9e6b' : percent >= 40 ? '#f2b134' : '#e0553a';

    const filteredReview = gradedItems.filter(({ q, ans }) => {
      const ok = ans?.selected === q.answer;
      if (reviewFilter === 'correct') return ok;
      if (reviewFilter === 'missed') return !ok;
      return true;
    });

    return (
      <Shell>
        <div className="w-full max-w-2xl space-y-5">
          <div className="qz-card-in rounded-3xl border-2 border-[#1f2a27] bg-white/95 p-6 shadow-[7px_7px_0_0_#1f2a27] backdrop-blur-sm sm:p-10">
            <div className="flex flex-col items-center text-center">
              <span className="mb-4 rounded-full border border-[#1f2a27]/20 bg-[#edf5f1] px-3 py-1 text-xs font-bold tracking-wide uppercase">
                Level 1 Complete
              </span>
              <Ring percent={percent} color={ringColor} size={152} stroke={12}>
                <div>
                  <p className="text-4xl font-extrabold leading-none tabular-nums">
                    {score}
                    <span className="text-xl font-semibold text-[#1f2a27]/45">/{gradedCount}</span>
                  </p>
                  <p className="mt-1 text-sm font-bold text-[#1f2a27]/60">{percent}%</p>
                </div>
              </Ring>
              <h1 className="qz-count mt-5 text-3xl font-extrabold tracking-tight" style={{ animationDelay: '220ms' }}>
                {headline}
              </h1>
              <p className="qz-fade mt-1 text-sm text-[#1f2a27]/65 sm:text-base" style={{ animationDelay: '350ms' }}>
                You got {score} out of {gradedCount} technical questions right.
              </p>
            </div>

            <dl className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                ['Correct', score, 'text-[#2f9e6b]', 'bg-[#eaf7f0] border-[#2f9e6b]/30'],
                ['Wrong', wrong, 'text-[#e0553a]', 'bg-[#fdeeea] border-[#e0553a]/30'],
                ['Skipped', skipped, 'text-[#b9800a]', 'bg-[#fff6e0] border-[#f2b134]/40'],
                ['Best Streak', `🔥 ${bestStreak}`, 'text-[#1f2a27]', 'bg-[#edf5f1] border-[#1f2a27]/15'],
              ].map(([label, value, color, bg], i) => (
                <div
                  key={label}
                  className={`qz-opt-in rounded-xl border-2 py-3.5 text-center ${bg}`}
                  style={{ animationDelay: `${380 + i * 80}ms` }}
                >
                  <dd className={`text-2xl font-extrabold tabular-nums ${color}`}>{value}</dd>
                  <dt className="text-xs font-semibold text-[#1f2a27]/65">{label}</dt>
                </div>
              ))}
            </dl>

            <div className="mt-7 grid gap-3 sm:grid-cols-2">
              <button
                onClick={begin}
                className="cursor-pointer rounded-xl border-2 border-[#1f2a27] bg-[#f2b134] px-6 py-3.5 text-base font-extrabold shadow-[3px_3px_0_0_#1f2a27] transition hover:bg-[#f6c05a] active:translate-x-[3px] active:translate-y-[3px] active:shadow-none"
              >
                Play again
              </button>
              <button
                onClick={backToStart}
                className="cursor-pointer rounded-xl border-2 border-[#1f2a27] bg-white px-6 py-3.5 text-base font-extrabold shadow-[3px_3px_0_0_#1f2a27] transition hover:bg-[#f5faf7] active:translate-x-[3px] active:translate-y-[3px] active:shadow-none"
              >
                Back to start
              </button>
            </div>
          </div>

          {/* Review Card */}
          <div
            className="qz-card-in rounded-3xl border-2 border-[#1f2a27] bg-white/95 p-5 shadow-[5px_5px_0_0_#1f2a27] backdrop-blur-sm sm:p-7"
            style={{ animationDelay: '200ms' }}
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-lg font-extrabold">Review your answers</h2>
              <div className="flex rounded-xl border-2 border-[#1f2a27]/15 bg-[#f5faf7] p-1 text-xs font-bold">
                {[
                  ['all', `All (${gradedCount})`],
                  ['missed', `Missed (${wrong + skipped})`],
                  ['correct', `Correct (${score})`],
                ].map(([key, label]) => (
                  <button
                    key={key}
                    onClick={() => setReviewFilter(key)}
                    className={`cursor-pointer rounded-lg px-3 py-1.5 transition ${
                      reviewFilter === key
                        ? 'bg-[#1f2a27] text-white'
                        : 'text-[#1f2a27]/65 hover:text-[#1f2a27]'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {filteredReview.length === 0 ? (
              <p className="py-8 text-center text-sm font-medium text-[#1f2a27]/55">
                Nothing to show in this filter.
              </p>
            ) : (
              <ul className="mt-4 divide-y divide-[#1f2a27]/10">
                {filteredReview.map(({ q, ans }, listIdx) => {
                  const selected = ans ? ans.selected : null;
                  const ok = selected === q.answer;
                  const dot = ok ? 'bg-[#2f9e6b]' : selected === null ? 'bg-[#f2b134]' : 'bg-[#e0553a]';
                  const qNum = gradedItems.findIndex((item) => item.q.id === q.id) + 1;

                  return (
                    <li
                      key={q.id ?? listIdx}
                      className="qz-opt-in flex gap-3 py-4"
                      style={{ animationDelay: `${Math.min(listIdx * 45, 400)}ms` }}
                    >
                      <span className={`mt-1.5 h-3 w-3 shrink-0 rounded-full ${dot}`} />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-xs font-bold text-[#1f2a27]/45">Q{qNum}</span>
                          {q.category && (
                            <span className="rounded-md bg-[#edf5f1] px-2 py-0.5 text-[11px] font-bold text-[#2a7f7a]">
                              {q.category}
                            </span>
                          )}
                        </div>
                        <p className="mt-1 font-bold leading-snug whitespace-pre-line">{q.question}</p>
                        {q.code && (
                          <pre className="qz-mono mt-2 overflow-x-auto rounded-lg bg-[#16201d] px-3 py-2 text-xs text-[#d6ebe2]">
                            {q.code}
                          </pre>
                        )}
                        <p className="mt-2 text-sm text-[#1f2a27]/75">
                          {ok ? (
                            <span className="font-semibold text-[#2f9e6b]">✓ You answered {q.answer}</span>
                          ) : (
                            <>
                              <span className="text-[#e0553a]">
                                {selected === null ? '⏱ Time up' : `✗ You answered ${selected}`}
                              </span>
                              {' · '}
                              <span className="font-bold text-[#2f9e6b]">Correct: {q.answer}</span>
                            </>
                          )}
                        </p>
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
  const timerColor = isCritical ? '#e0553a' : isWarning ? '#f2b134' : '#2a7f7a';
  const progress = isWarmup
    ? 0
    : ((gradedNumber - (isAnswered ? 0 : 1)) / Math.max(gradedCount, 1)) * 100;
  const isCorrectAnswer =
    isAnswered && (isWarmup ? answer.selected !== null : answer.selected === currentQuestion.answer);

  return (
    <Shell>
      <div className="w-full max-w-2xl space-y-5">
        {/* Top Bar */}
        <header className="qz-fade flex items-center gap-4 rounded-2xl border-2 border-[#1f2a27] bg-white/90 px-4 py-3 shadow-[4px_4px_0_0_#1f2a27] backdrop-blur-sm sm:px-5">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm font-extrabold">
                {isWarmup ? (
                  <span className="text-[#2a7f7a]">Warm-Up Check</span>
                ) : (
                  <>
                    Question {gradedNumber}{' '}
                    <span className="font-semibold text-[#1f2a27]/50">of {gradedCount}</span>
                  </>
                )}
              </p>

              <div className="flex items-center gap-2">
                {currentStreak >= 2 && (
                  <span
                    key={`streak-${currentStreak}`}
                    className="qz-pop rounded-full border border-[#f2b134] bg-[#fff4d4] px-2.5 py-0.5 text-xs font-extrabold text-[#9c6704]"
                  >
                    🔥 {currentStreak}
                  </span>
                )}
                <p
                  key={score}
                  className={`rounded-full bg-[#1f2a27] px-3 py-1 text-xs font-bold tabular-nums text-white ${
                    score > 0 ? 'qz-pop' : ''
                  }`}
                >
                  Score {score}
                </p>
              </div>
            </div>

            <div
              className="mt-2.5 h-2.5 overflow-hidden rounded-full bg-[#1f2a27]/12"
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={gradedCount}
              aria-valuenow={gradedNumber}
            >
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#2a7f7a] to-[#2f9e6b] transition-all duration-500"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

          {/* Timer + Pause */}
          <div className="flex items-center gap-2">
            <div className={isCritical && !isAnswered && !isPaused ? 'qz-pulse' : ''}>
              <Ring percent={timerPercent} color={timerColor} size={56} stroke={5.5}>
                <span
                  role="timer"
                  className={`text-sm font-extrabold tabular-nums ${
                    isCritical && !isAnswered ? 'text-[#e0553a]' : ''
                  }`}
                >
                  {timer}s
                </span>
              </Ring>
            </div>
            <button
              onClick={() => setIsPaused((p) => !p)}
              disabled={isAnswered}
              title={isPaused ? 'Resume timer (P)' : 'Pause timer (P)'}
              aria-label={isPaused ? 'Resume timer' : 'Pause timer'}
              className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border-2 border-[#1f2a27] bg-white shadow-[2px_2px_0_0_#1f2a27] transition hover:bg-[#f2b134] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none disabled:cursor-not-allowed disabled:opacity-35 disabled:shadow-none"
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

        {/* Question Card */}
        <main
          key={currentidx}
          className="qz-slide-in relative overflow-hidden rounded-3xl border-2 border-[#1f2a27] bg-white/95 shadow-[7px_7px_0_0_#1f2a27] backdrop-blur-sm"
        >
          {/* Pause overlay so player can't read while paused */}
          {isPaused && !isAnswered && (
            <div className="qz-fade absolute inset-0 z-20 flex flex-col items-center justify-center bg-white/85 p-6 text-center backdrop-blur-md">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl border-2 border-[#1f2a27] bg-[#f2b134] shadow-[3px_3px_0_0_#1f2a27]">
                <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M6 5h4v14H6zm8 0h4v14h-4z" />
                </svg>
              </div>
              <p className="mt-4 text-xl font-extrabold">Quiz Paused</p>
              <p className="mt-1 text-sm text-[#1f2a27]/65">Take a breather—your timer is safely frozen.</p>
              <button
                onClick={() => setIsPaused(false)}
                className="mt-5 cursor-pointer rounded-xl border-2 border-[#1f2a27] bg-[#f2b134] px-6 py-2.5 text-sm font-extrabold shadow-[3px_3px_0_0_#1f2a27] transition hover:bg-[#f6c05a] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
              >
                Resume Quiz
              </button>
            </div>
          )}

          <div className="p-5 sm:p-8">
            {/* Meta badges */}
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-extrabold tracking-wide uppercase ${
                  isWarmup
                    ? 'border-[#f2b134] bg-[#fff5d6] text-[#8a5a00]'
                    : 'border-[#2a7f7a]/30 bg-[#e6f3f1] text-[#1f635f]'
                }`}
              >
                {currentQuestion.category || 'Quiz'}
              </span>
              <span className="qz-mono text-xs font-semibold text-[#1f2a27]/45">
                {totalTime}s limit
              </span>
            </div>

            <h1 className="text-xl font-extrabold leading-snug tracking-tight whitespace-pre-line sm:text-2xl">
              {currentQuestion.question}
            </h1>

            {/* Formatted Code Block */}
            {currentQuestion.code && (
              <CodeBlock
                code={currentQuestion.code}
                label={currentQuestion.category === 'CSS' ? 'styles.css' : 'snippet.js'}
              />
            )}

            {/* Optional Image */}
            {currentQuestion.image && (
              <div className="mt-5 flex justify-center rounded-2xl border-2 border-[#1f2a27]/15 bg-[#f5faf7] p-3">
                <img
                  src={currentQuestion.image}
                  alt={`Question ${currentQuestion.id ?? currentidx + 1} visual`}
                  className="max-h-60 w-auto rounded-lg object-contain"
                />
              </div>
            )}

            {/* Options */}
            <div className="mt-6 grid gap-3" role="group" aria-label="Answer options">
              {currentQuestion.options.map((option, index) => {
                const letter = String.fromCharCode(65 + index);
                const isSelected = answer?.selected === option;
                const isCorrect = isWarmup ? isSelected : option === currentQuestion.answer;

                let card =
                  'border-[#1f2a27]/20 bg-white hover:border-[#1f2a27] hover:bg-[#f4faf7] hover:-translate-y-0.5 hover:shadow-[3px_3px_0_0_#1f2a27]';
                let badge = 'border-[#1f2a27]/25 bg-[#f5faf7] text-[#1f2a27]';
                let fx = '';

                if (isAnswered && isCorrect) {
                  card = 'border-[#2f9e6b] bg-[#eaf7f0] shadow-[3px_3px_0_0_#2f9e6b]';
                  badge = 'border-[#2f9e6b] bg-[#2f9e6b] text-white';
                  fx = 'qz-pop';
                } else if (isAnswered && isSelected) {
                  card = 'border-[#e0553a] bg-[#fdeeea] shadow-[3px_3px_0_0_#e0553a]';
                  badge = 'border-[#e0553a] bg-[#e0553a] text-white';
                  fx = 'qz-shake';
                } else if (isAnswered) {
                  card = 'border-[#1f2a27]/10 bg-white/70 opacity-45';
                }

                return (
                  <div key={index} className="qz-opt-in" style={{ animationDelay: `${90 + index * 70}ms` }}>
                    <button
                      type="button"
                      disabled={isAnswered || isPaused}
                      onClick={() => record(option)}
                      className={`flex w-full cursor-pointer items-center gap-3.5 rounded-xl border-2 p-3.5 text-left transition-all disabled:cursor-default focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#2a7f7a] ${card} ${fx}`}
                    >
                      <span
                        className={`qz-mono flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border-2 text-xs font-bold transition-colors ${badge}`}
                      >
                        {letter}
                      </span>
                      <span className="flex-1 text-base font-semibold leading-snug">{option}</span>
                      {isAnswered && isCorrect && (
                        <svg
                          className="qz-count h-5 w-5 shrink-0 text-[#2f9e6b]"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                          strokeWidth={3}
                        >
                          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                        </svg>
                      )}
                      {isAnswered && isSelected && !isCorrect && (
                        <svg
                          className="qz-count h-5 w-5 shrink-0 text-[#e0553a]"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                          strokeWidth={3}
                        >
                          <path strokeLinecap="round" strokeLinejoin="round" d="M6 6l12 12M18 6L6 18" />
                        </svg>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>

            {/* Feedback Banner */}
            {isAnswered && (
              <div
                role="status"
                className={`qz-opt-in relative mt-5 overflow-hidden rounded-xl border-2 px-4 py-3 text-sm ${
                  timedOut
                    ? 'border-[#f2b134] bg-[#fff6e0]'
                    : isCorrectAnswer
                      ? 'border-[#2f9e6b] bg-[#eaf7f0]'
                      : 'border-[#e0553a] bg-[#fdeeea]'
                }`}
              >
                {timedOut ? (
                  <>
                    <p className="font-extrabold">⏱ Time&apos;s up!</p>
                    <p className="mt-0.5">
                      {isWarmup
                        ? 'No worries—jumping right into Question 1…'
                        : `The answer was ${currentQuestion.answer}. Moving on…`}
                    </p>
                    <div className="qz-drain absolute bottom-0 left-0 h-1 bg-[#f2b134]" />
                  </>
                ) : isWarmup ? (
                  <p className="font-extrabold text-[#1f6b47]">Awesome energy! Hit Next to begin Question 1. 🚀</p>
                ) : isCorrectAnswer ? (
                  <p className="font-extrabold text-[#1f6b47]">
                    ✓ Spot on! {currentStreak >= 2 ? `${currentStreak} in a row!` : 'You earned a point.'}
                  </p>
                ) : (
                  <>
                    <p className="font-extrabold text-[#b33820]">Not quite!</p>
                    <p className="mt-0.5">
                      Correct answer: <span className="font-bold">{currentQuestion.answer}</span>
                    </p>
                  </>
                )}
              </div>
            )}
          </div>

          {/* Card Footer */}
          <div className="flex items-center justify-between gap-3 border-t-2 border-[#1f2a27] bg-[#f4f9f6] px-5 py-4 sm:px-8">
            <p className="text-xs font-medium text-[#1f2a27]/60 sm:text-sm">
              {isAnswered
                ? timedOut
                  ? 'Advancing automatically…'
                  : 'Press Enter or click to continue'
                : 'Keys 1–4 to pick · P to pause'}
            </p>
            <button
              onClick={goNext}
              disabled={!isAnswered}
              className="cursor-pointer rounded-xl border-2 border-[#1f2a27] bg-[#f2b134] px-5 py-2.5 text-sm font-extrabold shadow-[3px_3px_0_0_#1f2a27] transition hover:bg-[#f6c05a] active:translate-x-[3px] active:translate-y-[3px] active:shadow-none disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none"
            >
              {isWarmup ? 'Begin Q1 →' : isLast ? 'See results →' : 'Next question →'}
            </button>
          </div>
        </main>
      </div>
    </Shell>
  );
}

export default App;
