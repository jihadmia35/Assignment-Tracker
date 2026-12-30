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
  { input: document.getElementById("course"), error: "Enter the course code." },
  { input: document.getElementById("task"), error: "Enter what to do." },
  { input: document.getElementById("due"), error: "Choose the due date." },
];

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

  // trim() makes a field with only spaces count as empty.
  const emptyFields = addFields.filter((field) => field.input.value.trim() === "");
  for (const field of addFields) {
    setFieldError(field.input, emptyFields.includes(field) ? field.error : "");
  }
  if (emptyFields.length > 0) {
    emptyFields[0].input.focus();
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

// Clear a field's error as soon as the user fills it in.
for (const field of addFields) {
  field.input.addEventListener("input", function () {
    if (field.input.value.trim() !== "") {
      setFieldError(field.input, "");
    }
  });
}
