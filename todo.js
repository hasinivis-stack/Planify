// Get HTML elements
const taskInput = document.getElementById("taskInput");
const taskList = document.getElementById("taskList");

// Load saved tasks
let tasks = JSON.parse(localStorage.getItem("planifyTasks")) || [];

let currentFilter = "all";


// Display today's date
document.getElementById("date").textContent =
    new Date().toLocaleDateString("en-IN", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric"
    });


// Add a new task
function addTask() {

    const taskText = taskInput.value.trim();

    if (taskText === "") {
        alert("Please enter a task!");
        return;
    }

    const newTask = {
        text: taskText,
        completed: false
    };

    tasks.push(newTask);

    saveTasks();

    taskInput.value = "";

    displayTasks();
}


// Save tasks in Local Storage
function saveTasks() {
    localStorage.setItem("planifyTasks", JSON.stringify(tasks));
}


// Display tasks
function displayTasks() {

    taskList.innerHTML = "";

    let filteredTasks = tasks.filter(task => {

        if (currentFilter === "pending") {
            return !task.completed;
        }

        if (currentFilter === "completed") {
            return task.completed;
        }

        return true;

    });


    if (filteredTasks.length === 0) {
        taskList.innerHTML =
            '<p class="empty-message">No tasks here yet. ♡</p>';
        return;
    }


    filteredTasks.forEach(task => {

        const index = tasks.indexOf(task);

        const taskDiv = document.createElement("div");

        taskDiv.className = "task";

        if (task.completed) {
            taskDiv.classList.add("completed");
        }


        taskDiv.innerHTML = `
            <input type="checkbox"
                ${task.completed ? "checked" : ""}
                onchange="toggleTask(${index})">

            <span></span>

            <button class="delete-btn"
                onclick="deleteTask(${index})">🗑</button>
        `;

        taskDiv.querySelector("span").textContent = task.text;

        taskList.appendChild(taskDiv);

    });

}


// Mark task as completed
function toggleTask(index) {

    tasks[index].completed = !tasks[index].completed;

    saveTasks();

    displayTasks();
}


// Delete a task
function deleteTask(index) {

    tasks.splice(index, 1);

    saveTasks();

    displayTasks();
}


// Filter tasks
function filterTasks(filter, button) {

    currentFilter = filter;

    document.querySelectorAll(".filter").forEach(btn => {
        btn.classList.remove("active");
    });

    button.classList.add("active");

    displayTasks();
}


// Add task when Enter is pressed
taskInput.addEventListener("keydown", function(event) {

    if (event.key === "Enter") {
        addTask();
    }

});


// Show saved tasks when page opens
displayTasks();