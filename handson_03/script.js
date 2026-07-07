// Step 30: import course data using ES6 import
import { courses } from './data.js';

/* =========================================================
   TASK 1: ES6+ Syntax Practice
   ========================================================= */

// Step 30: destructuring in a loop
for (const course of courses) {
    const { name, credits } = course;
    // Step 34: template literal + arrow-function-friendly style
    console.log(`${name} is worth ${credits} credits`);
}

// Step 31: map() -> formatted strings
const formattedCourses = courses.map(
    (course) => `${course.code} — ${course.name} (${course.credits} credits)`
);
console.log("Formatted courses:", formattedCourses);

// Step 32: filter() -> courses with credits >= 4
const highCreditCourses = courses.filter((course) => course.credits >= 4);
console.log("Courses with 4+ credits:", highCreditCourses.length);

// Step 33: reduce() -> total credits enrolled
const totalCreditsEnrolled = courses.reduce((sum, course) => sum + course.credits, 0);
console.log("Total credits enrolled:", totalCreditsEnrolled);


/* =========================================================
   TASK 2: DOM Selection & Dynamic Rendering
   ========================================================= */

const courseGrid = document.querySelector('.course-grid');
const totalCreditsEl = document.getElementById('total-credits');

// Step 37 & 38: build cards with createElement + appendChild
// Step: clear the grid first to avoid duplicates when re-rendering (search/sort)
function renderCourses(courseList) {
    courseGrid.innerHTML = ''; // clear before re-render

    courseList.forEach((course) => {
        const card = document.createElement('article');
        card.className = 'course-card';
        card.dataset.id = course.id; // used later for click lookup

        card.innerHTML = `
            <h3>${course.name}</h3>
            <p>${course.code}</p>
            <span>Credits: ${course.credits}</span>
        `;

        courseGrid.appendChild(card);
    });

    // Step 39: update total credits dynamically based on what's shown
    const total = courseList.reduce((sum, c) => sum + c.credits, 0);
    totalCreditsEl.textContent = `Total credits: ${total}`;
}

// initial render with the full course list
renderCourses(courses);


/* =========================================================
   TASK 3: Event Listeners & Interactivity
   ========================================================= */

// Step 41: live search filtering
const searchInput = document.getElementById('search-courses');

searchInput.addEventListener('input', (event) => {
    const term = event.target.value.toLowerCase();
    const filtered = courses.filter((course) =>
        course.name.toLowerCase().includes(term)
    );
    renderCourses(filtered);
});

// Step 42: sort by credits (descending) on button click
const sortBtn = document.getElementById('sort-btn');

sortBtn.addEventListener('click', () => {
    // slice() copies the array so we don't mutate the original `courses`
    const sorted = courses.slice().sort((a, b) => b.credits - a.credits);
    renderCourses(sorted);
});

// Step 43 & 44: event delegation — one listener on the grid container
const selectedCourseEl = document.getElementById('selected-course');

courseGrid.addEventListener('click', (event) => {
    const card = event.target.closest('.course-card');
    if (!card) return; // click wasn't on a card

    const clickedCourse = courses.find(
        (course) => course.id === Number(card.dataset.id)
    );

    if (clickedCourse) {
        selectedCourseEl.textContent =
            `Selected: ${clickedCourse.name} — Grade: ${clickedCourse.grade}`;
    }
});