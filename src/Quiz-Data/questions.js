// Tip: If Fifo.png doesn't load after building for production,
// import it like: import fifoImg from "../assets/Fifo.png";
// and use `image: fifoImg` on question 15.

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
    category: "Arrays",
    question: "Consider the following 3 × 3 array. What is the value of arr[1][2]?",
    code: `let arr = [
  [10, 20, 30],
  [40, 50, 60],
  [70, 80, 90]
];`,
    image: "",
    options: ["20", "50", "60", "80"],
    answer: "60",
    timer: 20,
  },
  {
    id: 2,
    category: "JavaScript",
    question: "What will be the output of the following JavaScript code?",
    code: `console.log(typeof null);`,
    image: "",
    options: ["null", "undefined", "object", "boolean"],
    answer: "object",
    timer: 15,
  },
  {
    id: 3,
    category: "JavaScript",
    question:
      "Which array method creates a new array populated with the results of calling a provided function on every element?",
    code: "",
    image: "",
    options: ["forEach()", "map()", "filter()", "reduce()"],
    answer: "map()",
    timer: 15,
  },
  {
    id: 4,
    category: "JavaScript",
    question: "What is the output of this snippet?",
    code: `const nums = [1, 2, 3, 4];
const result = nums.filter(n => n % 2 === 0);
console.log(result);`,
    image: "",
    options: ["[1, 3]", "[2, 4]", "[true, false, true, false]", "6"],
    answer: "[2, 4]",
    timer: 20,
  },
  {
    id: 5,
    category: "React",
    question:
      "In React, which hook is used to manage state inside a functional component?",
    code: "",
    image: "",
    options: ["useEffect", "useContext", "useState", "useRef"],
    answer: "useState",
    timer: 15,
  },
  {
    id: 6,
    category: "JavaScript",
    question: "What does the following code log to the console?",
    code: `let a = [1, 2, 3];
let b = [...a, 4, 5];
console.log(b.length);`,
    image: "",
    options: ["3", "4", "5", "undefined"],
    answer: "5",
    timer: 30,
  },
  {
    id: 7,
    category: "Web APIs",
    question:
      "Which method is used to convert a JSON string into a JavaScript object?",
    code: "",
    image: "",
    options: [
      "JSON.stringify()",
      "JSON.parse()",
      "JSON.object()",
      "JSON.convert()",
    ],
    answer: "JSON.parse()",
    timer: 25,
  },
  {
    id: 8,
    category: "JavaScript",
    question: "What will the following expression evaluate to?",
    code: `"5" + 3`,
    image: "",
    options: ["8", '"53"', "NaN", "TypeError"],
    answer: '"53"',
    timer: 30,
  },
  {
    id: 9,
    category: "HTTP",
    question:
      "Which HTTP status code indicates that a requested resource was not found?",
    code: "",
    image: "",
    options: ["200", "301", "404", "500"],
    answer: "404",
    timer: 30,
  },
  {
    id: 10,
    category: "DSA",
    question:
      "What is the time complexity of searching for an element in a balanced Binary Search Tree (BST)?",
    code: "",
    image: "",
    options: ["O(1)", "O(log n)", "O(n)", "O(n log n)"],
    answer: "O(log n)",
    timer: 20,
  },
  {
    id: 11,
    category: "JavaScript",
    question: "What is the output of this loop?",
    code: `let sum = 0;
for (let i = 1; i <= 4; i++) {
  sum += i;
}
console.log(sum);`,
    image: "",
    options: ["6", "10", "12", "4"],
    answer: "10",
    timer: 20,
  },
  {
    id: 12,
    category: "JavaScript",
    question:
      "Which keyword is used to declare a block-scoped variable in JavaScript whose value cannot be reassigned?",
    code: "",
    image: "",
    options: ["var", "let", "const", "static"],
    answer: "const",
    timer: 30,
  },
  {
    id: 13,
    category: "CSS",
    question:
      "Which CSS property is used to create a flexible box layout container?",
    code: "",
    image: "",
    options: [
      "display: grid",
      "display: flex",
      "position: relative",
      "float: left",
    ],
    answer: "display: flex",
    timer: 30,
  },
  {
    id: 14,
    category: "JavaScript",
    question: "What will be logged?",
    code: `const obj = { x: 10, y: 20 };
const { x, y } = obj;
console.log(x + y);`,
    image: "",
    options: ["10", "20", "30", "undefined"],
    answer: "30",
    timer: 30,
  },
  {
    id: 15,
    category: "DSA",
    question:
      "Which data structure follows the First-In, First-Out (FIFO) principle?",
    code: "",
    image: "src/assets/Fifo.png",
    options: ["Stack", "Queue", "Tree", "Graph"],
    answer: "Queue",
    timer: 30,
  },
];

export default questions;
