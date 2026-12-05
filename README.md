⚡ Interactive Quiz Application
A sleek, modern, and responsive Quiz Application built with React, Vite, and Tailwind CSS v4. Designed with a glassmorphic dark-mode UI, smooth micro-interactions, keyboard navigation, and a real-time SVG countdown timer.

✨ Features
Modern Dark-Mode UI: Crafted with frosted glassmorphism (backdrop-blur), ambient background glows, and smooth slide-up transitions.
Dynamic SVG Countdown Timer: Circular progress ring that shifts colors dynamically (Indigo  Amber  Pulsing Rose) as time runs out, complete with pause/resume functionality.
Full Keyboard Accessibility:
Press 1–4 or A–D to select an answer.
Press Enter to advance to the next question.
Auto-Advance on Timeout: Automatically reveals the correct answer and advances to the next question if the timer hits zero.
Comprehensive Results & Review: Displays final percentage score, performance badge, stat breakdown (Correct, Incorrect, Timed Out), and a full question-by-question review.
Image Support: Easily attach optional images to any question card.

🛠️ Tech Stack
Framework: React 19
Build Tool: Vite
Styling: Tailwind CSS v4 (@tailwindcss/vite)
Typography: Plus Jakarta Sans & JetBrains Mono

🚀 Getting Started
Prerequisites
Make sure you have Node.js (v18 or higher recommended) and npm installed on your machine.
Installation
Clone the repository:
git clone https://github.com/your-username/quiz-app.git
cd quiz-app
Install dependencies:
npm install
Start the development server:
npm run dev
Open your browser and navigate to http://localhost:5173/.

📂 Project Structure
Quiz-app/
├── public/                 # Static assets
├── src/
│   ├── Quiz-Data/
│   │   └── questions.js    # Quiz questions, options, answers, and custom timers
│   ├── App.css             # Custom stylesheet imports
│   ├── App.jsx             # Main quiz engine, timer logic, and UI components
│   ├── index.css           # Tailwind CSS entry point
│   └── main.jsx            # React DOM root
├── index.html              # HTML entry template
├── package.json            # Project metadata and scripts
└── vite.config.js          # Vite configuration

📝 Customizing Questions
You can easily add, edit, or remove questions by modifying src/Quiz-Data/questions.js. Each question object supports the following schema:
const questions = [
  {
    id: 1,
    question: "Which hook is used to manage side effects in React?",
    options: ["useState", "useEffect", "useContext", "useReducer"],
    answer: "useEffect",
    timer: 20, // Optional: custom time in seconds (defaults to 30s)
    image: "/path/to/image.png" // Optional: displays an image below the question
  },
  // Add more questions here...
];

export default questions;

📜 Available Scripts
Command
Description
npm run dev
Starts the local Vite development server with Hot Module Replacement (HMR).
npm run build
Bundles the application for production into the dist/ folder.
npm run preview
Locally previews the production build.
npm run lint
Runs ESLint to check for code quality and syntax issues.


📄 License
This project is open-source and available under the MIT License.
