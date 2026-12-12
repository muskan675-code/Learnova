/* ==========================================
   LEARNOVA - COURSE DETAILS JAVASCRIPT
   ========================================== */


// COURSE DATABASE (FRONTEND DEMO DATA)

const courseData = {

    1: {
        title: "Java Programming",
        category: "PROGRAMMING",
        description:
            "Master Java programming from the fundamentals to object-oriented programming. Build strong coding skills through practical examples and structured lessons.",
        instructor: "Learnova Instructor",
        level: "Beginner",
        progress: 60,

        modules: [
            {
                title: "Module 1: Java Fundamentals",
                lessons: [
                    "Introduction to Java",
                    "Installing Java and Eclipse",
                    "Variables and Data Types",
                    "Operators and Expressions"
                ]
            },

            {
                title: "Module 2: Control Statements",
                lessons: [
                    "Conditional Statements",
                    "Loops in Java",
                    "Arrays",
                    "Methods"
                ]
            },

            {
                title: "Module 3: Object-Oriented Programming",
                lessons: [
                    "Classes and Objects",
                    "Constructors",
                    "Inheritance",
                    "Polymorphism"
                ]
            },

            {
                title: "Module 4: Advanced Java",
                lessons: [
                    "Exception Handling",
                    "Collections Framework",
                    "File Handling",
                    "Java Mini Project"
                ]
            }
        ]
    },


    2: {
        title: "Web Development",
        category: "WEB DEVELOPMENT",
        description:
            "Learn how to build beautiful, responsive and interactive websites using HTML, CSS and JavaScript.",
        instructor: "Learnova Instructor",
        level: "Beginner",
        progress: 40,

        modules: [
            {
                title: "Module 1: HTML Fundamentals",
                lessons: [
                    "Introduction to HTML",
                    "HTML Elements",
                    "Forms and Tables",
                    "Semantic HTML"
                ]
            },

            {
                title: "Module 2: CSS Styling",
                lessons: [
                    "Introduction to CSS",
                    "CSS Selectors",
                    "Flexbox and Grid",
                    "Responsive Web Design"
                ]
            },

            {
                title: "Module 3: JavaScript",
                lessons: [
                    "JavaScript Basics",
                    "Variables and Functions",
                    "DOM Manipulation",
                    "JavaScript Events"
                ]
            }
        ]
    },


    3: {
        title: "Python Fundamentals",
        category: "PROGRAMMING",
        description:
            "Learn Python programming through beginner-friendly lessons, practical examples and programming exercises.",
        instructor: "Learnova Instructor",
        level: "Beginner",
        progress: 20,

        modules: [
            {
                title: "Module 1: Python Basics",
                lessons: [
                    "Introduction to Python",
                    "Python Installation",
                    "Variables and Data Types",
                    "Input and Output"
                ]
            },

            {
                title: "Module 2: Programming Logic",
                lessons: [
                    "Conditional Statements",
                    "Loops",
                    "Functions",
                    "Lists and Tuples"
                ]
            },

            {
                title: "Module 3: Python Projects",
                lessons: [
                    "Working with Dictionaries",
                    "File Handling",
                    "Exception Handling",
                    "Python Mini Project"
                ]
            }
        ]
    },


    4: {
        title: "Database Management",
        category: "DATABASE & SQL",
        description:
            "Understand database management systems, relational databases and SQL queries through practical lessons.",
        instructor: "Learnova Instructor",
        level: "Beginner",
        progress: 100,

        modules: [
            {
                title: "Module 1: Database Fundamentals",
                lessons: [
                    "Introduction to DBMS",
                    "Types of Databases",
                    "Relational Database Concepts",
                    "Database Design"
                ]
            },

            {
                title: "Module 2: SQL Fundamentals",
                lessons: [
                    "Introduction to SQL",
                    "SELECT Queries",
                    "INSERT UPDATE DELETE",
                    "SQL Constraints"
                ]
            },

            {
                title: "Module 3: Advanced SQL",
                lessons: [
                    "SQL Joins",
                    "Aggregate Functions",
                    "Subqueries",
                    "Database Mini Project"
                ]
            }
        ]
    }

};


// GET SELECTED COURSE ID

const urlParams = new URLSearchParams(window.location.search);

const courseId = urlParams.get("id") || "1";

const selectedCourse = courseData[courseId];


// NOTIFICATION FUNCTION

let toastTimer;

function showToast(message) {

    const toast = document.getElementById("toast");

    toast.textContent = message;

    toast.classList.add("show");

    clearTimeout(toastTimer);

    toastTimer = setTimeout(function () {
        toast.classList.remove("show");
    }, 3000);

}


// COUNT LESSONS

function countLessons(course) {

    let total = 0;

    course.modules.forEach(function (module) {
        total += module.lessons.length;
    });

    return total;

}


// DISPLAY COURSE INFORMATION

function displayCourse(course) {
		course.progress = getCourseProgress(courseId);

    const total = countLessons(course);

    const completed = Math.round(
        (course.progress / 100) * total
    );

    document.title = course.title + " | Learnova";

    document.getElementById("breadcrumbCourse").textContent =
        course.title;

    document.getElementById("courseTitle").textContent =
        course.title;

    document.getElementById("courseCategory").textContent =
        course.category;

    document.getElementById("courseDescription").textContent =
        course.description;

    document.getElementById("aboutCourse").textContent =
        course.description;

    document.getElementById("courseInstructor").textContent =
        "👨‍🏫 " + course.instructor;

    document.getElementById("courseDuration").textContent =
        "⏱ " + total + " Lessons";

    document.getElementById("courseLevel").textContent =
        "📚 " + course.level;

    document.getElementById("lessonCount").textContent =
        total + " Lessons";

    document.getElementById("progressValue").textContent =
        course.progress + "%";

    document.getElementById("progressFill").style.width =
        course.progress + "%";

    document.getElementById("progressCircle").style.background =
        "conic-gradient(#D9B85F 0 " +
        course.progress + "%, #F0EADB " +
        course.progress + "% 100%)";

    document.getElementById("completedLessons").textContent =
        completed;

    document.getElementById("totalLessons").textContent =
        total;


    // PROGRESS MESSAGE

    const progressText = document.getElementById("progressText");

    if (course.progress === 100) {

        progressText.textContent =
            "Amazing work! You have completed this course.";

    } else if (course.progress >= 50) {

        progressText.textContent =
            "You're doing great! Keep up the momentum.";

    } else {

        progressText.textContent =
            "Every lesson brings you closer to your goal.";

    }


    // GENERATE CURRICULUM

    const curriculum = document.getElementById("curriculum");

    curriculum.innerHTML = "";

    let lessonNumber = 0;

    course.modules.forEach(function (module, moduleIndex) {

        const moduleElement = document.createElement("details");

        moduleElement.className = "module";

        if (moduleIndex === 0) {
            moduleElement.open = true;
        }


        const moduleHeading = document.createElement("summary");

        moduleHeading.className = "module-header";

        moduleHeading.textContent = module.title;

        moduleElement.appendChild(moduleHeading);


        module.lessons.forEach(function (lesson) {

            lessonNumber++;

            const lessonElement = document.createElement("div");

            lessonElement.className = "lesson";


            const lessonTitle = document.createElement("span");

            lessonTitle.className = "lesson-title";

            lessonTitle.textContent =
                lessonNumber + ". " + lesson;


            const lessonButton = document.createElement("button");

            lessonButton.textContent = "View Lesson";


			const currentLessonIndex = lessonNumber - 1;

			lessonButton.addEventListener("click", function () {

			    window.location.href =
			        "Lesson-Player.html?course=" +
			        encodeURIComponent(courseId) +
			        "&lesson=" +
			        currentLessonIndex;

			});

			});

            lessonElement.appendChild(lessonTitle);

            lessonElement.appendChild(lessonButton);

            moduleElement.appendChild(lessonElement);

        });


        curriculum.appendChild(moduleElement);

    });

}


// INITIALIZE PAGE

if (!selectedCourse) {

    window.location.href = "Student-Dashboard.html";

} else {

    displayCourse(selectedCourse);

}


// CONTINUE LEARNING

// ==========================================
// CONTINUE LEARNING - PERMANENT FIX
// ==========================================

const continueBtn = document.getElementById("continueBtn");

if (continueBtn) {

    continueBtn.addEventListener("click", function () {

        const savedLesson = Number(
            localStorage.getItem(
                "learnovaLastLesson_" + courseId
            ) || "0"
        );

        const totalLessons = countLessons(selectedCourse);

        const lessonIndex =
            Number.isInteger(savedLesson) &&
            savedLesson >= 0 &&
            savedLesson < totalLessons
                ? savedLesson
                : 0;

        window.location.href =
            "Lesson-Player.html?course=" +
            courseId +
            "&lesson=" +
            lessonIndex;

    });

}
// RESOURCE BUTTONS

document.querySelectorAll(".resource-btn")
    .forEach(function (button) {

        button.addEventListener("click", function () {

            const resourceName = button.dataset.resource;

            showToast(
                resourceName + " will be available soon."
            );

        });

    });


// RESOURCE SHORTCUT

document.getElementById("resourcesShortcut")
    .addEventListener("click", function (event) {

        event.preventDefault();

        document.querySelector(".resources-panel")
            .scrollIntoView({
                behavior: "smooth"
            });

    });
	// ========================================
	// LEARNOVA - DYNAMIC COURSE PROGRESS
	// ========================================

	function getCourseProgress(courseId) {

	    const savedData = localStorage.getItem(
	        "learnovaCompleted_" + courseId
	    );

	    if (!savedData) {
	        return 0;
	    }

	    let completedLessons = [];

	    try {
	        completedLessons = JSON.parse(savedData);
	    } catch (error) {
	        return 0;
	    }

	    if (!Array.isArray(completedLessons)) {
	        return 0;
	    }

	    const course = courseData[courseId];

	    if (!course || !course.modules) {
	        return 0;
	    }

	    let totalLessons = 0;

	    course.modules.forEach(function(module) {
	        totalLessons += module.lessons.length;
	    });

	    if (totalLessons === 0) {
	        return 0;
	    }

	    const validCompleted = new Set(
	        completedLessons.filter(function(index) {
	            return Number.isInteger(index) &&
	                   index >= 0 &&
	                   index < totalLessons;
	        })
	    );

	    return Math.round(
	        (validCompleted.size / totalLessons) * 100
	    );
	}