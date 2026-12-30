// Part 3. In list.js, set li.dataset.id = assignment.id on each list item.
(() => {
  const list = document.getElementById("assignment-list");

  function applyChange(id, action) {
    const assignments = loadAssignments();
    const index = assignments.findIndex(item => item.id === id);
    if (index === -1) return;

    action(assignments[index], assignments, index);
    // renderList sorts pending assignments by date and places completed ones last.
    saveAssignments(assignments);
    renderList();
  }

  function button(label, colors, onClick) {
    const control = document.createElement("button");
    control.type = "button";
    control.textContent = label;
    control.className = "cursor-pointer rounded-lg px-3 py-2 text-sm font-medium " + colors;
    control.addEventListener("click", onClick);
    return control;
  }

  function addControls(actions, item) {
    const neutral = "border border-stone-300 hover:bg-stone-100";

    function editDate() {
      const date = document.createElement("input");
      date.type = "date";
      date.required = true;
      date.value = item.due;
      date.setAttribute("aria-label", "New due date for " + item.course);
      date.className = "rounded-lg border border-stone-400 px-2 py-1";

      const save = button("Save", "bg-emerald-800 text-white", () => {
        if (date.reportValidity()) {
          applyChange(item.id, current => { current.due = date.value; });
        }
      });
      const cancel = button("Cancel", neutral, () => {
        actions.replaceChildren(edit, done, remove);
        edit.focus();
      });
      actions.replaceChildren(date, save, cancel);
      date.focus();
    }

    const edit = button("Edit due date", neutral, editDate);
    const done = button(item.done ? "Undo Done" : "Done", "bg-emerald-800 text-white hover:bg-emerald-900", () => {
      applyChange(item.id, current => { current.done = !current.done; });
    });
    const remove = button("Delete", "text-red-700 hover:bg-red-50", () => {
      if (confirm("Delete " + item.course + " assignment “" + item.task + "”?")) {
        applyChange(item.id, (_, assignments, index) => assignments.splice(index, 1));
      }
    });
    actions.append(edit, done, remove);
  }

  // Search and renderList can replace the rows at any time.
  function attachControls() {
    const items = new Map(loadAssignments().map(item => [item.id, item]));
    for (const row of list.children) {
      const item = items.get(row.dataset.id);
      const actions = row.querySelector("[data-assignment-actions]");
      if (item && actions && !actions.childElementCount) {
        addControls(actions, item);
      }
    }
  }

  new MutationObserver(attachControls).observe(list, { childList: true });
  attachControls();
})();
