const date = document.getElementById("date");
// Get the current time
const currentHour = new Date().getHours();
// Display today's date
const today = new Date();

date.textContent = today.toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric"
});