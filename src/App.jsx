<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Level 1 Dev Quiz — Interactive Challenge</title>
  <!-- Tailwind CSS CDN -->
  <script src="https://cdn.tailwindcss.com"></script>
  <!-- Google Fonts: Inter & JetBrains Mono -->
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link
    href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600;700&display=swap"
    rel="stylesheet"
  />
  <script>
    tailwind.config = {
      theme: {
        extend: {
          fontFamily: {
            sans: ['Inter', 'system-ui', 'sans-serif'],
            mono: ['JetBrains Mono', 'monospace'],
          },
        },
      },
    };
  </script>
  <style>
    /* Neo-Brutalist Cream-to-Mint Subtle Dotted-Grid Background */
    body {
      background-color: #ecf3e2;
      background-image:
        radial-gradient(rgba(24, 33, 29, 0.14) 1.25px, transparent 1.25px),
        linear-gradient(135deg, #f3f1d8 0%, #e8f3df 50%, #d8efe6 100%);
      background-size: 22px 22px, 100% 100%;
      background-attachment: fixed;
      color: #18211d;
      -webkit-tap-highlight-color: transparent;
    }

    /* Crisp Neo-Brutalist Card & Button Shadows */
    .neo-card {
      background: #ffffff;
      border: 2px solid #18211d;
      box-shadow: 4px 4px 0 #18211d;
    }

    .neo-btn {
      border: 2px solid #18211d;
      box-shadow: 3px 3px 0 #18211d;
      transition: transform 0.12s ease, box-shadow 0.12s ease, background-color 0.15s ease;
    }

    .neo-btn:hover:not(:disabled) {
      transform: translate(-1px, -1px);
      box-shadow: 4px 4px 0 #18211d;
    }

    .neo-btn:active:not(:disabled) {
      transform: translate(2px, 2px);
      box-shadow: 1px 1px 0 #18211d;
    }

    .neo-btn:disabled {
      opacity: 0.5;
      cursor: not-allowed;
      box-shadow: 2px 2px 0 rgba(24, 33, 29, 0.35);
    }

    /* Option Button Styling & Touch Ergonomics */
    .option-card {
      border: 2px solid #d5ddd9;
      background: #ffffff;
      transition: transform 0.12s ease, border-color 0.15s ease, background-color 0.15s ease, box-shadow 0.15s ease;
      white-space: normal;
      word-break: break-word;
      overflow-wrap: anywhere;
    }

    .option-card:hover:not(:disabled) {
      border-color: #18211d;
      background: #f8fbf9;
      box-shadow: 3px 3px 0 #18211d;
      transform: translate(-1px, -1px);
    }

    .option-card:active:not(:disabled) {
      transform: translate(1px, 1px);
      box-shadow: 1px 1px 0 #18211d;
    }

    .option-card.state-correct {
      border-color: #15803d !important;
      background: #ecfdf5 !important;
      box-shadow: 3px 3px 0 #15803d !important;
    }

    .option-card.state-wrong {
      border-color: #dc2626 !important;
      background: #fef2f2 !important;
      box-shadow: 3px 3px 0 #dc2626 !important;
    }

    .option-card.state-dimmed {
      opacity: 0.55;
    }

    /* Smooth SVG Timer Ring Transition */
    .timer-ring-progress {
      transition: stroke-dashoffset 0.35s linear, stroke 0.3s ease;
      transform: rotate(-90deg);
      transform-origin: 50% 50%;
    }

    /* Custom Scrollbar for Code Blocks */
    .code-scroll::-webkit-scrollbar {
      height: 6px;
      width: 6px;
    }
    .code-scroll::-webkit-scrollbar-track {
      background: #141c19;
    }
    .code-scroll::-webkit-scrollbar-thumb {
      background: #33453e;
      border-radius: 999px;
    }

    /* Subtle Entrance Animation */
    @keyframes fadeSlideIn {
      from {
        opacity: 0;
        transform: translateY(6px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }

    .animate-enter {
      animation: fadeSlideIn 0.22s ease-out both;
    }
  </style>
</head>
<body class="font-sans antialiased selection:bg-emerald-200 selection:text-emerald-950">
  <!-- Full-Viewport Centered App Shell -->
  <div class="min-h-[100dvh] w-full flex flex-col items-center justify-start md:justify-center px-3 py-3 sm:px-5 sm:py-5 md:py-6">
    <main class="w-full max-w-[1060px] flex flex-col gap-3 sm:gap-4">

      <!-- =========================================================
           TOP HUD BAR (Progress, Score Pill, Circular Timer, Pause)
      ========================================================== -->
      <header id="hudBar" class="neo-card rounded-2xl px-3.5 py-2.5 sm:px-5 sm:py-3.5 flex flex-col gap-2">
        <div class="flex items-center justify-between gap-2 sm:gap-4">
          <!-- Question Counter -->
          <div class="flex items-center gap-2 min-w-0">
            <span id="questionCounter" class="text-sm sm:text-base font-extrabold tracking-tight text-[#18211d] truncate">
              Question 1 <span class="font-medium text-slate-500">of 15</span>
            </span>
          </div>

          <!-- Right Controls: Score Pill, Circular Timer, Pause Button -->
          <div class="flex items-center gap-2 sm:gap-3 shrink-0">
            <!-- Score Pill -->
            <div
              class="bg-[#18211d] text-white text-xs sm:text-sm font-bold px-3 py-1.5 rounded-full flex items-center gap-1.5"
              aria-live="polite"
            >
              <span>Score</span>
              <span id="scoreValue" class="font-mono text-emerald-300">0</span>
            </div>

            <!-- Circular SVG Countdown Timer -->
            <div class="relative w-10 h-10 sm:w-12 sm:h-12 flex items-center justify-center shrink-0" title="Time remaining">
              <svg class="w-full h-full" viewBox="0 0 44 44" aria-hidden="true">
                <circle
                  cx="22"
                  cy="22"
                  r="18"
                  fill="none"
                  stroke="#e5ece8"
                  stroke-width="4"
                ></circle>
                <circle
                  id="timerCircle"
                  class="timer-ring-progress"
                  cx="22"
                  cy="22"
                  r="18"
                  fill="none"
                  stroke="#2f856d"
                  stroke-width="4"
                  stroke-linecap="round"
                  stroke-dasharray="113.097"
                  stroke-dashoffset="0"
                ></circle>
              </svg>
              <span
                id="timerText"
                class="absolute inset-0 flex items-center justify-center font-mono text-[11px] sm:text-xs font-bold text-[#18211d]"
              >
                20s
              </span>
            </div>

            <!-- Pause Toggle Button -->
            <button
              id="pauseBtn"
              type="button"
              class="neo-btn bg-white w-9 h-9 sm:w-11 sm:h-11 rounded-xl flex items-center justify-center text-[#18211d] focus:outline-none focus:ring-2 focus:ring-emerald-600"
              aria-label="Pause quiz"
              title="Pause / Resume (P)"
            >
              <!-- Pause Icon -->
              <svg id="pauseIcon" class="w-4 h-4 sm:w-5 sm:h-5" viewBox="0 0 24 24" fill="currentColor">
                <rect x="6" y="5" width="4" height="14" rx="1.2" />
                <rect x="14" y="5" width="4" height="14" rx="1.2" />
              </svg>
              <!-- Play Icon (Hidden by default) -->
              <svg id="playIcon" class="w-4 h-4 sm:w-5 sm:h-5 hidden" viewBox="0 0 24 24" fill="currentColor">
                <path d="M8 5.14v14l11-7-11-7z" />
              </svg>
            </button>
          </div>
        </div>

        <!-- Teal Progress Bar -->
        <div class="w-full h-2 bg-[#e7eeea] rounded-full overflow-hidden">
          <div
            id="progressBar"
            class="h-full bg-[#2f856d] rounded-full transition-all duration-300 ease-out"
            style="width: 6.66%"
          ></div>
        </div>
      </header>

      <!-- =========================================================
           MAIN QUIZ CARD (Adaptive 2-Col Split vs Centered Grid)
      ========================================================== -->
      <section
        id="quizCard"
        class="neo-card rounded-2xl sm:rounded-3xl relative flex flex-col overflow-visible"
      >
        <!-- Pause Overlay (Blurs/Hides Question) -->
        <div
          id="pauseOverlay"
          class="hidden absolute inset-0 z-30 bg-white/95 backdrop-blur-md rounded-2xl sm:rounded-3xl flex flex-col items-center justify-center p-6 text-center"
        >
          <div class="w-14 h-14 rounded-2xl bg-amber-100 border-2 border-[#18211d] shadow-[3px_3px_0_#18211d] flex items-center justify-center mb-4">
            <svg class="w-7 h-7 text-[#18211d]" viewBox="0 0 24 24" fill="currentColor">
              <rect x="6" y="5" width="4" height="14" rx="1.2" />
              <rect x="14" y="5" width="4" height="14" rx="1.2" />
            </svg>
          </div>
          <h2 class="text-2xl font-extrabold text-[#18211d] mb-1">Quiz Paused</h2>
          <p class="text-sm text-slate-600 mb-6 max-w-xs">
            Take a breather! Your timer is frozen until you resume.
          </p>
          <button
            id="resumeBtn"
            type="button"
            class="neo-btn bg-[#2f856d] text-white font-bold px-6 py-3 rounded-xl text-sm sm:text-base"
          >
            Resume Quiz →
          </button>
        </div>

        <!-- Card Body (Dynamically switches between Split 2-Col & Centered Grid) -->
        <div id="quizBody" class="p-4 sm:p-6 md:p-7 flex flex-col gap-4 sm:gap-5 min-h-0">
          <!-- Left / Top Column: Category, Timer Limit, Question, Code or Image -->
          <div id="questionPane" class="flex flex-col gap-3 sm:gap-4 min-w-0">
            <!-- Meta Row: Category Pill + Warmup Badge + Time Limit -->
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div class="flex flex-wrap items-center gap-2">
                <span
                  id="categoryBadge"
                  class="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold tracking-wider uppercase bg-[#e6f4ef] text-[#1f6b56] border border-[#b9dfd2]"
                >
                  Level 1
                </span>
                <span
                  id="warmupBadge"
                  class="hidden inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold tracking-wide uppercase bg-amber-100 text-amber-900 border border-amber-300"
                >
                  ✨ Warmup · No Penalty
                </span>
              </div>
              <span id="timeLimitLabel" class="font-mono text-xs text-slate-500 font-medium">
                20s limit
              </span>
            </div>

            <!-- Question Title -->
            <h1
              id="questionText"
              class="text-lg sm:text-xl md:text-2xl font-extrabold leading-snug text-[#18211d]"
            >
              Are you guys ready for Quiz Level 1?
            </h1>

            <!-- Mac-Style Dark Code Viewer (Hidden if no code) -->
            <div
              id="codeContainer"
              class="hidden rounded-2xl overflow-hidden border-2 border-[#18211d] bg-[#161f1c] shadow-[3px_3px_0_#18211d]"
            >
              <!-- Window Chrome -->
              <div class="flex items-center justify-between px-3.5 py-2 bg-[#1e2925] border-b border-white/10">
                <div class="flex items-center gap-1.5">
                  <span class="w-3 h-3 rounded-full bg-[#ff5f56] inline-block"></span>
                  <span class="w-3 h-3 rounded-full bg-[#ffbd2e] inline-block"></span>
                  <span class="w-3 h-3 rounded-full bg-[#27c93f] inline-block"></span>
                </div>
                <span id="codeFilename" class="font-mono text-[11px] text-slate-400">snippet.js</span>
              </div>
              <!-- Code Content -->
              <div class="code-scroll max-h-[26vh] md:max-h-[34vh] overflow-auto p-3 sm:p-4 font-mono text-[13px] sm:text-sm leading-relaxed text-[#e8f5ee]">
                <table id="codeTable" class="w-full border-collapse"></table>
              </div>
            </div>

            <!-- Inline SVG / Diagram Image Container (Hidden if no image) -->
            <div
              id="imageContainer"
              class="hidden rounded-2xl overflow-hidden border-2 border-[#18211d] bg-[#f8fbf9] p-3 sm:p-4 flex items-center justify-center"
            ></div>

            <!-- Feedback Banner (Shown after answering or timeout) -->
            <div
              id="feedbackBanner"
              class="hidden rounded-xl px-3.5 py-2.5 text-xs sm:text-sm font-semibold border-2 flex items-center gap-2"
              role="status"
              aria-live="polite"
            ></div>
          </div>

          <!-- Right / Bottom Column: Options Area -->
          <div id="optionsPane" class="flex flex-col gap-2.5 sm:gap-3 min-w-0">
            <div
              id="optionsHeader"
              class="hidden md:flex items-center justify-between text-xs font-bold uppercase tracking-wider text-slate-500 px-0.5"
            >
              <span>Answer Options</span>
              <span id="optionsHintCount" class="font-mono font-medium">Choose 1</span>
            </div>

            <!-- Dynamic Options Container -->
            <div id="optionsGrid" class="grid grid-cols-1 gap-2.5 sm:gap-3"></div>
          </div>
        </div>

        <!-- =========================================================
             CARD FOOTER (Sticky on Mobile for Thumb-Friendly Next CTA)
        ========================================================== -->
        <footer
          class="sticky bottom-0 z-20 bg-white/95 backdrop-blur-sm border-t-2 border-[#18211d] rounded-b-2xl sm:rounded-b-3xl px-4 py-3 sm:px-6 sm:py-3.5 flex items-center justify-between gap-3"
        >
          <!-- Desktop-Only Keyboard Shortcuts Hint -->
          <p id="shortcutHint" class="hidden md:block text-xs sm:text-sm text-slate-500 font-medium">
            Keys 1–2 to pick · P to pause
          </p>

          <!-- Mobile Compact Status Hint -->
          <p id="mobileStatusHint" class="md:hidden text-xs font-semibold text-slate-500 truncate">
            Tap an option to continue
          </p>

          <!-- Warm Amber/Gold Next Question CTA -->
          <button
            id="nextBtn"
            type="button"
            disabled
            class="neo-btn bg-[#f6cf78] hover:bg-[#f4c45c] text-[#18211d] font-bold text-sm sm:text-base px-5 py-2.5 sm:px-6 sm:py-2.5 rounded-xl shrink-0 ml-auto"
          >
            Next question →
          </button>
        </footer>
      </section>

      <!-- =========================================================
           END-OF-QUIZ RESULTS SCREEN (Hidden until finished)
      ========================================================== -->
      <section
        id="resultsScreen"
        class="hidden neo-card rounded-2xl sm:rounded-3xl p-6 sm:p-10 text-center flex-col items-center justify-center gap-5 animate-enter"
      >
        <div class="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-[#e6f4ef] border-2 border-[#18211d] shadow-[4px_4px_0_#18211d] flex items-center justify-center text-3xl sm:text-4xl">
          🏆
        </div>
        <div>
          <span class="inline-block px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-amber-100 text-amber-900 border border-amber-300 mb-2">
            Level 1 Complete
          </span>
          <h2 id="resultHeadline" class="text-2xl sm:text-3xl font-extrabold text-[#18211d]">
            Awesome Job!
          </h2>
          <p id="resultSubtext" class="text-sm sm:text-base text-slate-600 mt-1">
            You completed the warmup and all 14 Level 1 challenges.
          </p>
        </div>

        <!-- Stats Grid -->
        <div class="w-full max-w-lg grid grid-cols-3 gap-2.5 sm:gap-4 my-1">
          <div class="rounded-2xl border-2 border-[#18211d] bg-[#f8fbf9] p-3 sm:p-4 shadow-[3px_3px_0_#18211d]">
            <div class="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-slate-500">Score</div>
            <div id="finalScore" class="font-mono text-xl sm:text-2xl font-extrabold text-[#18211d] mt-1">0/14</div>
          </div>
          <div class="rounded-2xl border-2 border-[#18211d] bg-[#e6f4ef] p-3 sm:p-4 shadow-[3px_3px_0_#18211d]">
            <div class="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-[#1f6b56]">Accuracy</div>
            <div id="finalAccuracy" class="font-mono text-xl sm:text-2xl font-extrabold text-[#1f6b56] mt-1">0%</div>
          </div>
          <div class="rounded-2xl border-2 border-[#18211d] bg-amber-50 p-3 sm:p-4 shadow-[3px_3px_0_#18211d]">
            <div class="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-amber-800">Total Time</div>
            <div id="finalTime" class="font-mono text-xl sm:text-2xl font-extrabold text-amber-900 mt-1">0s</div>
          </div>
        </div>

        <button
          id="playAgainBtn"
          type="button"
          class="neo-btn bg-[#f6cf78] hover:bg-[#f4c45c] text-[#18211d] font-extrabold px-7 py-3 rounded-xl text-base mt-2"
        >
          Play Again ↻
        </button>
      </section>
    </main>
  </div>

  <!-- =========================================================
       APPLICATION LOGIC
  ========================================================== -->
  <script>
    // Inline SVG Diagram for CSS Box Model Question
    const CSS_BOX_MODEL_SVG = `
      <svg viewBox="0 0 360 190" class="w-full max-w-[340px] h-auto" role="img" aria-label="CSS Box Model Diagram">
        <!-- Margin -->
        <rect x="10" y="10" width="340" height="170" rx="12" fill="#fef3c7" stroke="#18211d" stroke-width="2" stroke-dasharray="6 4"/>
        <text x="24" y="29" font-family="JetBrains Mono, monospace" font-size="11" font-weight="700" fill="#92400e">MARGIN (outer space)</text>
        <!-- Border -->
        <rect x="34" y="38" width="292" height="122" rx="10" fill="#fde68a" stroke="#18211d" stroke-width="2"/>
        <text x="48" y="56" font-family="JetBrains Mono, monospace" font-size="11" font-weight="700" fill="#78350f">BORDER</text>
        <!-- Padding -->
        <rect x="58" y="64" width="244" height="76" rx="8" fill="#d1fae5" stroke="#18211d" stroke-width="2"/>
        <text x="72" y="81" font-family="JetBrains Mono, monospace" font-size="11" font-weight="700" fill="#065f46">? (inner space)</text>
        <!-- Content -->
        <rect x="86" y="90" width="188" height="36" rx="6" fill="#2f856d" stroke="#18211d" stroke-width="2"/>
        <text x="180" y="112" text-anchor="middle" font-family="Inter, sans-serif" font-size="13" font-weight="700" fill="#ffffff">CONTENT (100px × 40px)</text>
      </svg>
    `;

    // Complete 15-Question Dataset (Index 0 is the exact requested warmup object)
    const questions = [
      {
        id: 0,
        category: "Level 1",
        isWarmup: true,
        question: "Are you guys ready for Quiz Level 1?",
        code: "",
        image: "",
        options: ["Yes, let's crush it! 🚀", "Born ready! ⚡"],
        answer: "Yes, let's crush it! 🚀",
        timer: 20,
      },
      {
        id: 1,
        category: "JAVASCRIPT",
        isWarmup: false,
        question: "What will be the output of the following JavaScript code?",
        code: "console.log(typeof null);",
        filename: "snippet.js",
        image: "",
        options: ["null", "undefined", "object", "boolean"],
        answer: "object",
        timer: 15,
      },
      {
        id: 2,
        category: "JAVASCRIPT",
        isWarmup: false,
        question: "Which keyword declares a block-scoped variable that cannot be reassigned?",
        code: "",
        image: "",
        options: ["var", "let", "const", "static"],
        answer: "const",
        timer: 15,
      },
      {
        id: 3,
        category: "JAVASCRIPT",
        isWarmup: false,
        question: "What does this snippet log to the console?",
        code: "const nums = [1, 2, 3];\nconst doubled = nums.map(n => n * 2);\nconsole.log(doubled[1]);",
        filename: "arrays.js",
        image: "",
        options: ["2", "4", "6", "undefined"],
        answer: "4",
        timer: 18,
      },
      {
        id: 4,
        category: "CSS LAYOUT",
        isWarmup: false,
        question: "In the CSS Box Model diagram below, what is the layer labeled '?' between the border and the content?",
        code: "",
        image: CSS_BOX_MODEL_SVG,
        options: ["Padding", "Outline", "Gutter", "Spacing"],
        answer: "Padding",
        timer: 18,
      },
      {
        id: 5,
        category: "HTML5",
        isWarmup: false,
        question: "Which HTML element is most semantically appropriate for the primary navigation links of a website?",
        code: "",
        image: "",
        options: [
          "<div class='menu'> for flexible styling",
          "<nav> to define a major navigation block",
          "<section> to group all header links",
          "<aside> to separate links from main text",
        ],
        answer: "<nav> to define a major navigation block",
        timer: 20,
      },
      {
        id: 6,
        category: "JAVASCRIPT",
        isWarmup: false,
        question: "What will the strict equality comparison below evaluate to?",
        code: "console.log('5' === 5);\nconsole.log('5' == 5);",
        filename: "equality.js",
        image: "",
        options: ["true, true", "false, true", "true, false", "false, false"],
        answer: "false, true",
        timer: 15,
      },
      {
        id: 7,
        category: "CSS FLEXBOX",
        isWarmup: false,
        question: "Which Flexbox property aligns items along the main axis?",
        code: ".container {\n  display: flex;\n  /* align along main axis */\n}",
        filename: "styles.css",
        image: "",
        options: ["align-items", "justify-content", "flex-wrap", "align-content"],
        answer: "justify-content",
        timer: 15,
      },
      {
        id: 8,
        category: "DOM API",
        isWarmup: false,
        question: "What is the key difference between document.querySelector() and document.querySelectorAll()?",
        code: "",
        image: "",
        options: [
          "querySelector returns the first matching Element; querySelectorAll returns a static NodeList of all matches",
          "querySelector only matches IDs; querySelectorAll only matches class names",
          "querySelector returns an Array; querySelectorAll returns a live HTMLCollection",
          "There is no difference; querySelectorAll is just an alias",
        ],
        answer: "querySelector returns the first matching Element; querySelectorAll returns a static NodeList of all matches",
        timer: 22,
      },
      {
        id: 9,
        category: "JAVASCRIPT",
        isWarmup: false,
        question: "What is the output of this string + number expression?",
        code: "const result = 2 + 3 + '5';\nconsole.log(result);",
        filename: "coercion.js",
        image: "",
        options: ["'235'", "'55'", "10", "NaN"],
        answer: "'55'",
        timer: 15,
      },
      {
        id: 10,
        category: "WEB BASICS",
        isWarmup: false,
        question: "Which HTTP status code indicates that a requested resource was not found on the server?",
        code: "",
        image: "",
        options: ["200 OK", "301 Moved Permanently", "404 Not Found", "500 Internal Server Error"],
        answer: "404 Not Found",
        timer: 15,
      },
      {
        id: 11,
        category: "JAVASCRIPT",
        isWarmup: false,
        question: "What will be logged when destructuring this object with a default value?",
        code: "const user = { name: 'Asha' };\nconst { name, role = 'Dev' } = user;\nconsole.log(`${name} - ${role}`);",
        filename: "destructure.js",
        image: "",
        options: ["Asha - undefined", "Asha - Dev", "undefined - Dev", "ReferenceError"],
        answer: "Asha - Dev",
        timer: 18,
      },
      {
        id: 12,
        category: "CSS GRID",
        isWarmup: false,
        question: "What does grid-template-columns: repeat(2, minmax(0, 1fr)) accomplish?",
        code: "",
        image: "",
        options: [
          "Creates 2 equal-width columns that can shrink cleanly without overflowing their container",
          "Creates 2 fixed 1px columns that expand only on hover",
          "Stacks all grid items vertically into a single scrollable column",
          "Hides any column that contains more than 2 child elements",
        ],
        answer: "Creates 2 equal-width columns that can shrink cleanly without overflowing their container",
        timer: 20,
      },
      {
        id: 13,
        category: "JAVASCRIPT",
        isWarmup: false,
        question: "Which array method adds one or more elements to the end of an array and returns the new length?",
        code: "const stack = ['html', 'css'];\nconst len = stack.???('js');",
        filename: "methods.js",
        image: "",
        options: ["shift()", "unshift()", "push()", "concat()"],
        answer: "push()",
        timer: 15,
      },
      {
        id: 14,
        category: "JAVASCRIPT",
        isWarmup: false,
        question: "What does the 'defer' attribute on a <script> tag do?",
        code: "<script src=\"app.js\" defer><\/script>",
        filename: "index.html",
        image: "",
        options: [
          "Blocks HTML parsing until the script finishes executing",
          "Downloads the script in parallel and executes it after HTML parsing completes",
          "Prevents the script from running on mobile browsers",
          "Runs the script only after the user clicks anywhere on the page",
        ],
        answer: "Downloads the script in parallel and executes it after HTML parsing completes",
        timer: 20,
      },
    ];

    // =========================================================
    // STATE MANAGEMENT
    // =========================================================
    const OPTION_LETTERS = ["A", "B", "C", "D"];
    const CIRCLE_CIRCUMFERENCE = 2 * Math.PI * 18; // ~113.097

    let currentIndex = 0;
    let score = 0;
    let totalTimeSpent = 0;
    let timeLeft = 0;
    let timerInterval = null;
    let isPaused = false;
    let isAnswered = false;

    // DOM Elements
    const hudBar = document.getElementById("hudBar");
    const quizCard = document.getElementById("quizCard");
    const resultsScreen = document.getElementById("resultsScreen");
    const questionCounter = document.getElementById("questionCounter");
    const scoreValue = document.getElementById("scoreValue");
    const progressBar = document.getElementById("progressBar");
    const timerCircle = document.getElementById("timerCircle");
    const timerText = document.getElementById("timerText");
    const pauseBtn = document.getElementById("pauseBtn");
    const pauseIcon = document.getElementById("pauseIcon");
    const playIcon = document.getElementById("playIcon");
    const pauseOverlay = document.getElementById("pauseOverlay");
    const resumeBtn = document.getElementById("resumeBtn");

    const quizBody = document.getElementById("quizBody");
    const questionPane = document.getElementById("questionPane");
    const optionsPane = document.getElementById("optionsPane");
    const optionsHeader = document.getElementById("optionsHeader");
    const optionsHintCount = document.getElementById("optionsHintCount");
    const categoryBadge = document.getElementById("categoryBadge");
    const warmupBadge = document.getElementById("warmupBadge");
    const timeLimitLabel = document.getElementById("timeLimitLabel");
    const questionText = document.getElementById("questionText");
    const codeContainer = document.getElementById("codeContainer");
    const codeFilename = document.getElementById("codeFilename");
    const codeTable = document.getElementById("codeTable");
    const imageContainer = document.getElementById("imageContainer");
    const feedbackBanner = document.getElementById("feedbackBanner");
    const optionsGrid = document.getElementById("optionsGrid");
    const shortcutHint = document.getElementById("shortcutHint");
    const mobileStatusHint = document.getElementById("mobileStatusHint");
    const nextBtn = document.getElementById("nextBtn");

    const finalScore = document.getElementById("finalScore");
    const finalAccuracy = document.getElementById("finalAccuracy");
    const finalTime = document.getElementById("finalTime");
    const resultHeadline = document.getElementById("resultHeadline");
    const resultSubtext = document.getElementById("resultSubtext");
    const playAgainBtn = document.getElementById("playAgainBtn");

    // =========================================================
    // RENDER QUESTION & ADAPTIVE LAYOUT
    // =========================================================
    function renderQuestion() {
      const q = questions[currentIndex];
      isAnswered = false;
      isPaused = false;
      pauseOverlay.classList.add("hidden");
      updatePauseIcons();

      // Update HUD
      questionCounter.innerHTML = `Question ${currentIndex + 1} <span class="font-medium text-slate-500">of ${questions.length}</span>`;
      scoreValue.textContent = score;
      const progressPct = ((currentIndex + 1) / questions.length) * 100;
      progressBar.style.width = `${progressPct}%`;

      // Meta Badges
      categoryBadge.textContent = q.category;
      timeLimitLabel.textContent = `${q.timer}s limit`;
      if (q.isWarmup) {
        warmupBadge.classList.remove("hidden");
      } else {
        warmupBadge.classList.add("hidden");
      }

      // Question Text
      questionText.textContent = q.question;

      // Reset Feedback Banner
      feedbackBanner.classList.add("hidden");
      feedbackBanner.innerHTML = "";

      // Render Code Block if present
      const hasCode = Boolean(q.code && q.code.trim().length > 0);
      if (hasCode) {
        codeContainer.classList.remove("hidden");
        codeFilename.textContent = q.filename || "snippet.js";
        renderCodeLines(q.code);
      } else {
        codeContainer.classList.add("hidden");
        codeTable.innerHTML = "";
      }

      // Render Image / SVG if present
      const hasImage = Boolean(q.image && q.image.trim().length > 0);
      if (hasImage) {
        imageContainer.classList.remove("hidden");
        imageContainer.innerHTML = q.image;
      } else {
        imageContainer.classList.add("hidden");
        imageContainer.innerHTML = "";
      }

      // ADAPTIVE DESKTOP LAYOUT:
      // 1. Split 2-Column Layout when code or image exists (Left: Question+Media, Right: Options)
      // 2. Centered 2-Column Grid when text-only / warmup (Top: Question, Bottom: 2-col options)
      const isSplitLayout = hasCode || hasImage;
      if (isSplitLayout) {
        quizBody.className =
          "p-4 sm:p-6 md:p-7 flex flex-col md:flex-row md:items-start gap-4 sm:gap-5 md:gap-7 min-h-0 animate-enter";
        questionPane.className = "flex flex-col gap-3 sm:gap-4 min-w-0 md:flex-[1.15]";
        optionsPane.className = "flex flex-col gap-2.5 sm:gap-3 min-w-0 md:flex-1";
        optionsHeader.classList.remove("md:hidden");
        optionsHeader.classList.add("md:flex");
        optionsGrid.className = "grid grid-cols-1 gap-2.5 sm:gap-3";
      } else {
        quizBody.className =
          "p-4 sm:p-6 md:p-8 flex flex-col gap-5 sm:gap-6 min-h-0 animate-enter";
        questionPane.className = "flex flex-col gap-3 sm:gap-4 min-w-0 max-w-3xl";
        optionsPane.className = "flex flex-col gap-2.5 sm:gap-3 min-w-0";
        optionsHeader.classList.add("md:hidden");
        optionsHeader.classList.remove("md:flex");
        optionsGrid.className = "grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4";
      }

      optionsHintCount.textContent = `1–${q.options.length} to pick`;
      shortcutHint.textContent = `Keys 1–${q.options.length} to pick · P to pause`;
      mobileStatusHint.textContent = q.isWarmup
        ? "Pick either to kick off!"
        : "Tap an option to answer";

      // Render Option Buttons
      optionsGrid.innerHTML = "";
      q.options.forEach((optText, idx) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.dataset.index = idx;
        btn.className = [
          "option-card w-full min-h-[54px] sm:min-h-[60px] shrink-0 rounded-xl sm:rounded-2xl",
          "px-3.5 py-3 sm:px-4 sm:py-3.5 text-left flex items-center gap-3",
          "focus:outline-none focus:ring-2 focus:ring-emerald-600",
          q.isWarmup ? "md:min-h-[76px] md:px-5" : "",
        ].join(" ");

        btn.innerHTML = `
          <span class="option-badge shrink-0 w-7 h-7 sm:w-8 sm:h-8 rounded-lg border border-slate-300 bg-slate-50 font-mono text-xs sm:text-sm font-bold text-[#18211d] flex items-center justify-center">
            ${OPTION_LETTERS[idx] || idx + 1}
          </span>
          <span class="option-label flex-1 text-sm sm:text-[15px] font-semibold text-[#18211d] leading-snug">
            ${escapeHtml(optText)}
          </span>
          <span class="option-status-icon shrink-0 w-5 h-5 flex items-center justify-center"></span>
        `;

        btn.addEventListener("click", () => handleOptionSelect(idx));
        optionsGrid.appendChild(btn);
      });

      // Reset Next Button
      nextBtn.disabled = true;
      nextBtn.textContent =
        currentIndex === questions.length - 1 ? "Finish Quiz →" : "Next question →";

      // Start Countdown Timer
      startTimer(q.timer);
    }

    // Safely render code with line numbers
    function renderCodeLines(codeString) {
      const lines = codeString.split("\n");
      codeTable.innerHTML = lines
        .map(
          (line, i) => `
          <tr>
            <td class="select-none pr-4 text-right text-slate-500 align-top w-6">${i + 1}</td>
            <td class="whitespace-pre text-[#e8f5ee]">${escapeHtml(line)}</td>
          </tr>
        `
        )
        .join("");
    }

    function escapeHtml(str) {
      return String(str)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
    }

    // =========================================================
    // TIMER LOGIC
    // =========================================================
    function startTimer(duration) {
      clearInterval(timerInterval);
      timeLeft = duration;
      updateTimerUI(duration);

      timerInterval = setInterval(() => {
        if (isPaused || isAnswered) return;
        timeLeft -= 1;
        totalTimeSpent += 1;
        updateTimerUI(duration);

        if (timeLeft <= 0) {
          clearInterval(timerInterval);
          handleTimeout();
        }
      }, 1000);
    }

    function updateTimerUI(totalDuration) {
      const safeLeft = Math.max(0, timeLeft);
      timerText.textContent = `${safeLeft}s`;

      const fraction = safeLeft / totalDuration;
      const offset = CIRCLE_CIRCUMFERENCE * (1 - fraction);
      timerCircle.style.strokeDashoffset = offset;

      // Color transitions: Teal -> Amber -> Coral Red
      if (fraction > 0.5) {
        timerCircle.style.stroke = "#2f856d";
      } else if (fraction > 0.25) {
        timerCircle.style.stroke = "#d97706";
      } else {
        timerCircle.style.stroke = "#dc2626";
      }
    }

    // =========================================================
    // OPTION SELECTION & TIMEOUT HANDLING
    // =========================================================
    function handleOptionSelect(selectedIndex) {
      if (isAnswered || isPaused) return;
      isAnswered = true;
      clearInterval(timerInterval);

      const q = questions[currentIndex];
      const selectedText = q.options[selectedIndex];
      const buttons = Array.from(optionsGrid.querySelectorAll("button.option-card"));

      if (q.isWarmup) {
        // Warmup: Any choice is celebrated in green without penalizing score
        buttons.forEach((btn, idx) => {
          btn.disabled = true;
          if (idx === selectedIndex) {
            markOptionCorrect(btn);
          } else {
            btn.classList.add("state-dimmed");
          }
        });
        showFeedback("correct", "Awesome energy! Let's jump into Question 2.");
      } else {
        const isCorrect = selectedText === q.answer;
        if (isCorrect) {
          score += 1;
          scoreValue.textContent = score;
        }

        buttons.forEach((btn, idx) => {
          btn.disabled = true;
          const optVal = q.options[idx];
          if (optVal === q.answer) {
            markOptionCorrect(btn);
          } else if (idx === selectedIndex && !isCorrect) {
            markOptionWrong(btn);
          } else {
            btn.classList.add("state-dimmed");
          }
        });

        if (isCorrect) {
          showFeedback("correct", "Spot on! +1 point added to your score.");
        } else {
          showFeedback("wrong", `Not quite — the correct answer is "${q.answer}".`);
        }
      }

      nextBtn.disabled = false;
      mobileStatusHint.textContent = "Ready for the next one!";
    }

    function handleTimeout() {
      if (isAnswered) return;
      isAnswered = true;

      const q = questions[currentIndex];
      const buttons = Array.from(optionsGrid.querySelectorAll("button.option-card"));

      buttons.forEach((btn, idx) => {
        btn.disabled = true;
        if (q.options[idx] === q.answer) {
          markOptionCorrect(btn);
        } else {
          btn.classList.add("state-dimmed");
        }
      });

      if (q.isWarmup) {
        showFeedback("correct", "Time's up on the warmup — let's dive right into Level 1!");
      } else {
        showFeedback("wrong", `Time's up! The correct answer was "${q.answer}".`);
      }

      nextBtn.disabled = false;
      mobileStatusHint.textContent = "Time's up — tap Next";
    }

    function markOptionCorrect(btn) {
      btn.classList.add("state-correct");
      const badge = btn.querySelector(".option-badge");
      badge.classList.remove("bg-slate-50", "border-slate-300");
      badge.classList.add("bg-emerald-600", "text-white", "border-emerald-700");
      btn.querySelector(".option-status-icon").innerHTML = `
        <svg class="w-5 h-5 text-emerald-700" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
          <polyline points="20 6 9 17 4 12"></polyline>
        </svg>
      `;
    }

    function markOptionWrong(btn) {
      btn.classList.add("state-wrong");
      const badge = btn.querySelector(".option-badge");
      badge.classList.remove("bg-slate-50", "border-slate-300");
      badge.classList.add("bg-red-600", "text-white", "border-red-700");
      btn.querySelector(".option-status-icon").innerHTML = `
        <svg class="w-5 h-5 text-red-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
          <line x1="18" y1="6" x2="6" y2="18"></line>
          <line x1="6" y1="6" x2="18" y2="18"></line>
        </svg>
      `;
    }

    function showFeedback(type, message) {
      feedbackBanner.classList.remove("hidden");
      if (type === "correct") {
        feedbackBanner.className =
          "rounded-xl px-3.5 py-2.5 text-xs sm:text-sm font-semibold border-2 border-emerald-700 bg-emerald-50 text-emerald-900 flex items-center gap-2";
        feedbackBanner.innerHTML = `<span>✅</span><span>${escapeHtml(message)}</span>`;
      } else {
        feedbackBanner.className =
          "rounded-xl px-3.5 py-2.5 text-xs sm:text-sm font-semibold border-2 border-red-600 bg-red-50 text-red-900 flex items-center gap-2";
        feedbackBanner.innerHTML = `<span>❌</span><span>${escapeHtml(message)}</span>`;
      }
    }

    // =========================================================
    // NAVIGATION, PAUSE & RESULTS
    // =========================================================
    function goToNext() {
      if (!isAnswered || isPaused) return;
      if (currentIndex < questions.length - 1) {
        currentIndex += 1;
        renderQuestion();
      } else {
        showResults();
      }
    }

    function togglePause() {
      if (resultsScreen.classList.contains("flex")) return;
      isPaused = !isPaused;
      pauseOverlay.classList.toggle("hidden", !isPaused);
      updatePauseIcons();
    }

    function updatePauseIcons() {
      if (isPaused) {
        pauseIcon.classList.add("hidden");
        playIcon.classList.remove("hidden");
        pauseBtn.setAttribute("aria-label", "Resume quiz");
      } else {
        pauseIcon.classList.remove("hidden");
        playIcon.classList.add("hidden");
        pauseBtn.setAttribute("aria-label", "Pause quiz");
      }
    }

    function showResults() {
      clearInterval(timerInterval);
      hudBar.classList.add("hidden");
      quizCard.classList.add("hidden");
      resultsScreen.classList.remove("hidden");
      resultsScreen.classList.add("flex");

      const scoredTotal = questions.filter((q) => !q.isWarmup).length;
      const accuracy = Math.round((score / scoredTotal) * 100);

      finalScore.textContent = `${score}/${scoredTotal}`;
      finalAccuracy.textContent = `${accuracy}%`;
      finalTime.textContent = `${totalTimeSpent}s`;

      if (accuracy >= 85) {
        resultHeadline.textContent = "Outstanding Mastery! 🚀";
        resultSubtext.textContent = "You crushed Level 1 with speed and precision.";
      } else if (accuracy >= 60) {
        resultHeadline.textContent = "Solid Performance! ⚡";
        resultSubtext.textContent = "Great foundation — a quick replay will lock in 100%.";
      } else {
        resultHeadline.textContent = "Good Warmup Run! 💪";
        resultSubtext.textContent = "Review the code snippets and give Level 1 another shot.";
      }
    }

    function restartQuiz() {
      currentIndex = 0;
      score = 0;
      totalTimeSpent = 0;
      resultsScreen.classList.add("hidden");
      resultsScreen.classList.remove("flex");
      hudBar.classList.remove("hidden");
      quizCard.classList.remove("hidden");
      renderQuestion();
    }

    // =========================================================
    // EVENT LISTENERS & KEYBOARD SHORTCUTS
    // =========================================================
    nextBtn.addEventListener("click", goToNext);
    pauseBtn.addEventListener("click", togglePause);
    resumeBtn.addEventListener("click", togglePause);
    playAgainBtn.addEventListener("click", restartQuiz);

    document.addEventListener("keydown", (e) => {
      if (resultsScreen.classList.contains("flex")) return;

      const key = e.key.toLowerCase();
      if (key === "p") {
        e.preventDefault();
        togglePause();
        return;
      }

      if (isPaused) return;

      const q = questions[currentIndex];
      const num = parseInt(e.key, 10);
      if (!isNaN(num) && num >= 1 && num <= q.options.length && !isAnswered) {
        e.preventDefault();
        handleOptionSelect(num - 1);
      } else if ((e.key === "Enter" || e.key === "ArrowRight") && isAnswered) {
        e.preventDefault();
        goToNext();
      }
    });

    // Initialize App on Load
    window.addEventListener("DOMContentLoaded", renderQuestion);
  </script>
</body>
</html>
