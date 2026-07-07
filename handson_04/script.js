const profileForm = document.getElementById("profileForm");
const message = document.getElementById("message");

profileForm.addEventListener("submit", function(event){

    event.preventDefault();

    const name = document.getElementById("studentName").value.trim();
    const email = document.getElementById("studentEmail").value.trim();

    if(name === "" || email === ""){
        alert("Please fill all fields.");
        return;
    }

    const student = {
        name: name,
        email: email
    };

    localStorage.setItem("studentProfile", JSON.stringify(student));

    message.textContent = "Profile saved successfully!";
});

window.addEventListener("load", function(){

    const savedProfile = localStorage.getItem("studentProfile");

    if(savedProfile){

        const student = JSON.parse(savedProfile);

        document.getElementById("studentName").value = student.name;
        document.getElementById("studentEmail").value = student.email;
    }

});

/* =========================================================
   HANDS-ON 4: Async JavaScript, Fetch API & API Integration
   ========================================================= */

const JSONPLACEHOLDER_BASE = "https://jsonplaceholder.typicode.com";

/* ---------- TASK 1: Promises and async/await ---------- */

// Step 45: fetchUser using .then() chaining
function fetchUserThen(id) {
    return fetch(`${JSONPLACEHOLDER_BASE}/users/${id}`)
        .then((response) => response.json())
        .then((user) => {
            console.log("[.then] User name:", user.name);
            return user;
        });
}

// Step 46: same request rewritten with async/await + try/catch
async function fetchUser(id) {
    try {
        const response = await fetch(`${JSONPLACEHOLDER_BASE}/users/${id}`);
        const user = await response.json();
        console.log("[async/await] User name:", user.name);
        return user;
    } catch (error) {
        console.error("fetchUser failed:", error.message);
    }
}

fetchUserThen(1);
fetchUser(2);

// Step 47: simulate a 1-second network delay, then return local course data
const localCourses = [
    { id: 1, name: "Data Structures", code: "CS101", credits: 4 },
    { id: 2, name: "CSS3 Design", code: "WD102", credits: 3 },
    { id: 3, name: "JavaScript Essentials", code: "WD103", credits: 5 },
    { id: 4, name: "React Fundamentals", code: "WD104", credits: 4 },
    { id: 5, name: "Python Programming", code: "PY105", credits: 3 }
];

function fetchAllCourses() {
    return new Promise((resolve) => {
        setTimeout(() => resolve(localCourses), 1000);
    });
}

// Step 48: render courses only after the promise resolves; show loading meanwhile
const courseGrid = document.querySelector("#courses .course-grid");
const coursesLoadingEl = document.getElementById("courses-loading");

async function loadCourses() {
    coursesLoadingEl.classList.remove("hidden");

    const courses = await fetchAllCourses();

    coursesLoadingEl.classList.add("hidden");

    courseGrid.innerHTML = courses
        .map(
            (course) => `
        <article class="course-card">
            <h3>${course.name}</h3>
            <p>${course.code}</p>
            <span>Credits: ${course.credits}</span>
        </article>
    `
        )
        .join("");
}

loadCourses();

// Step 49: Promise.all() - fetch two users simultaneously
Promise.all([
    fetch(`${JSONPLACEHOLDER_BASE}/users/1`).then((r) => r.json()),
    fetch(`${JSONPLACEHOLDER_BASE}/users/2`).then((r) => r.json())
]).then(([user1, user2]) => {
    console.log("Promise.all users:", user1.name, "&", user2.name);
});


/* ---------- TASK 2: Fetch API with Error Handling ---------- */

// Step 50: reusable fetch wrapper - checks response.ok, throws on failure
async function apiFetch(url) {
    const response = await fetch(url);

    if (!response.ok) {
        throw new Error(`Request failed: ${response.status} ${response.statusText}`);
    }

    return response.json();
}

const notificationsLoadingEl = document.getElementById("notifications-loading");
const notificationsErrorEl = document.getElementById("notifications-error");
const notificationListEl = document.getElementById("notification-list");

// Step 51 & 52 & 53 & 54: load notifications, handle loading + error + retry
async function loadNotifications(url = `${JSONPLACEHOLDER_BASE}/posts?_limit=6`) {
    notificationsErrorEl.classList.add("hidden");
    notificationListEl.innerHTML = "";
    notificationsLoadingEl.classList.remove("hidden");

    try {
        const posts = await apiFetch(url);

        notificationsLoadingEl.classList.add("hidden");

        notificationListEl.innerHTML = posts
            .map(
                (post) => `
            <div class="notification-card">
                <h4>${post.title}</h4>
                <p>${post.body.slice(0, 80)}...</p>
            </div>
        `
            )
            .join("");
    } catch (error) {
        // Step 53: never just log to console - show a friendly UI message
        notificationsLoadingEl.classList.add("hidden");
        notificationsErrorEl.classList.remove("hidden");
        console.error("loadNotifications error:", error.message);
    }
}

loadNotifications();

// Step 54: Retry re-calls the same load function
document.getElementById("retry-btn").addEventListener("click", () => {
    loadNotifications();
});

// Step 53 demo: intentionally call a bad URL to show the error + retry path
document.getElementById("simulate-error-btn").addEventListener("click", () => {
    loadNotifications(`${JSONPLACEHOLDER_BASE}/nonexistent`);
});


/* ---------- TASK 3: Introduction to Axios ---------- */
// Axios is loaded via CDN in index.html (Step 55)

// Step 56: apiFetch rewritten using Axios
// - Axios auto-parses JSON (no response.json() call needed)
// - Axios throws automatically on non-2xx responses (no manual response.ok check)
async function apiFetchAxios(url, config = {}) {
    const response = await axios.get(url, config);
    return response.data;
}

// Step 57: axios.get with a params object - posts belonging to user 1
apiFetchAxios(`${JSONPLACEHOLDER_BASE}/posts`, { params: { userId: 1 } }).then(
    (userPosts) => console.log("Axios - user 1 posts count:", userPosts.length)
);

// Step 58: request interceptor - logs before every Axios request
axios.interceptors.request.use((config) => {
    console.log(`API call started: ${config.url}`);
    return config;
});

// Step 59: fetch vs axios - three key differences
// 1. Parsing: fetch requires a manual .json() call; Axios parses JSON automatically (response.data).
// 2. Error handling: fetch only rejects on network failure; Axios rejects automatically on any non-2xx HTTP status.
// 3. Extra features: Axios has built-in request/response interceptors and a `timeout` option; fetch needs manual code (e.g. AbortController) for the same behaviour.