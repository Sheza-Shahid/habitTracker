let habits = [];

let currentWeekOffset = 0;

// DOM Elements
const habitInput = document.getElementById("habitInput");
const addBtn = document.getElementById("addHabitBtn");
const tracker = document.querySelector(".tracker-grid");

const prevBtn = document.getElementById("prevWeekBtn");
const nextBtn = document.getElementById("nextWeekBtn");
const todayBtn = document.getElementById("todayBtn");

// Load from localStorage
function loadHabits(){

    const stored = localStorage.getItem("habits");

    if(stored){
        habits = JSON.parse(stored);
    }

}

// Save to localStorage
function saveHabits(){

    localStorage.setItem("habits", JSON.stringify(habits));

}

// Format Date
function formatDate(date){

    return date.toISOString().split("T")[0];

}

// Get Current Week Dates
function getCurrentWeekDates(offset = 0){

    const today = new Date();

    const day = today.getDay();

    // Monday Start
    const diffToMonday = day === 0 ? -6 : 1 - day;

    const monday = new Date(today);

    monday.setDate(
        today.getDate() + diffToMonday + (offset * 7)
    );

    const week = [];

    for(let i = 0; i < 7; i++){

        const date = new Date(monday);

        date.setDate(monday.getDate() + i);

        week.push(date);

    }

    return week;

}

// Calculate Streak
function calculateStreak(completions){

    let streak = 0;

    const today = new Date();

    for(let i = 0; i < 365; i++){

        const date = new Date(today);

        date.setDate(today.getDate() - i);

        const key = formatDate(date);

        if(completions[key]){

            streak++;

        } else {

            break;

        }

    }

    return streak;

}

// Add Habit
function addHabit(){

    const name = habitInput.value.trim();

    if(name === "") return;

    const newHabit = {

        id: Date.now(),

        name: name,

        completions: {}

    };

    habits.push(newHabit);

    saveHabits();

    render();

    habitInput.value = "";

}

// Rename Habit
function renameHabit(id){

    const habit =
    habits.find(h => h.id === id);

    const newName =
    prompt("Rename your habit:", habit.name);

    if(newName === null) return;

    const trimmed = newName.trim();

    if(trimmed === "") return;

    habit.name = trimmed;

    saveHabits();

    render();

}

// Check if date is future
function isFutureDate(date){

    const today = new Date();

    today.setHours(0,0,0,0);

    const compareDate = new Date(date);

    compareDate.setHours(0,0,0,0);

    return compareDate > today;

}

// Render UI
function render(){

    tracker.innerHTML = "";

    const emptyState =
    document.querySelector(".empty-state");

    // Empty State
    if(habits.length === 0){

        emptyState.style.display = "block";

        tracker.style.display = "none";

        return;

    } else {

        emptyState.style.display = "none";

        tracker.style.display = "grid";

    }

    // Week Dates
    const weekDates =
    getCurrentWeekDates(currentWeekOffset);

    // Week Text
    const currentWeekText =
    document.getElementById("currentWeek");

    const firstDay = weekDates[0];
    const lastDay = weekDates[6];

    currentWeekText.innerText =
    `${firstDay.toLocaleDateString()} - ${lastDay.toLocaleDateString()}`;

    // Headers
    const dayNames =
    ["Mon","Tue","Wed","Thu","Fri","Sat","Sun"];

    const headers =
    ["Habit", ...dayNames, "Streak"];

    headers.forEach((text, index) => {

        const div =
        document.createElement("div");

        div.className = "grid-header";

        div.innerText = text;

        // Today Highlight
        if(index > 0 && index < 8){

            const currentDate =
            formatDate(weekDates[index - 1]);

            const todayDate =
            formatDate(new Date());

            if(currentDate === todayDate){

                div.classList.add("today");

            }

        }

        tracker.appendChild(div);

    });

    // Habit Rows
    habits.forEach(habit => {

        // Habit Name
        const nameDiv =
        document.createElement("div");

        nameDiv.className = "habit-name";

        // Habit Text
        const textSpan =
        document.createElement("span");

        textSpan.innerText = habit.name;

        // Rename on click
        textSpan.addEventListener("dblclick", () => {

            renameHabit(habit.id);

        });

        nameDiv.appendChild(textSpan);

        // Delete Button
        const deleteBtn =
        document.createElement("button");

        deleteBtn.innerText = "✕";

        deleteBtn.className = "delete-btn";

        deleteBtn.addEventListener("click", () => {

            habits =
            habits.filter(h => h.id !== habit.id);

            saveHabits();

            render();

        });

        nameDiv.appendChild(deleteBtn);

        tracker.appendChild(nameDiv);

        // Day Cells
        weekDates.forEach(date => {

            const dateKey =
            formatDate(date);

            const todayKey =
            formatDate(new Date());

            const done =
            habit.completions[dateKey];

            const future =
            isFutureDate(date);

            const day =
            document.createElement("div");

            day.className = "day-cell";

            // Completed
            if(done){

                day.classList.add("completed");

                day.innerText = "✔";

            }

            // Today Highlight
            if(dateKey === todayKey){

                day.classList.add("today");

            }

            // Future Dates
            if(future){

                day.classList.add("future");

            } else {

                // Toggle only if not future
                day.addEventListener("click", () => {

                    habit.completions[dateKey] =
                    !habit.completions[dateKey];

                    saveHabits();

                    render();

                });

            }

            tracker.appendChild(day);

        });

        // Streak
        const streakDiv =
        document.createElement("div");

        streakDiv.className = "streak-count";

        streakDiv.innerText =
        calculateStreak(habit.completions) + " 🔥";

        tracker.appendChild(streakDiv);

    });

}

// Init App
function init(){

    loadHabits();

    render();

}

init();

// Events
addBtn.addEventListener("click", addHabit);

// Enter Key Support
habitInput.addEventListener("keydown", (e) => {

    if(e.key === "Enter"){

        addHabit();

    }

});

prevBtn.addEventListener("click", () => {

    currentWeekOffset--;

    render();

});

nextBtn.addEventListener("click", () => {

    currentWeekOffset++;

    render();

});

todayBtn.addEventListener("click", () => {

    currentWeekOffset = 0;

    render();

});