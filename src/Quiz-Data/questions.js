

const questions = [
  {
    id: 0,
    question: "Are you guys ready for the quiz Level 1?",
    image: "",
    options: [
      "Yes"
    ],
    answer: "Yes",
    timer: 30
  },


  {
    id: 1,
    question: `Consider the following 3 × 3 array:

let arr = [
  [10, 20, 30],
  [40, 50, 60],
  [70, 80, 90]
];

What is the value of arr[1][2]?`,
    image: "",
    options: [
      "20",
      "50",
      "60",
      "80"
    ],
    answer: "60",
    timer: 20
  },


  {
    id: 2,
    question: `What will be the output of the following JavaScript code?

console.log(typeof null);`,
    image: "",
    options: [
      "null",
      "undefined",
      "object",
      "boolean"
    ],
    answer: "object",
    timer: 15
  },


  {
    id: 3,
    question: "Which array method creates a new array populated with the results of calling a provided function on every element?",
    image: "",
    options: [
      "forEach()",
      "map()",
      "filter()",
      "reduce()"
    ],
    answer: "map()",
    timer: 15
  },


  {
    id: 4,
    question: `What is the output of this snippet?

const nums = [1, 2, 3, 4];
const result = nums.filter(n => n % 2 === 0);
console.log(result);`,
    image: "",
    options: [
      "[1, 3]",
      "[2, 4]",
      "[true, false, true, false]",
      "6"
    ],
    answer: "[2, 4]",
    timer: 20
  },


  {
    id: 5,
    question: "In React, which hook is used to manage state inside a functional component?",
    image: "",
    options: [
      "useEffect",
      "useContext",
      "useState",
      "useRef"
    ],
    answer: "useState",
    timer: 15
  },


  {
    id: 6,
    question: `What does the following code log to the console?

let a = [1, 2, 3];
let b = [...a, 4, 5];
console.log(b.length);`,
    image: "",
    options: [
      "3",
      "4",
      "5",
      "Undefined"
    ],
    answer: "5",
    timer: 30
  },


  {
    id: 7,
    question: "Which method is used to convert a JSON string into a JavaScript object?",
    image: "",
    options: [
      "JSON.stringify()",
      "JSON.parse()",
      "JSON.object()",
      "JSON.convert()"
    ],
    answer: "JSON.parse()",
    timer: 25
  },


  {
    id: 8,
    question: `What will the following expression evaluate to?

"5" + 3`,
    image: "",
    options: [
      "8",
      "\"53\"",
      "NaN",
      "TypeError"
    ],
    answer: "\"53\"",
    timer: 30
  },


  {
    id: 9,
    question: "Which HTTP status code indicates that a requested resource was not found?",
    image: "",
    options: [
      "200",
      "301",
      "404",
      "500"
    ],
    answer: "404",
    timer: 30
  },

  {
    id: 10,
    question: "What is the time complexity of searching for an element in a balanced Binary Search Tree (BST)?",
    image: "",
    options: [
      "O(1)",
      "O(log n)",
      "O(n)",
      "O(n log n)"
    ],
    answer: "O(log n)",
    timer: 20
  },


  {
    id: 11,
    question: `What is the output of this loop?

let sum = 0;
for (let i = 1; i <= 4; i++) {
  sum += i;
}
console.log(sum);`,
    image: "",
    options: [
      "6",
      "10",
      "12",
      "4"
    ],
    answer: "10",
    timer: 20
  },



  {
    id: 12,
    question: "Which keyword is used to declare a block-scoped variable in JavaScript whose value cannot be reassigned?",
    image: "",
    options: [
      "var",
      "let",
      "const",
      "static"
    ],
    answer: "const",
    timer: 30
  },



  {
    id: 13,
    question: "Which CSS property is used to create a flexible box layout container?",
    image: "",
    options: [
      "display: grid",
      "display: flex",
      "position: relative",
      "float: left"
    ],
    answer: "display: flex",
    timer: 30
  },


  {
    id: 14,
    question: `What will be logged?

const obj = { x: 10, y: 20 };
const { x, y } = obj;
console.log(x + y);`,
    image: "",
    options: [
      "10",
      "20",
      "30",
      "undefined"
    ],
    answer: "30",
    timer: 30
  },


  {
    id: 15,
    question: "Which data structure follows the First-In, First-Out (FIFO) principle?",
    image: "src/assets/Fifo.png",
    options: [
      "Stack",
      "Queue",
      "Tree",
      "Graph"
    ],
    answer: "Queue",
    timer: 30
  }

];

export default questions;
