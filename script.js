
const greeting = document.getElementById("greeting");
const date = document.getElementById("date");
const beginBtn = document.getElementById("beginBtn");

// Get the current time
const currentHour = new Date().getHours();

// Change greeting according to time
if (currentHour < 12) {
    greeting.textContent = "Good Morning!";
}
else if (currentHour < 17) {
    greeting.textContent = "Good Afternoon!";
}
else {
    greeting.textContent = "Good Evening!";
}

// Display today's date
const today = new Date();

date.textContent = today.toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric"
});

// Navigate to dashboard
beginButton.addEventListener("click", function() {
    window.location.href = "dashboard.html";
});


