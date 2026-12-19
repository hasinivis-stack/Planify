
const grid = document.getElementById("calendarGrid");
const monthTitle = document.getElementById("monthTitle");
const modal = document.getElementById("modalBackdrop");

const taskForm = document.getElementById("taskForm");
const taskName = document.getElementById("taskName");
const taskDate = document.getElementById("taskDate");
const taskNotes = document.getElementById("taskNotes");
const taskColor = document.getElementById("taskColor");

const deleteBtn = document.getElementById("deleteTaskBtn");
const doneBtn = document.getElementById("doneTaskBtn");

const today = new Date();

let currentMonth = new Date(
  today.getFullYear(),
  today.getMonth(),
  1
);

const STORAGE_KEY = "planifyTasks";

const BACKUP_KEY = "planifyTasksBackup";

function loadTasks() {
    try {
        const savedTasks = localStorage.getItem(STORAGE_KEY);

        if (savedTasks) {
            const parsedTasks = JSON.parse(savedTasks);

            if (Array.isArray(parsedTasks)) {
                return parsedTasks;
            }
        }

        // Recover from backup if main storage is empty or damaged
        const backupTasks = localStorage.getItem(BACKUP_KEY);

        if (backupTasks) {
            const parsedBackup = JSON.parse(backupTasks);

            if (Array.isArray(parsedBackup)) {
                localStorage.setItem(STORAGE_KEY, backupTasks);
                return parsedBackup;
            }
        }

        return [];

    } catch (error) {
        console.error("Error loading tasks:", error);
        return [];
    }
}

let tasks = loadTasks();

let editingId = null;

// Format date
function formatDate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

// Save tasks
function saveTasks() {
    try {
        const taskData = JSON.stringify(tasks);

        localStorage.setItem(STORAGE_KEY, taskData);
        localStorage.setItem(BACKUP_KEY, taskData);

        console.log("Planify tasks saved successfully! 💚");

    } catch (error) {
        console.error("Error saving tasks:", error);
        alert("Unable to save tasks. Please check your browser storage.");
    }
}
// Render calendar
function renderCalendar() {

  monthTitle.textContent =
    currentMonth.toLocaleDateString("en", {
      month: "long",
      year: "numeric"
    });

  document.getElementById("todayLabel").textContent =
    today.toLocaleDateString("en", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric"
    });

  grid.innerHTML = "";

  const firstDay = new Date(
    currentMonth.getFullYear(),
    currentMonth.getMonth(),
    1
  );

  const startDate = new Date(firstDay);

  startDate.setDate(1 - firstDay.getDay());

  for (let i = 0; i < 42; i++) {

    const date = new Date(startDate);

    date.setDate(startDate.getDate() + i);

    const dateKey = formatDate(date);

    const dayTasks = tasks.filter(
      task => task.date === dateKey
    );

    const cell = document.createElement("button");

    cell.type = "button";
    cell.className = "day";

    if (date.getMonth() !== currentMonth.getMonth()) {
      cell.classList.add("outside");
    }

    if (dateKey === formatDate(today)) {
      cell.classList.add("today");
    }

    const number = document.createElement("span");

    number.className = "day-number";
    number.textContent = date.getDate();

    cell.appendChild(number);

    dayTasks.slice(0, 3).forEach(task => {

      const pill = document.createElement("span");

      pill.className =
        `task-pill ${task.color || "green"}` +
        (task.done ? " done" : "");

      pill.textContent = task.title;

      // Click an existing task to edit it
      pill.addEventListener("click", event => {
        event.stopPropagation();
        openModal(dateKey, task);
      });

      cell.appendChild(pill);
    });

    if (dayTasks.length > 3) {

      const more = document.createElement("span");

      more.className = "more-tasks";
      more.textContent = `+${dayTasks.length - 3} more`;

      cell.appendChild(more);
    }

    // Click an empty date to add a task
    cell.addEventListener("click", () => {
      openModal(dateKey);
    });

    grid.appendChild(cell);
  }
}

// Open add/edit popup
function openModal(date, task = null) {

  editingId = task ? task.id : null;

  document.getElementById("modalTitle").textContent =
    task ? "Edit your task ✨" : "Add a task ✨";

  taskName.value = task ? task.title : "";
  taskDate.value = task ? task.date : date;
  taskNotes.value = task ? (task.notes || "") : "";
  taskColor.value = task ? (task.color || "green") : "green";

  // Show buttons only when editing
  deleteBtn.hidden = !task;
  doneBtn.hidden = !task;

  if (task) {
    doneBtn.textContent = task.done
      ? "↩ Mark as Not Done"
      : "✓ Mark as Done";
  }

  modal.classList.add("open");

  setTimeout(() => taskName.focus(), 50);
}

// Close popup
function closeModal() {

  modal.classList.remove("open");

  taskForm.reset();

  editingId = null;
}

// Previous month
document.getElementById("prevMonth")
  .addEventListener("click", () => {

    currentMonth.setMonth(
      currentMonth.getMonth() - 1
    );

    renderCalendar();
  });

// Next month
document.getElementById("nextMonth")
  .addEventListener("click", () => {

    currentMonth.setMonth(
      currentMonth.getMonth() + 1
    );

    renderCalendar();
  });

// Add task
document.getElementById("addTaskBtn")
  .addEventListener("click", () => {

    openModal(formatDate(today));
  });

// Close popup
document.getElementById("closeModal")
  .addEventListener("click", closeModal);

modal.addEventListener("click", event => {

  if (event.target === modal) {
    closeModal();
  }
});

document.addEventListener("keydown", event => {

  if (event.key === "Escape") {
    closeModal();
  }
});

// Save or edit task
taskForm.addEventListener("submit", event => {

  event.preventDefault();

  const title = taskName.value.trim();

  if (!title || !taskDate.value) return;

  if (editingId) {

    const task = tasks.find(
      item => item.id === editingId
    );

    if (task) {

      task.title = title;
      task.date = taskDate.value;
      task.notes = taskNotes.value.trim();
      task.color = taskColor.value;
    }

  } else {

    tasks.push({

      id: crypto.randomUUID
        ? crypto.randomUUID()
        : String(Date.now()),

      title: title,
      date: taskDate.value,
      notes: taskNotes.value.trim(),
      color: taskColor.value,
      done: false
    });
  }

  saveTasks();

  currentMonth = new Date(
    Number(taskDate.value.slice(0, 4)),
    Number(taskDate.value.slice(5, 7)) - 1,
    1
  );

  closeModal();

  renderCalendar();
});

// Mark task as done or undo
doneBtn.addEventListener("click", () => {

  if (!editingId) return;

  const task = tasks.find(
    item => item.id === editingId
  );

  if (task) {

    task.done = !task.done;

    saveTasks();

    closeModal();

    renderCalendar();
  }
});

// Delete task
deleteBtn.addEventListener("click", () => {

  if (!editingId) return;

  if (confirm("Are you sure you want to delete this task?")) {

    tasks = tasks.filter(
      task => task.id !== editingId
    );

    saveTasks();

    closeModal();

    renderCalendar();
  }
});

// Start calendar
renderCalendar();
const greeting = document.getElementById("greeting");
const hour = new Date().getHours();

if (hour < 12) {
  greeting.textContent = "Good Morning! ☀️";
} else if (hour < 17) {
  greeting.textContent = "Good Afternoon! 🌿";
} else {
  greeting.textContent = "Good Evening! 🌙";
}