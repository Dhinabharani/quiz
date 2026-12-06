# ⚡ Interactive Quiz Application

A sleek, modern, and responsive **Quiz Application** built with **React 19, Vite, and Tailwind CSS v4**. Designed with a glassmorphic dark-mode UI, smooth micro-interactions, keyboard navigation, and a real-time SVG countdown timer.

## ✨ Features

- **Modern Dark-Mode UI:** Beautiful frosted glassmorphism effects with backdrop blur, ambient background glows, and smooth slide-up transitions.
- **Dynamic SVG Countdown Timer:** Circular progress ring with dynamic color changes (Indigo → Amber → Rose) as time runs out.
- **Pause & Resume:** Pause and resume the countdown timer whenever needed.
- **Keyboard Accessibility:**
  - Press `1–4` or `A–D` to select an answer.
  - Press `Enter` to move to the next question.
- **Auto-Advance on Timeout:** Automatically reveals the correct answer and advances when the timer reaches zero.
- **Comprehensive Results & Review:**
  - Final percentage score.
  - Performance badge.
  - Correct, incorrect, and timed-out statistics.
  - Complete question-by-question answer review.
- **Image Support:** Add optional images to individual question cards.
- **Responsive Design:** Optimized for desktop, tablet, and mobile devices.

## 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| React 19 | Frontend library |
| Vite | Development server and build tool |
| Tailwind CSS v4 | Styling and responsive design |
| JavaScript (ES6+) | Application logic |
| SVG | Dynamic circular countdown timer |
| Plus Jakarta Sans | Primary typography |
| JetBrains Mono | Monospace typography |

## 🚀 Getting Started

Follow these steps to run the project locally.

### Prerequisites

Make sure you have the following installed:

- [Node.js](https://nodejs.org/) (v18 or higher recommended)
- npm

### 1. Clone the Repository

```bash
git clone https://github.com/your-username/quiz-app.git
```

### 2. Navigate to the Project Directory

```bash
cd quiz-app
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Start the Development Server

```bash
npm run dev
```

### 5. Open in Browser

Visit:

```text
http://localhost:5173/
```

## 📂 Project Structure

```text
Quiz-app/
│
├── public/                  # Static assets
│
├── src/
│   ├── Quiz-Data/
│   │   └── questions.js     # Quiz questions and answers
│   │
│   ├── App.css              # Custom stylesheet imports
│   ├── App.jsx              # Main quiz engine and UI
│   ├── index.css            # Tailwind CSS entry point
│   └── main.jsx             # React DOM root
│
├── index.html               # HTML entry template
├── package.json             # Project dependencies and scripts
├── vite.config.js           # Vite configuration
└── README.md                # Project documentation
```

## 📝 Customizing Questions

You can easily add, edit, or remove questions by modifying:

`src/Quiz-Data/questions.js`

### Question Object Structure

Each question supports the following properties:

```javascript
const questions = [
  {
    id: 1,
    question: "Which hook is used to manage side effects in React?",
    options: [
      "useState",
      "useEffect",
      "useContext",
      "useReducer"
    ],
    answer: "useEffect",
    timer: 20,
    image: "/path/to/image.png"
  }
];

export default questions;
```

### Question Properties

| Property | Type | Description |
|---|---|---|
| `id` | Number | Unique question ID |
| `question` | String | Question text |
| `options` | Array | Available answer options |
| `answer` | String | Correct answer |
| `timer` | Number | Optional custom timer in seconds (default: 30) |
| `image` | String | Optional image path |

## 📜 Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Starts the development server with HMR |
| `npm run build` | Builds the application for production |
| `npm run preview` | Previews the production build |
| `npm run lint` | Runs ESLint to check code quality |

## 🎨 UI Highlights

- Glassmorphism-inspired interface.
- Smooth transitions and micro-interactions.
- Ambient gradient background effects.
- Animated countdown progress ring.
- Dynamic timer warning states.
- Clean and intuitive quiz navigation.
- Detailed results and answer review.

## 📌 Future Improvements

- [ ] Add different quiz categories.
- [ ] Add difficulty levels (Easy, Medium, Hard).
- [ ] Add a leaderboard.
- [ ] Store quiz history using localStorage.
- [ ] Add randomized questions and options.
- [ ] Add customizable quiz settings.

## 📄 License

This project is open-source and available under the [MIT License](LICENSE).

---

**Built with ❤️ using React, Vite, and Tailwind CSS.**
