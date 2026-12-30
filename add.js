// Part 1: Add an assignment.
//
// Shared with list.js and change.js:
//   loadAssignments()      returns the array of saved assignments
//   saveAssignments(array) saves the whole array
//   renderList()           written in list.js; redraws the list after a change
//
// One assignment looks like this:
//   { id: "1767000000000", course: "CSE 101", task: "Lab report 2", due: "2026-01-15", done: false }
// "due" is YYYY-MM-DD, so comparing the text also compares the dates.

const STORAGE_KEY = "assignments";

function loadAssignments() {
  return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
}

function saveAssignments(assignments) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(assignments));
}

const addForm = document.getElementById("add-form");
const addMessage = document.getElementById("add-message");

const addFields = [
  { input: document.getElementById("course"), emptyError: "Enter the course code.", maxLength: 15 },
  { input: document.getElementById("task"), emptyError: "Enter what to do.", maxLength: 200 },
  { input: document.getElementById("due"), emptyError: "Choose the due date." },
];

// Today as YYYY-MM-DD in the user's own time zone.
function getToday() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return now.getFullYear() + "-" + month + "-" + day;
}

// The calendar does not offer days before today.
document.getElementById("due").min = getToday();

function isTooLong(field) {
  return field.maxLength !== undefined && field.input.value.trim().length > field.maxLength;
}

// Returns the error message for a field, or "" when the field is fine.
function checkField(field) {
  // trim() makes a field with only spaces count as empty.
  const value = field.input.value.trim();
  if (value === "") return field.emptyError;
  if (isTooLong(field)) {
    return "Use " + field.maxLength + " characters or fewer. Now: " + value.length + ".";
  }
  // A date can still be typed by hand, so check it here too.
  if (field.input.type === "date" && value < getToday()) {
    return "The due date cannot be before today.";
  }
  return "";
}

// Shows the message under a field, or clears it when the message is empty.
function setFieldError(input, message) {
  const errorElement = document.getElementById(input.id + "-error");
  errorElement.textContent = message;
  errorElement.hidden = message === "";
  input.setAttribute("aria-invalid", message !== "");
}

addForm.addEventListener("submit", function (event) {
  event.preventDefault();
  addMessage.textContent = "";

  for (const field of addFields) {
    setFieldError(field.input, checkField(field));
  }
  const firstWrong = addFields.find((field) => checkField(field) !== "");
  if (firstWrong) {
    firstWrong.input.focus();
    return;
  }

  const [course, task, due] = addFields.map((field) => field.input.value.trim());
  const assignment = {
    id: String(Date.now()),
    course: course.toUpperCase(),
    task: task,
    due: due,
    done: false,
  };
  saveAssignments([...loadAssignments(), assignment]);

  addForm.reset();
  addFields[0].input.focus();
  addMessage.textContent = assignment.course + " assignment added.";

  // Clear the search, or it could hide the assignment that was just added.
  document.getElementById("search").value = "";

  // list.js may not be merged yet, so check before calling it.
  if (typeof renderList === "function") {
    renderList();
  }
});

// While typing: warn as soon as the text is too long, and clear an error once it is fixed.
for (const field of addFields) {
  field.input.addEventListener("input", function () {
    const message = checkField(field);
    if (message === "" || isTooLong(field)) {
      setFieldError(field.input, message);
    }
  });
}
