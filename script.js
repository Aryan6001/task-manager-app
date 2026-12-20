const form = document.getElementById("task-form");
const input = document.getElementById("task-input");
const submitButton = document.getElementById("submit-button");
const taskList = document.getElementById("task-list");
const emptyState = document.getElementById("empty-state");
const taskCount = document.getElementById("task-count");
const filterButtons = document.querySelectorAll(".filter");

let tasks = JSON.parse(localStorage.getItem("task-manager-tasks") || "[]");
let currentFilter = "all";
let editingId = null;

document.getElementById("today").textContent = new Intl.DateTimeFormat("en", {
  weekday: "short", month: "short", day: "numeric"
}).format(new Date());

function saveTasks() {
  localStorage.setItem("task-manager-tasks", JSON.stringify(tasks));
}

function renderTasks() {
  taskList.innerHTML = "";
  const visibleTasks = tasks.filter(task => {
    if (currentFilter === "active") return !task.completed;
    if (currentFilter === "completed") return task.completed;
    return true;
  });

  visibleTasks.forEach(task => {
    const item = document.createElement("li");
    item.className = `task-item${task.completed ? " completed" : ""}`;

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = task.completed;
    checkbox.setAttribute("aria-label", `Mark ${task.text} ${task.completed ? "active" : "complete"}`);
    checkbox.addEventListener("change", () => {
      task.completed = checkbox.checked;
      saveTasks();
      renderTasks();
    });

    const text = document.createElement("span");
    text.className = "task-text";
    text.textContent = task.text;

    const actions = document.createElement("div");
    actions.className = "actions";

    const editButton = document.createElement("button");
    editButton.type = "button";
    editButton.className = "action";
    editButton.textContent = "Edit";
    editButton.addEventListener("click", () => {
      input.value = task.text;
      editingId = task.id;
      submitButton.textContent = "Save changes";
      input.focus();
    });

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = "action delete";
    deleteButton.textContent = "Delete";
    deleteButton.addEventListener("click", () => {
      tasks = tasks.filter(entry => entry.id !== task.id);
      if (editingId === task.id) resetForm();
      saveTasks();
      renderTasks();
    });

    actions.append(editButton, deleteButton);
    item.append(checkbox, text, actions);
    taskList.append(item);
  });

  emptyState.hidden = visibleTasks.length > 0;
  taskCount.textContent = `${tasks.filter(task => !task.completed).length} active · ${tasks.length} total`;
  filterButtons.forEach(button => button.classList.toggle("active", button.dataset.filter === currentFilter));
}

function resetForm() {
  editingId = null;
  form.reset();
  submitButton.textContent = "Add task";
}

form.addEventListener("submit", event => {
  event.preventDefault();
  const text = input.value.trim();
  if (!text) return;

  if (editingId !== null) {
    const task = tasks.find(entry => entry.id === editingId);
    if (task) task.text = text;
  } else {
    tasks.unshift({ id: Date.now(), text, completed: false });
  }

  saveTasks();
  resetForm();
  renderTasks();
});

filterButtons.forEach(button => {
  button.addEventListener("click", () => {
    currentFilter = button.dataset.filter;
    renderTasks();
  });
});

renderTasks();
