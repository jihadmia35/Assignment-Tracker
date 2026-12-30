// Part 2: List and search.
//
// Uses loadAssignments() from add.js.
// Exposes renderList() for add.js and change.js to call after a change.
// Part 3 (change.js) adds the edit, delete, and Done buttons to each item.
// Wrapped in an IIFE so none of these names collide with change.js globals.

(function () {
  const listElement = document.getElementById("assignment-list");
  const emptyMessage = document.getElementById("empty-message");
  const searchInput = document.getElementById("search");

  // Nearest due date first. Done assignments stay below the ones still to do.
  function sortAssignments(assignments) {
    return [...assignments].sort(function (a, b) {
      const aDone = Boolean(a.done);
      const bDone = Boolean(b.done);
      if (aDone !== bDone) return aDone ? 1 : -1;

      // "due" is YYYY-MM-DD, so comparing the text also compares the dates.
      const aDue = String(a.due || "");
      const bDue = String(b.due || "");
      if (aDue !== bDue) return aDue < bDue ? -1 : 1;

      return String(a.id || "").localeCompare(String(b.id || ""));
    });
  }

  function todayString() {
    const now = new Date();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");
    return now.getFullYear() + "-" + month + "-" + day;
  }

  function nextDayString(today) {
    const [year, month, day] = today.split("-").map(Number);
    const date = new Date(year, month - 1, day + 1);
    const nextMonth = String(date.getMonth() + 1).padStart(2, "0");
    const nextDate = String(date.getDate()).padStart(2, "0");
    return date.getFullYear() + "-" + nextMonth + "-" + nextDate;
  }

  function formatDue(due) {
    const parts = String(due || "").split("-").map(Number);
    if (parts.length !== 3 || parts.some(isNaN)) return String(due || "");
    const date = new Date(parts[0], parts[1] - 1, parts[2]);
    return date.toLocaleDateString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  }

  function dueLabel(assignment, today) {
    if (assignment.done) return "Done";
    if (assignment.due < today) return "Overdue";
    if (assignment.due === today) return "Due today";
    if (assignment.due === nextDayString(today)) return "Due tomorrow";
    return "Due";
  }

  function createAssignmentItem(assignment, today) {
    const item = document.createElement("li");
    item.dataset.id = String(assignment.id);
    item.className =
      "rounded-xl border border-stone-200 bg-white p-4 shadow-sm" +
      (assignment.done ? " opacity-70" : "");

    const header = document.createElement("div");
    header.className = "flex flex-wrap items-start justify-between gap-2";

    const info = document.createElement("div");
    info.className = "flex flex-wrap items-center gap-2";

    const course = document.createElement("span");
    course.className =
      "rounded-md bg-emerald-100 px-2 py-0.5 text-sm font-semibold text-emerald-900" +
      (assignment.done ? " line-through" : "");
    course.textContent = String(assignment.course || "");

    const due = document.createElement("span");
    due.className = "text-sm text-stone-600";
    due.textContent = formatDue(assignment.due);

    const badge = document.createElement("span");
    const label = dueLabel(assignment, today);
    const badgeStyle =
      label === "Overdue"
        ? "bg-red-100 text-red-800"
        : label === "Due today" || label === "Due tomorrow"
          ? "bg-amber-100 text-amber-900"
          : label === "Done"
            ? "bg-stone-200 text-stone-700"
            : "bg-stone-100 text-stone-700";
    badge.className = "rounded-full px-2 py-0.5 text-xs font-medium " + badgeStyle;
    badge.textContent = label;

    info.append(course, due, badge);

    // Placeholder container for the buttons added by change.js.
    const actions = document.createElement("div");
    actions.className = "flex flex-wrap items-center gap-2";
    actions.dataset.assignmentActions = "";

    header.append(info, actions);

    const task = document.createElement("p");
    task.className =
      "mt-2 whitespace-pre-wrap text-stone-800" + (assignment.done ? " line-through" : "");
    task.textContent = String(assignment.task || "");

    item.append(header, task);
    return item;
  }

  function renderList() {
    const query = searchInput.value.trim().toUpperCase();
    const today = todayString();
    const assignments = sortAssignments(loadAssignments()).filter(function (assignment) {
      return String(assignment.course || "").toUpperCase().includes(query);
    });

    const fragment = document.createDocumentFragment();
    for (const assignment of assignments) {
      fragment.append(createAssignmentItem(assignment, today));
    }

    listElement.replaceChildren(fragment);
    emptyMessage.hidden = assignments.length > 0;
    emptyMessage.textContent = query
      ? "No assignments match this course code."
      : "No assignments to show.";
  }

  searchInput.addEventListener("input", renderList);
  renderList();

  window.renderList = renderList;
})();
