/* =========================================================
   PLANIFY - FOCUS TIMER
   =========================================================

   Features:
   ✓ Start / Pause timer
   ✓ Reset timer
   ✓ Increase time by 5 minutes
   ✓ Decrease time by 5 minutes
   ✓ Minimum 5 minutes
   ✓ Maximum 60 minutes
   ✓ Pomodoro / Short Break / Long Break
   ✓ 10-second alarm when timer finishes
   ✓ Counts completed sessions
   ✓ Saves sessions using localStorage
   ✓ Sessions survive page refresh
   ✓ Sessions automatically reset on a new day
   ========================================================= */


/* =========================================================
   1. TIMER VARIABLES
   ========================================================= */

let duration = 25;                 // Current duration in minutes
let totalSeconds = duration * 60;
let remainingSeconds = totalSeconds;

let timerInterval = null;
let isRunning = false;


/* =========================================================
   2. GET HTML ELEMENTS
   ========================================================= */

const timerDisplay = document.getElementById("timer");

const startBtn = document.getElementById("startBtn");
const startText = document.getElementById("startText");

const resetBtn = document.getElementById("resetBtn");

const increaseBtn = document.getElementById("increase");
const decreaseBtn = document.getElementById("decrease");

const durationDisplay = document.getElementById("duration");

const sessionName = document.getElementById("sessionName");

const sessionsDisplay = document.getElementById("sessions");

const typeButtons = document.querySelectorAll(".type-btn");

const timerCircle = document.querySelector(".timer-circle");


/* =========================================================
   3. GET TODAY'S DATE
   =========================================================

   We use the user's local date instead of UTC.
   This prevents the session count from resetting
   at the wrong time around midnight.
   ========================================================= */

function getToday() {

    const date = new Date();

    const year = date.getFullYear();

    const month = String(
        date.getMonth() + 1
    ).padStart(2, "0");

    const day = String(
        date.getDate()
    ).padStart(2, "0");

    return `${year}-${month}-${day}`;
}


/* =========================================================
   4. LOAD TODAY'S SESSIONS
   ========================================================= */

let sessions = 0;

const savedSessionData =
    JSON.parse(
        localStorage.getItem("planifySessions")
    );


if (
    savedSessionData &&
    savedSessionData.date === getToday()
) {

    // Same day → keep the saved count
    sessions = savedSessionData.sessions;

} else {

    // New day → start from zero
    sessions = 0;

    localStorage.setItem(
        "planifySessions",
        JSON.stringify({
            date: getToday(),
            sessions: 0
        })
    );
}


// Show saved count
sessionsDisplay.textContent = sessions;


/* =========================================================
   5. SAVE SESSIONS
   ========================================================= */

function saveSessions() {

    localStorage.setItem(
        "planifySessions",
        JSON.stringify({
            date: getToday(),
            sessions: sessions
        })
    );
}


/* =========================================================
   6. UPDATE TIMER DISPLAY
   ========================================================= */

function updateTimerDisplay() {

    const minutes =
        Math.floor(remainingSeconds / 60);

    const seconds =
        remainingSeconds % 60;


    timerDisplay.textContent =
        String(minutes).padStart(2, "0") +
        ":" +
        String(seconds).padStart(2, "0");
}


/* =========================================================
   7. UPDATE CIRCULAR PROGRESS
   ========================================================= */

function updateCircle() {

    if (totalSeconds <= 0) {
        return;
    }


    const elapsed =
        360 -
        (remainingSeconds / totalSeconds) * 360;


    timerCircle.style.background =
        `conic-gradient(
            #5e8875 0deg,
            #5e8875 ${elapsed}deg,
            #d9e7d8 ${elapsed}deg,
            #d9e7d8 360deg
        )`;
}


/* =========================================================
   8. START TIMER
   ========================================================= */

function startTimer() {

    // If already running → pause it
    if (isRunning) {

        pauseTimer();

        return;
    }


    // Start running
    isRunning = true;

    startText.textContent = "Pause";

    startBtn.querySelector(
        "span:first-child"
    ).textContent = "Ⅱ";


    timerInterval = setInterval(() => {

        if (remainingSeconds > 0) {

            remainingSeconds--;

            updateTimerDisplay();

            updateCircle();

        } else {

            finishSession();

        }

    }, 1000);
}


/* =========================================================
   9. PAUSE TIMER
   ========================================================= */

function pauseTimer() {

    clearInterval(timerInterval);

    timerInterval = null;

    isRunning = false;

    startText.textContent = "Start";

    startBtn.querySelector(
        "span:first-child"
    ).textContent = "▶";
}


/* =========================================================
   10. RESET TIMER
   ========================================================= */

function resetTimer() {

    clearInterval(timerInterval);

    timerInterval = null;

    isRunning = false;


    // Restore selected duration
    totalSeconds = duration * 60;

    remainingSeconds = totalSeconds;


    updateTimerDisplay();

    updateCircle();


    startText.textContent = "Start";

    startBtn.querySelector(
        "span:first-child"
    ).textContent = "▶";


    // Restore session name
    updateSessionName();
}


/* =========================================================
   11. INCREASE TIME
   =========================================================

   Every click:
   5 → 10 → 15 → 20 → 25 → ...

   Maximum = 60 minutes
   ========================================================= */

increaseBtn.addEventListener(
    "click",
    () => {

        // Don't change duration while running
        if (isRunning) {
            return;
        }


        duration += 5;


        // Maximum 60 minutes
        if (duration > 60) {
            duration = 60;
        }


        totalSeconds =
            duration * 60;

        remainingSeconds =
            totalSeconds;


        durationDisplay.textContent =
            duration;


        updateTimerDisplay();

        updateCircle();

    }
);


/* =========================================================
   12. DECREASE TIME
   =========================================================

   Every click:
   30 → 25 → 20 → 15 → 10 → 5

   Minimum = 5 minutes
   ========================================================= */

decreaseBtn.addEventListener(
    "click",
    () => {

        // Don't change duration while running
        if (isRunning) {
            return;
        }


        duration -= 5;


        // Minimum 5 minutes
        if (duration < 5) {
            duration = 5;
        }


        totalSeconds =
            duration * 60;

        remainingSeconds =
            totalSeconds;


        durationDisplay.textContent =
            duration;


        updateTimerDisplay();

        updateCircle();

    }
);


/* =========================================================
   13. TIMER TYPE BUTTONS
   =========================================================

   Pomodoro = 25 minutes
   Short Break = 5 minutes
   Long Break = 15 minutes
   ========================================================= */

typeButtons.forEach(
    (button) => {

        button.addEventListener(
            "click",
            () => {

                // Don't change timer while running
                if (isRunning) {
                    return;
                }


                // Remove active state
                typeButtons.forEach(
                    (btn) => {
                        btn.classList.remove(
                            "active"
                        );
                    }
                );


                // Activate selected button
                button.classList.add(
                    "active"
                );


                // Get duration from HTML
                duration =
                    Number(
                        button.dataset.time
                    );


                totalSeconds =
                    duration * 60;

                remainingSeconds =
                    totalSeconds;


                durationDisplay.textContent =
                    duration;


                updateSessionName();

                updateTimerDisplay();

                updateCircle();

            }
        );

    }
);


/* =========================================================
   14. UPDATE SESSION NAME
   ========================================================= */

function updateSessionName() {

    const activeButton =
        document.querySelector(
            ".type-btn.active"
        );


    if (!activeButton) {
        return;
    }


    const type =
        activeButton.textContent.trim();


    if (type === "Pomodoro") {

        sessionName.textContent =
            "Pomodoro Session";

    } else if (type === "Short Break") {

        sessionName.textContent =
            "Short Break";

    } else if (type === "Long Break") {

        sessionName.textContent =
            "Long Break";
    }
}


/* =========================================================
   15. 10-SECOND ALARM
   ========================================================= */

function playAlarm() {

    const AudioContext =
        window.AudioContext ||
        window.webkitAudioContext;


    if (!AudioContext) {
        return;
    }


    const audioContext =
        new AudioContext();


    // Make sure audio can play
    if (
        audioContext.state === "suspended"
    ) {
        audioContext.resume();
    }


    const startTime =
        audioContext.currentTime;


    /*
       Create 10 seconds of alarm.

       Every second:
       BEEP → BEEP → BEEEEEP
    */

    for (let i = 0; i < 10; i++) {

        const time =
            startTime + i;


        createBeep(
            audioContext,
            time,
            850,
            0.25
        );


        createBeep(
            audioContext,
            time + 0.35,
            850,
            0.25
        );


        createBeep(
            audioContext,
            time + 0.70,
            1050,
            0.20
        );
    }


    // Close audio context after alarm
    setTimeout(
        () => {
            audioContext.close();
        },
        10500
    );
}


/* =========================================================
   16. CREATE ONE BEEP
   ========================================================= */

function createBeep(
    audioContext,
    startTime,
    frequency,
    duration
) {

    const oscillator =
        audioContext.createOscillator();

    const gain =
        audioContext.createGain();


    oscillator.connect(gain);

    gain.connect(
        audioContext.destination
    );


    oscillator.type = "sine";

    oscillator.frequency.setValueAtTime(
        frequency,
        startTime
    );


    // Start quiet
    gain.gain.setValueAtTime(
        0.001,
        startTime
    );


    // Quickly increase volume
    gain.gain.exponentialRampToValueAtTime(
        0.45,
        startTime + 0.02
    );


    // Fade out
    gain.gain.exponentialRampToValueAtTime(
        0.001,
        startTime + duration
    );


    oscillator.start(startTime);

    oscillator.stop(
        startTime + duration
    );
}


/* =========================================================
   17. TIMER FINISHED
   ========================================================= */

function finishSession() {

    clearInterval(timerInterval);

    timerInterval = null;

    isRunning = false;


    // Make sure timer displays zero
    remainingSeconds = 0;

    updateTimerDisplay();

    updateCircle();


    // =========================================
    // COUNT COMPLETED SESSION
    // =========================================

    sessions++;

    sessionsDisplay.textContent =
        sessions;


    // Save today's count
    saveSessions();


    // =========================================
    // RESET START BUTTON
    // =========================================

    startText.textContent = "Start";

    startBtn.querySelector(
        "span:first-child"
    ).textContent = "▶";


    // =========================================
    // CHANGE MESSAGE
    // =========================================

    sessionName.textContent =
        "Session Complete!";


    // =========================================
    // PLAY 10 SECOND ALARM
    // =========================================

    playAlarm();
}


/* =========================================================
   18. BUTTON EVENTS
   ========================================================= */

startBtn.addEventListener(
    "click",
    startTimer
);


resetBtn.addEventListener(
    "click",
    resetTimer
);


/* =========================================================
   19. CHECK DATE
   =========================================================

   This also makes sure that if the user leaves
   the page open overnight, the session counter
   resets when the new day begins.
   ========================================================= */

function checkNewDay() {

    const savedData =
        JSON.parse(
            localStorage.getItem(
                "planifySessions"
            )
        );


    const today =
        getToday();


    if (
        !savedData ||
        savedData.date !== today
    ) {

        sessions = 0;


        localStorage.setItem(
            "planifySessions",
            JSON.stringify({
                date: today,
                sessions: 0
            })
        );


        sessionsDisplay.textContent =
            0;
    }
}


/*
   Check the date every minute.
   This handles the case where the page
   stays open across midnight.
*/

setInterval(
    checkNewDay,
    60 * 1000
);


/* =========================================================
   20. INITIAL SETUP
   ========================================================= */

durationDisplay.textContent =
    duration;

updateTimerDisplay();

updateCircle();

updateSessionName();

sessionsDisplay.textContent =
    sessions;