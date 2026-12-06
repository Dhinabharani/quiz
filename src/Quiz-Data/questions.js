

const questions = [
  {
    id: 0,
    category: "JavaScript",
    question: "What is the exact output order of this event loop snippet?",
    code: `console.log("A");
setTimeout(() => console.log("B"), 0);
Promise.resolve()
  .then(() => console.log("C"))
  .then(() => console.log("D"));
console.log("E");`,
    image: "",
    options: [
      "A, E, C, D, B",
      "A, E, B, C, D",
      "A, C, D, E, B",
      "A, E, C, B, D",
    ],
    answer: "A, E, C, D, B",
    timer: 30,
  },
  {
    id: 1,
    category: "Arrays",
    question: "What will be logged after mutating this 2D array?",
    code: `const grid = Array(3).fill([0, 0]);
grid[0][1] = 9;
console.log(grid[2][1]);`,
    image: "",
    options: ["0", "9", "undefined", "TypeError"],
    answer: "9",
    timer: 25,
  },
  {
    id: 2,
    category: "JavaScript",
    question: "What do these two comparisons log to the console?",
    code: `console.log([] == ![]);
console.log([] === ![]);`,
    image: "",
    options: ["true, false", "false, false", "true, true", "false, true"],
    answer: "true, false",
    timer: 30,
  },
  {
    id: 3,
    category: "JavaScript",
    question: "What will this snippet output when invoked with .call()?",
    code: `const obj = {
  val: 42,
  getVal() {
    return () => this.val;
  },
};
const fn = obj.getVal();
console.log(fn.call({ val: 99 }));`,
    image: "",
    options: ["99", "42", "undefined", "TypeError"],
    answer: "42",
    timer: 30,
  },
  {
    id: 4,
    category: "JavaScript",
    question: "What is the output of passing parseInt directly to map()?",
    code: `console.log(["10", "10", "10"].map(parseInt));`,
    image: "",
    options: [
      "[10, 10, 10]",
      "[10, NaN, 2]",
      "[10, 1, 2]",
      "[NaN, NaN, NaN]",
    ],
    answer: "[10, NaN, 2]",
    timer: 30,
  },
  {
    id: 5,
    category: "React",
    question:
      "In React 18+, what will count be after handleClick executes once?",
    code: `const [count, setCount] = useState(0);
const handleClick = () => {
  setCount(count + 1);
  setCount((c) => c + 1);
  setCount(count + 1);
};`,
    image: "",
    options: ["1", "2", "3", "0"],
    answer: "1",
    timer: 35,
  },
  {
    id: 6,
    category: "JavaScript",
    question: "What happens when test() is called?",
    code: `let a = 10;
function test() {
  console.log(a);
  let a = 20;
}
test();`,
    image: "",
    options: ["10", "20", "undefined", "ReferenceError"],
    answer: "ReferenceError",
    timer: 25,
  },
  {
    id: 7,
    category: "Web APIs",
    question: "What string does JSON.stringify() return for this object?",
    code: `const data = {
  a: undefined,
  b: NaN,
  c: Infinity,
  d: () => 1,
};
console.log(JSON.stringify(data));`,
    image: "",
    options: [
      '{"b":null,"c":null}',
      '{"a":null,"b":null,"c":null,"d":null}',
      '{"b":"NaN","c":"Infinity"}',
      "Throws TypeError",
    ],
    answer: '{"b":null,"c":null}',
    timer: 35,
  },
  {
    id: 8,
    category: "JavaScript",
    question: "What will be logged when using objects as property keys?",
    code: `const a = {};
const b = { key: "b" };
const c = { key: "c" };
a[b] = 123;
a[c] = 456;
console.log(a[b]);`,
    image: "",
    options: ["123", "456", "undefined", "TypeError"],
    answer: "456",
    timer: 30,
  },
  {
    id: 9,
    category: "HTTP",
    question:
      "Which HTTP status code indicates that a conditional request header (such as If-Match) failed, commonly used for optimistic locking?",
    code: "",
    image: "",
    options: [
      "409 Conflict",
      "412 Precondition Failed",
      "422 Unprocessable Content",
      "428 Precondition Required",
    ],
    answer: "412 Precondition Failed",
    timer: 30,
  },
  {
    id: 10,
    category: "DSA",
    question:
      "What is the time complexity of building a binary heap in-place from an unsorted array of n elements using Floyd's bottom-up heapify algorithm?",
    code: "",
    image: "",
    options: ["O(log n)", "O(n)", "O(n log n)", "O(n²)"],
    answer: "O(n)",
    timer: 30,
  },
  {
    id: 11,
    category: "JavaScript",
    question: "What is the exact console output of this async/await snippet?",
    code: `async function foo() {
  console.log(1);
  await Promise.resolve();
  console.log(2);
}
console.log(3);
foo();
console.log(4);`,
    image: "",
    options: ["3, 1, 2, 4", "3, 1, 4, 2", "1, 3, 4, 2", "3, 4, 1, 2"],
    answer: "3, 1, 4, 2",
    timer: 30,
  },
  {
    id: 12,
    category: "React",
    question:
      "When a component re-renders due to a changed useEffect dependency, in what exact order do DOM paint, previous cleanup, and the new effect run?",
    code: "",
    image: "",
    options: [
      "Cleanup → DOM paint → New effect",
      "DOM paint → Cleanup → New effect",
      "New effect → Cleanup → DOM paint",
      "Cleanup → New effect → DOM paint",
    ],
    answer: "DOM paint → Cleanup → New effect",
    timer: 35,
  },
  {
    id: 13,
    category: "CSS",
    question:
      "A child with `position: relative; z-index: 9999;` sits inside a parent with `opacity: 0.99;`. Why can a positioned sibling of the parent with `z-index: 1;` render above the child?",
    code: "",
    image: "",
    options: [
      "opacity < 1 creates a new stacking context on the parent",
      "z-index does not apply to position: relative elements",
      "opacity disables z-index on all descendant elements",
      "Browsers ignore z-index values above 999 inside translucent parents",
    ],
    answer: "opacity < 1 creates a new stacking context on the parent",
    timer: 30,
  },
  {
    id: 14,
    category: "JavaScript",
    question: "What will destructuring with default values log here?",
    code: `const { a = 1, b = 2, c = 3 } = { a: undefined, b: null };
console.log(a, b, c);`,
    image: "",
    options: ["1 2 3", "undefined null 3", "1 null 3", "undefined 2 3"],
    answer: "1 null 3",
    timer: 25,
  },
  {
    id: 15,
    category: "DSA",
    question:
      "When implementing a FIFO Queue using two Stacks, what is the amortized time complexity of dequeue and the worst-case time complexity of a single dequeue?",
    code: "",
    image: "",
    options: [
      "Amortized O(1), Worst-case O(n)",
      "Amortized O(log n), Worst-case O(n)",
      "Amortized O(1), Worst-case O(1)",
      "Amortized O(n), Worst-case O(n²)",
    ],
    answer: "Amortized O(1), Worst-case O(n)",
    timer: 35,
  },
];

export default questions;
