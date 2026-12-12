// ==========================================
// LEARNOVA - STUDENT DASHBOARD
// ==========================================

// SAMPLE COURSE DATA

const courses = [
    {
        id: 1,
        title: "Java Programming",
        category: "Development",
        description: "From Java basics to object-oriented thinking",
        progress: 60,
        lessons: "12 of 20 lessons",
        icon: "☕",
        bg: "#f5e4bc"
    },
    {
        id: 2,
        title: "Web Development",
        category: "Web Design",
        description: "Build beautiful and responsive websites",
        progress: 40,
        lessons: "8 of 20 lessons",
        icon: "⌘",
        bg: "#dfead8"
    },
    {
        id: 3,
        title: "Python Fundamentals",
        category: "Programming",
        description: "Write your first powerful Python programs",
        progress: 20,
        lessons: "4 of 20 lessons",
        icon: "⌨",
        bg: "#e8e1f4"
    },
    {
        id: 4,
        title: "Database Management",
        category: "Data & SQL",
        description: "Understand relational data and SQL queries",
        progress: 100,
        lessons: "18 of 18 lessons",
        icon: "▥",
        bg: "#f7e1d5"
    }
];


// ==========================================
// COURSE PROGRESS SYNCHRONIZATION
// ==========================================

const courseLessonCounts = {
    1: 16,
    2: 12,
    3: 12,
    4: 12
};


// GET COMPLETED LESSON PROGRESS

function getStudentCourseProgress(courseId, totalLessons) {

    const savedData = localStorage.getItem(
        "learnovaCompleted_" + courseId
    );

    if (!savedData) {
        return {
            percentage: 0,
            completed: 0
        };
    }

    let completedLessons = [];

    try {
        completedLessons = JSON.parse(savedData);
    } catch (error) {
        return {
            percentage: 0,
            completed: 0
        };
    }

    if (!Array.isArray(completedLessons)) {
        return {
            percentage: 0,
            completed: 0
        };
    }

    const validLessons = new Set(
        completedLessons.filter(function(index) {
            return Number.isInteger(index) &&
                   index >= 0 &&
                   index < totalLessons;
        })
    );

    const completed = validLessons.size;

    const percentage = Math.round(
        (completed / totalLessons) * 100
    );

    return {
        percentage: percentage,
        completed: completed
    };
}


// SYNCHRONIZE COURSE PROGRESS

function synchronizeStudentProgress() {

    courses.forEach(function(course) {

        const totalLessons = courseLessonCounts[course.id];

        if (!totalLessons) {
            return;
        }

        const savedData = localStorage.getItem(
            "learnovaCompleted_" + course.id
        );

        // Keep sample progress if no lesson data exists.
        if (savedData === null) {
            return;
        }

        const progress = getStudentCourseProgress(
            course.id,
            totalLessons
        );

        course.progress = progress.percentage;

        course.lessons =
            progress.completed + " of " +
            totalLessons + " lessons";

    });
}


// APPLY SAVED PROGRESS

synchronizeStudentProgress();


// ==========================================
// GLOBAL VARIABLES
// ==========================================

let currentFilter = "all";

let toastTimer;


// ==========================================
// NOTIFICATION SYSTEM
// ==========================================

function showNotification(message) {

    const toast = document.getElementById("toast");

    if (!toast) {
        console.log(message);
        return;
    }

    toast.textContent = message;

    toast.classList.add("show");

    clearTimeout(toastTimer);

    toastTimer = setTimeout(function() {

        toast.classList.remove("show");

    }, 3000);
}


// ==========================================
// SIDEBAR NAVIGATION
// ==========================================

function showView(viewName) {

    const selectedView = document.getElementById(viewName);

    if (!selectedView) {
        console.warn("Dashboard section not found:", viewName);
        return;
    }

    // HIDE ALL SECTIONS

    const views = document.querySelectorAll(".view");

    views.forEach(function(view) {

        view.classList.remove("active");

    });

    // SHOW SELECTED SECTION

    selectedView.classList.add("active");


    // UPDATE SIDEBAR BUTTONS

    const navButtons = document.querySelectorAll(".nav-item");

    navButtons.forEach(function(button) {

        if (button.dataset.view === viewName) {

            button.classList.add("active");

        } else {

            button.classList.remove("active");

        }

    });


    // UPDATE BREADCRUMB

    const titles = {
        overview: "Overview",
        courses: "My Courses",
        schedule: "My Schedule",
        assignments: "Assignments",
        progress: "Learning Progress",
        profile: "My Profile",
        help: "Help & Support"
    };

    const breadcrumb = document.getElementById(
        "breadcrumbTitle"
    );

    if (breadcrumb) {

        breadcrumb.textContent =
            titles[viewName] || "Overview";

    }


    // SCROLL TO TOP

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });

}


// ==========================================
// CREATE COURSE CARD
// ==========================================

function createCourseCard(course) {

    return `
        <div class="course-card">

            <div class="course-banner"
                 style="background:${course.bg}">

                <span>${course.icon}</span>

                <small>${course.category}</small>

            </div>

            <div class="course-body">

                <h3>${course.title}</h3>

                <p>${course.description}</p>

                <div class="progress-meta">

                    <span>Course Progress</span>

                    <span>${course.progress}%</span>

                </div>

                <div class="progress-track">

                    <div class="progress-fill"
                         style="width:${course.progress}%">
                    </div>

                </div>

                <div class="course-footer">

                    <small>${course.lessons}</small>

                    <button
                        type="button"
                        data-course="${course.id}">

                        ${
                            course.progress === 100
                            ? "Review Course →"
                            : "Continue →"
                        }

                    </button>

                </div>

            </div>

        </div>
    `;

}


// ==========================================
// DISPLAY COURSES
// ==========================================

function renderCourses() {

    const searchInput = document.getElementById(
        "searchInput"
    );

    const searchText = searchInput
        ? searchInput.value.toLowerCase().trim()
        : "";


    const filteredCourses = courses.filter(function(course) {

        const matchesFilter =
            currentFilter === "all" ||

            (
                currentFilter === "completed" &&
                course.progress === 100
            ) ||

            (
                currentFilter === "active" &&
                course.progress < 100
            );


        const matchesSearch =
            course.title.toLowerCase().includes(searchText) ||

            course.category.toLowerCase().includes(searchText) ||

            course.description.toLowerCase().includes(searchText);


        return matchesFilter && matchesSearch;

    });


    // ALL COURSES

    const allCourses = document.getElementById(
        "allCourses"
    );

    if (allCourses) {

        allCourses.innerHTML =
            filteredCourses.map(createCourseCard).join("");

    }


    // EMPTY COURSES MESSAGE

    const emptyCourses = document.getElementById(
        "emptyCourses"
    );

    if (emptyCourses) {

        emptyCourses.hidden = filteredCourses.length > 0;

    }


    // CONTINUE LEARNING

    const activeCourses = courses
        .filter(function(course) {
            return course.progress < 100;
        })
        .slice(0, 2);


    const continueCourses = document.getElementById(
        "continueCourses"
    );

    if (continueCourses) {

        continueCourses.innerHTML =
            activeCourses.map(createCourseCard).join("");

    }


    // UPDATE PROGRESS AND STATISTICS

    renderProgress();

    updateStatistics();

}


// ==========================================
// UPDATE DASHBOARD STATISTICS
// ==========================================

function updateStatistics() {

    const totalCourses = courses.length;

    const completedCourses = courses.filter(function(course) {

        return course.progress === 100;

    }).length;


    const activeCourses = totalCourses - completedCourses;


    const totalProgress = courses.reduce(function(sum, course) {

        return sum + course.progress;

    }, 0);


    const averageProgress = totalCourses
        ? Math.round(totalProgress / totalCourses)
        : 0;


    // UPDATE STATISTIC VALUES

    const statistics = {
        enrolledCount: String(totalCourses).padStart(2, "0"),

        completedCount: String(completedCourses).padStart(2, "0"),

        activeCount: String(activeCourses).padStart(2, "0"),

        averageProgress: averageProgress + "%",

        circleProgress: averageProgress + "%"
    };


    Object.keys(statistics).forEach(function(id) {

        const element = document.getElementById(id);

        if (element) {

            element.textContent = statistics[id];

        }

    });


    // UPDATE CIRCULAR PROGRESS

    const progressCircle = document.getElementById(
        "progressCircle"
    );

    if (progressCircle) {

        progressCircle.style.background = `
            conic-gradient(
                var(--gold) 0 ${averageProgress}%,
                #f4efe3 ${averageProgress}% 100%
            )
        `;

    }

}


// ==========================================
// RENDER LEARNING PROGRESS
// ==========================================

function renderProgress() {

    const progressList = document.getElementById(
        "progressList"
    );

    if (!progressList) {
        return;
    }


    progressList.innerHTML = courses.map(function(course) {

        return `
            <div class="progress-row">

                <div class="progress-row-header">

                    <strong>${course.title}</strong>

                    <span>
                        ${course.progress}% Complete
                    </span>

                </div>

                <div class="progress-track">

                    <div class="progress-fill"
                         style="width:${course.progress}%">
                    </div>

                </div>

            </div>
        `;

    }).join("");

}


// ==========================================
// HANDLE SIDEBAR AND COURSE CLICKS
// ==========================================

document.addEventListener("click", function(event) {

    // SIDEBAR NAVIGATION

    const navButton = event.target.closest("[data-view]");

    if (navButton) {

        event.preventDefault();

        const viewName = navButton.dataset.view;

        showView(viewName);

        return;

    }


    // COURSE DETAILS NAVIGATION

    const courseButton = event.target.closest("[data-course]");

    if (courseButton) {

        event.preventDefault();

        const courseId = Number(
            courseButton.dataset.course
        );

        const selectedCourse = courses.find(function(course) {

            return course.id === courseId;

        });


        if (selectedCourse) {

            window.location.href =
                "Course-Details.html?id=" + selectedCourse.id;

        }

    }

});


// ==========================================
// COURSE FILTER BUTTONS
// ==========================================

document.querySelectorAll(".filter-btn").forEach(function(button) {

    button.addEventListener("click", function() {

        document.querySelectorAll(".filter-btn").forEach(function(btn) {

            btn.classList.remove("active");

        });


        this.classList.add("active");

        currentFilter = this.dataset.filter || "all";

        renderCourses();

    });

});


// ==========================================
// COURSE SEARCH
// ==========================================

const searchInput = document.getElementById(
    "searchInput"
);

if (searchInput) {

    searchInput.addEventListener("input", function() {

        showView("courses");

        renderCourses();

    });

}


// ==========================================
// CONTINUE LEARNING BUTTON
// ==========================================

// ==========================================
// SMART CONTINUE LEARNING BUTTON
// ==========================================

const continueLearning = document.getElementById(
    "continueLearning"
);

if (continueLearning) {

    continueLearning.addEventListener("click", function() {

        // Find the most recently opened course
        const savedCourseId = localStorage.getItem(
            "learnovaLastCourse"
        );

        const selectedCourse = courses.find(function(course) {
            return String(course.id) === savedCourseId;
        });

        // If no course has been opened yet
        if (!selectedCourse) {
            showView("courses");
            showNotification("Choose a course to start learning.");
            return;
        }

        const savedLesson = Number(
            localStorage.getItem(
                "learnovaLastLesson_" + selectedCourse.id
            ) || "0"
        );

        const totalLessons =
            courseLessonCounts[selectedCourse.id];

        const lessonIndex =
            Number.isInteger(savedLesson) &&
            savedLesson >= 0 &&
            savedLesson < totalLessons
                ? savedLesson
                : 0;

        window.location.href =
            "Lesson-Player.html?course=" +
            selectedCourse.id +
            "&lesson=" +
            lessonIndex;

    });

}


// ==========================================
// NOTIFICATION BUTTON
// ==========================================

const notificationBtn = document.getElementById(
    "notificationBtn"
);

if (notificationBtn) {

    notificationBtn.addEventListener("click", function() {

        showNotification(
            "You are all caught up! No new notifications."
        );

    });

}


// ==========================================
// DISPLAY CURRENT DATE
// ==========================================

const currentDate = new Date();

const currentDateElement = document.getElementById(
    "currentDate"
);

if (currentDateElement) {

    currentDateElement.textContent =
        currentDate.toLocaleDateString("en-IN", {

            weekday: "long",

            day: "numeric",

            month: "short",

            year: "numeric"

        });

}


// ==========================================
// STUDENT PROFILE
// ==========================================

function updateStudentName(name) {

    const profileName = document.getElementById(
        "profileName"
    );

    const topUsername = document.getElementById(
        "topUsername"
    );

    const displayName = document.getElementById(
        "displayName"
    );

    const profileAvatar = document.getElementById(
        "profileAvatar"
    );

    const topAvatar = document.getElementById(
        "topAvatar"
    );


    if (profileName) {

        profileName.textContent = name;

    }


    if (topUsername) {

        topUsername.textContent = name;

    }


    if (displayName) {

        displayName.value = name;

    }


    if (profileAvatar) {

        profileAvatar.textContent =
            name.charAt(0).toUpperCase();

    }


    if (topAvatar) {

        topAvatar.textContent =
            name.charAt(0).toUpperCase();

    }

}


// ==========================================
// LOAD SAVED STUDENT NAME
// ==========================================

const savedName =
    localStorage.getItem("learnovaStudentName") || "Student";

updateStudentName(savedName);


// ==========================================
// SAVE STUDENT PROFILE
// ==========================================

const profileForm = document.getElementById(
    "profileForm"
);

if (profileForm) {

    profileForm.addEventListener("submit", function(event) {

        event.preventDefault();

        const displayName = document.getElementById(
            "displayName"
        );

        if (!displayName) {
            return;
        }

        const name = displayName.value.trim();

        if (name === "") {

            showNotification("Please enter your name.");

            return;

        }


        localStorage.setItem(
            "learnovaStudentName",
            name
        );


        updateStudentName(name);


        showNotification(
            "Profile name updated successfully!"
        );

    });

}


// ==========================================
// INITIALIZE STUDENT DASHBOARD
// ==========================================

renderCourses();

console.log("Learnova Student Dashboard initialized successfully!");