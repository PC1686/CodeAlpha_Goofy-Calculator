const expressionDisplay = document.querySelector("#expression");
const resultDisplay = document.querySelector("#result");
const keys = document.querySelectorAll(".key");

let expression = "";
let hasFinalResult = false;

const operators = ["+", "-", "*", "/"];

function formatExpression(value) {
  return value
    .replaceAll("*", "×")
    .replaceAll("/", "÷")
    .replaceAll("-", "−");
}

function updateDisplay(preview = true) {
  expressionDisplay.textContent = expression ? formatExpression(expression) : "Ready?";

  if (!expression) {
    resultDisplay.textContent = "0";
    return;
  }

  if (preview) {
    const result = calculateExpression(expression);
    resultDisplay.textContent = result === null ? "…" : result;
  }
}

function getLastNumber() {
  return expression.split(/[+\-*/]/).pop();
}

function appendValue(value) {
  if (hasFinalResult && !operators.includes(value)) {
    expression = "";
  }

  hasFinalResult = false;

  if (value === ".") {
    const lastNumber = getLastNumber();
    if (lastNumber.includes(".")) {
      wiggleDisplay();
      return;
    }

    if (!lastNumber) {
      expression += "0";
    }
  }

  if (operators.includes(value)) {
    if (!expression && value !== "-") {
      wiggleDisplay();
      return;
    }

    const lastCharacter = expression.at(-1);
    if (operators.includes(lastCharacter)) {
      expression = expression.slice(0, -1);
    }
  }

  expression += value;
  updateDisplay();
}

function clearCalculator() {
  expression = "";
  hasFinalResult = false;
  updateDisplay();
}

function deleteLast() {
  expression = expression.slice(0, -1);
  hasFinalResult = false;
  updateDisplay();
}

function applyPercent() {
  if (!expression || operators.includes(expression.at(-1))) {
    wiggleDisplay();
    return;
  }

  const lastNumber = getLastNumber();
  expression = `${expression.slice(0, -lastNumber.length)}${Number(lastNumber) / 100}`;
  updateDisplay();
}

function calculateExpression(value) {
  if (!value || operators.includes(value.at(-1))) {
    return null;
  }

  const sanitizedExpression = value
    .split(/([+\-*/])/)
    .map((part) => {
      if (operators.includes(part) || part === "") {
        return part;
      }

      return Number(part).toString();
    })
    .join("");

  try {
    const total = Function(`"use strict"; return (${sanitizedExpression})`)();
    if (!Number.isFinite(total)) {
      return "Nope ÷0";
    }

    return Number.parseFloat(total.toFixed(10)).toString();
  } catch {
    return null;
  }
}

function showFinalResult() {
  const result = calculateExpression(expression);

  if (result === null) {
    wiggleDisplay();
    return;
  }

  expressionDisplay.textContent = expression ? formatExpression(expression) : "Ready?";
  resultDisplay.textContent = result;
  expression = result.startsWith("Nope") ? "" : result;
  hasFinalResult = true;
}

function wiggleDisplay() {
  resultDisplay.animate(
    [
      { transform: "translateX(0)" },
      { transform: "translateX(-8px)" },
      { transform: "translateX(8px)" },
      { transform: "translateX(0)" },
    ],
    { duration: 220, easing: "ease-in-out" },
  );
}

function handleAction(action) {
  if (action === "clear") {
    clearCalculator();
  }

  if (action === "delete") {
    deleteLast();
  }

  if (action === "percent") {
    applyPercent();
  }

  if (action === "equals") {
    showFinalResult();
  }
}

function flashKey(value, action) {
  const selector = action ? `[data-action="${action}"]` : `[data-value="${value}"]`;
  const key = document.querySelector(selector);

  if (!key) {
    return;
  }

  key.classList.add("pressed");
  setTimeout(() => key.classList.remove("pressed"), 120);
}

keys.forEach((key) => {
  key.addEventListener("click", () => {
    const { value, action } = key.dataset;

    if (value) {
      appendValue(value);
    }

    if (action) {
      handleAction(action);
    }
  });
});

document.addEventListener("keydown", (event) => {
  const { key } = event;

  if (/^\d$/.test(key) || key === ".") {
    appendValue(key);
    flashKey(key);
    return;
  }

  if (operators.includes(key)) {
    appendValue(key);
    flashKey(key);
    return;
  }

  if (key === "Enter" || key === "=") {
    event.preventDefault();
    showFinalResult();
    flashKey(null, "equals");
    return;
  }

  if (key === "Backspace") {
    deleteLast();
    flashKey(null, "delete");
    return;
  }

  if (key === "Escape" || key.toLowerCase() === "c") {
    clearCalculator();
    flashKey(null, "clear");
    return;
  }

  if (key === "%") {
    applyPercent();
    flashKey(null, "percent");
  }
});

updateDisplay();
