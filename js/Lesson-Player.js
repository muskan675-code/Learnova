/* ==========================================
   LEARNOVA - INTERACTIVE LESSON PLAYER
   YouTube + MP4 + Quiz + Notes + Progress
========================================== */

"use strict";

/* ==========================================
   COURSE DATA
========================================== */

const lessonCourses = {

    1: {
        title: "Java Programming",
        modules: [
            {
                title: "Java Fundamentals",
                lessons: [
                    "Introduction to Java",
                    "Installing Java and Eclipse",
                    "Variables and Data Types",
                    "Operators and Expressions"
                ]
            },
            {
                title: "Control Statements",
                lessons: [
                    "Conditional Statements",
                    "Loops in Java",
                    "Arrays",
                    "Methods"
                ]
            },
            {
                title: "Object-Oriented Programming",
                lessons: [
                    "Classes and Objects",
                    "Constructors",
                    "Inheritance",
                    "Polymorphism"
                ]
            },
            {
                title: "Advanced Java",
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
        modules: [
            {
                title: "HTML Fundamentals",
                lessons: [
                    "Introduction to HTML",
                    "HTML Elements",
                    "Forms and Tables",
                    "Semantic HTML"
                ]
            },
            {
                title: "CSS Styling",
                lessons: [
                    "Introduction to CSS",
                    "CSS Selectors",
                    "Flexbox and Grid",
                    "Responsive Web Design"
                ]
            },
            {
                title: "JavaScript",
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
        modules: [
            {
                title: "Python Basics",
                lessons: [
                    "Introduction to Python",
                    "Python Installation",
                    "Variables and Data Types",
                    "Input and Output"
                ]
            },
            {
                title: "Programming Logic",
                lessons: [
                    "Conditional Statements",
                    "Loops",
                    "Functions",
                    "Lists and Tuples"
                ]
            },
            {
                title: "Python Projects",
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
        modules: [
            {
                title: "Database Fundamentals",
                lessons: [
                    "Introduction to DBMS",
                    "Types of Databases",
                    "Relational Database Concepts",
                    "Database Design"
                ]
            },
            {
                title: "SQL Fundamentals",
                lessons: [
                    "Introduction to SQL",
                    "SELECT Queries",
                    "INSERT UPDATE DELETE",
                    "SQL Constraints"
                ]
            },
            {
                title: "Advanced SQL",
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


/* ==========================================
   SAMPLE VIDEO CONFIGURATION

   Replace these with your actual lectures.

   YouTube:
   { type: "youtube", src: "VIDEO_ID_OR_URL" }

   MP4:
   { type: "mp4", src: "videos/lesson.mp4" }
========================================== */
/* ==========================================
   LEARNOVA - SMART VIDEO SELECTION
   ========================================== */

const LEARNOVA_YOUTUBE_API_KEY = "";

async function findBestYouTubeVideo(courseTitle, lessonTitle) {

    if (!LEARNOVA_YOUTUBE_API_KEY) {
        alert(
            "YouTube API key is required for automatic video selection."
        );
        return null;
    }

    const searchQuery =
        courseTitle + " " + lessonTitle +
        " tutorial for beginners Hindi English";

    try {

        const searchURL =
            "https://www.googleapis.com/youtube/v3/search?" +
            new URLSearchParams({
                part: "snippet",
                q: searchQuery,
                type: "video",
                videoEmbeddable: "true",
                maxResults: "25",
                key: LEARNOVA_YOUTUBE_API_KEY
            });

        const searchResponse = await fetch(searchURL);

        if (!searchResponse.ok) {
            throw new Error("YouTube search failed");
        }

        const searchData = await searchResponse.json();

        const videoIds = (searchData.items || [])
            .map(item => item.id.videoId)
            .filter(Boolean);

        if (videoIds.length === 0) {
            return null;
        }

        const detailsURL =
            "https://www.googleapis.com/youtube/v3/videos?" +
            new URLSearchParams({
                part: "statistics,status,snippet",
                id: videoIds.join(","),
                key: LEARNOVA_YOUTUBE_API_KEY
            });

        const detailsResponse = await fetch(detailsURL);

        if (!detailsResponse.ok) {
            throw new Error("Video details unavailable");
        }

        const detailsData = await detailsResponse.json();

        const videos = (detailsData.items || [])
            .filter(video =>
                video.status?.embeddable === true &&
                video.status?.privacyStatus === "public"
            )
            .map(video => {

                const views = Number(
                    video.statistics?.viewCount || 0
                );

                const likes = Number(
                    video.statistics?.likeCount || 0
                );

                const title =
                    video.snippet?.title?.toLowerCase() || "";

                const topicWords = lessonTitle
                    .toLowerCase()
                    .split(/\s+/)
                    .filter(word => word.length > 2);

                const relevance = topicWords.filter(
                    word => title.includes(word)
                ).length;

                const score =
                    relevance * 100 +
                    Math.log10(views + 1) * 10 +
                    Math.log10(likes + 1) * 5;

                return {
                    id: video.id,
                    title: video.snippet?.title || "",
                    views: views,
                    likes: likes,
                    score: score,
                    url:
                        "https://www.youtube.com/watch?v=" +
                        video.id
                };

            });

        videos.sort((a, b) => b.score - a.score);

        return videos[0] || null;

    } catch (error) {

        console.error("Learnova video search:", error);

        return null;
    }
}

const defaultLessonVideos = {

    1: {
        0: {
            type: "youtube",
            src: "https://www.youtube.com/watch?v=eIrMbAQSU34"
        },

        1: {
            type: "mp4",
            src: "videos/sample-lesson.mp4"
        }
    },

	2: {
	    type: "youtube",
	    src: "https://www.youtube.com/watch?v=X0zdAG7gfgs"
	},
    3: {},
    4: {}
};


/* ==========================================
   SAMPLE QUIZ QUESTIONS

   Questions are mapped by course ID
   and zero-based lesson index.
========================================== */

const lessonQuizzes = {

    1: {

        0: {
            question: "Which statement about Java is correct?",
            options: [
                "Java is only used for designing websites",
                "Java is a programming language",
                "Java cannot use classes",
                "Java does not support loops"
            ],
            answer: 1,
            explanation:
                "Java is a general-purpose programming language."
        },

        1: {
            question: "Which tool is used to write and run Java code?",
            options: [
                "Eclipse IDE",
                "Paint",
                "Calculator",
                "Notepad only"
            ],
            answer: 0,
            explanation:
                "Eclipse is an IDE commonly used for Java development."
        },

        2: {
            question: "Which data type stores whole numbers in Java?",
            options: [
                "boolean",
                "String",
                "int",
                "char"
            ],
            answer: 2,
            explanation:
                "The int data type stores integer values."
        },

        3: {
            question: "Which operator is used for addition in Java?",
            options: [
                "*",
                "+",
                "%",
                "&&"
            ],
            answer: 1,
            explanation:
                "The + operator performs addition on numeric values."
        }

    },

    2: {

        0: {
            question: "What does HTML stand for?",
            options: [
                "Hyper Text Markup Language",
                "High Text Machine Language",
                "Hyper Tool Multi Language",
                "Home Text Markup Language"
            ],
            answer: 0,
            explanation:
                "HTML stands for Hyper Text Markup Language."
        },

        4: {
            question: "What is CSS mainly used for?",
            options: [
                "Storing database records",
                "Styling web pages",
                "Compiling Java",
                "Running SQL queries"
            ],
            answer: 1,
            explanation:
                "CSS controls the appearance and layout of web pages."
        },

        8: {
            question: "Which language adds interactivity to websites?",
            options: [
                "HTML",
                "CSS",
                "JavaScript",
                "SQL"
            ],
            answer: 2,
            explanation:
                "JavaScript enables interactive website behavior."
        }

    },

    3: {

        0: {
            question: "Which statement about Python is correct?",
            options: [
                "Python is a programming language",
                "Python is only a database",
                "Python cannot use functions",
                "Python is a CSS framework"
            ],
            answer: 0,
            explanation:
                "Python is a high-level programming language."
        }

    },

    4: {

        0: {
            question: "What does DBMS stand for?",
            options: [
                "Database Management System",
                "Data Browser Main Server",
                "Digital Backup Memory System",
                "Database Machine Software"
            ],
            answer: 0,
            explanation:
                "DBMS stands for Database Management System."
        },

        4: {
            question: "What is SQL used for?",
            options: [
                "Editing images",
                "Managing and querying relational data",
                "Styling websites",
                "Playing videos"
            ],
            answer: 1,
            explanation:
                "SQL is used to work with relational databases."
        }

    }
};


/* ==========================================
   URL PARAMETERS AND STATE
========================================== */

const params = new URLSearchParams(window.location.search);

const courseId = params.get("course") || "1";
// ==========================================
// TRACK LAST OPENED COURSE
// ==========================================

localStorage.setItem(
    "learnovaLastCourse",
    String(courseId)
);

const course = lessonCourses[courseId];

const lessons = [];

let currentLessonIndex = 0;

let completedLessons = [];

let bookmarkedLessons = [];

let toastTimer = null;

let notesTimer = null;

let previewObjectUrl = null;

let activeVideoType = null;

let activeVideoSource = null;

let sessionSeconds = 0;


/* ==========================================
   DOM HELPERS
========================================== */

function byId(id) {
    return document.getElementById(id);
}

function storageKey(prefix, lessonIndex = currentLessonIndex) {
    return prefix + "_" + courseId + "_" + lessonIndex;
}

function readJSON(key, fallback) {

    try {

        const value = localStorage.getItem(key);

        return value === null
            ? fallback
            : JSON.parse(value);

    } catch (error) {

        console.warn("Unable to read:", key, error);

        return fallback;
    }
}

function writeJSON(key, value) {

    try {

        localStorage.setItem(key, JSON.stringify(value));

    } catch (error) {

        console.warn("Unable to save:", key, error);

        showToast("Browser storage is unavailable.");
    }
}

function escapeHTML(value) {

    return String(value).replace(/[&<>"']/g, function (character) {

        const replacements = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        };

        return replacements[character];
    });
}


/* ==========================================
   INITIALIZE
========================================== */

if (!course) {

    window.location.href = "Student-Dashboard.html";

} else {

    course.modules.forEach(function (module, moduleIndex) {

        module.lessons.forEach(function (lessonTitle, lessonIndex) {

            lessons.push({

                title: lessonTitle,

                moduleIndex: moduleIndex,

                lessonIndex: lessonIndex,

                description:
                    "In this lesson, you will explore " +
                    lessonTitle.toLowerCase() +
                    " through structured explanations " +
                    "and practical learning."

            });

        });

    });

    completedLessons = readJSON(
        "learnovaCompleted_" + courseId,
        []
    );

    bookmarkedLessons = readJSON(
        "learnovaBookmarks_" + courseId,
        []
    );

    if (!Array.isArray(completedLessons)) {
        completedLessons = [];
    }

    if (!Array.isArray(bookmarkedLessons)) {
        bookmarkedLessons = [];
    }

    completedLessons = completedLessons.filter(function (index) {

        return Number.isInteger(index) &&
            index >= 0 &&
            index < lessons.length;

    });

    bookmarkedLessons = bookmarkedLessons.filter(function (index) {

        return Number.isInteger(index) &&
            index >= 0 &&
            index < lessons.length;

    });

    const requestedLessonParam = params.get("lesson");

    const requestedLesson = requestedLessonParam === null
        ? NaN
        : Number(requestedLessonParam);

    const savedLesson = Number(
        localStorage.getItem("learnovaLastLesson_" + courseId) || "0"
    );

    currentLessonIndex =
        Number.isInteger(requestedLesson) &&
        requestedLesson >= 0 &&
        requestedLesson < lessons.length
            ? requestedLesson
            : savedLesson;

    if (
        !Number.isInteger(currentLessonIndex) ||
        currentLessonIndex < 0 ||
        currentLessonIndex >= lessons.length
    ) {

        currentLessonIndex = 0;
    }

    initializePlayer();
}


/* ==========================================
   TOAST NOTIFICATIONS
========================================== */

function showToast(message) {

    const toast = byId("toast");

    if (!toast) {
        return;
    }

    toast.textContent = message;

    toast.classList.add("show");

    clearTimeout(toastTimer);

    toastTimer = setTimeout(function () {

        toast.classList.remove("show");

    }, 3000);
}


/* ==========================================
   SAVE COURSE PROGRESS
========================================== */

function saveProgress() {

    writeJSON(
        "learnovaCompleted_" + courseId,
        completedLessons
    );

    writeJSON(
        "learnovaBookmarks_" + courseId,
        bookmarkedLessons
    );
}


/* ==========================================
   INITIALIZE PLAYER
========================================== */

function initializePlayer() {

    byId("sidebarCourseTitle").textContent = course.title;

    byId("courseName").textContent = course.title;

    byId("courseBreadcrumb").textContent = course.title;

    byId("courseBreadcrumb").href =
        "Course-Details.html?id=" + courseId;

    byId("backToCourse").href =
        "Course-Details.html?id=" + courseId;

    byId("sidebarLessonCount").textContent =
        lessons.length + " Lessons";

    setupEventListeners();

    loadLesson(currentLessonIndex);

    updateProgress();

    updateStreak();

    startSessionTimer();
}


/* ==========================================
   RENDER CURRICULUM
========================================== */

function renderCurriculum() {

    const container = byId("curriculumList");

    container.innerHTML = "";

    let globalIndex = 0;

    course.modules.forEach(function (module, moduleIndex) {

        const moduleElement = document.createElement("details");

        moduleElement.className = "curriculum-module";

        const heading = document.createElement("summary");

        heading.textContent =
            "Module " + (moduleIndex + 1) +
            ": " + module.title;

        moduleElement.appendChild(heading);

        module.lessons.forEach(function (lessonTitle) {

            const lessonIndex = globalIndex++;

            const lessonElement = document.createElement("div");

            lessonElement.className = "curriculum-lesson";

            if (lessonIndex === currentLessonIndex) {

                lessonElement.classList.add("active");

                moduleElement.open = true;
            }

            const status = document.createElement("span");

            status.className = "lesson-status";

            status.textContent =
                completedLessons.includes(lessonIndex)
                    ? "✅"
                    : "○";

            const title = document.createElement("span");

            title.textContent = lessonTitle;

            lessonElement.appendChild(status);

            lessonElement.appendChild(title);

            lessonElement.addEventListener("click", function () {

                loadLesson(lessonIndex);

                window.scrollTo({
                    top: 0,
                    behavior: "smooth"
                });

            });

            moduleElement.appendChild(lessonElement);

        });

        container.appendChild(moduleElement);

    });
}


/* ==========================================
   LOAD LESSON
========================================== */

function loadLesson(index) {

    if (
        !Number.isInteger(index) ||
        index < 0 ||
        index >= lessons.length
    ) {
        return;
    }

    saveCurrentNotes();

    stopCurrentVideo();

    currentLessonIndex = index;

    const lesson = lessons[index];

    document.title = lesson.title + " | Learnova";

    byId("lessonTitle").textContent = lesson.title;

    byId("lessonBreadcrumb").textContent = lesson.title;

    byId("lessonSubtitle").textContent =
        "Module " + (lesson.moduleIndex + 1) +
        " • Lesson " + (index + 1);

    byId("lessonDescription").textContent =
        lesson.description;

    byId("lessonPosition").textContent =
        "Lesson " + (index + 1) +
        " of " + lessons.length;

    byId("videoMessage").textContent =
        "Video lecture for " +
        lesson.title +
        " will be available soon.";

    localStorage.setItem(
        "learnovaLastLesson_" + courseId,
        String(index)
    );

    const newUrl =
        "Lesson-Player.html?course=" +
        encodeURIComponent(courseId) +
        "&lesson=" + index;

    window.history.replaceState({}, "", newUrl);

	loadNotes();

	updateLessonButtons();

	loadVideo();
	autoLoadBestVideo();

	renderQuiz();

    renderSavedMoments();

    renderCurriculum();

    byId("resourceContent").textContent = "";

    updateProgress();
}


/* ==========================================
   VIDEO SOURCE MANAGEMENT
========================================== */

function getLessonVideo(index = currentLessonIndex) {

    const customVideo = readJSON(
        storageKey("learnovaVideoSource", index),
        null
    );

    if (
        customVideo &&
        ["youtube", "mp4"].includes(customVideo.type) &&
        typeof customVideo.src === "string"
    ) {
        return customVideo;
    }

    const courseVideos = defaultLessonVideos[courseId] || {};

    return courseVideos[index] || null;
}
/* ==========================================
   AUTOMATIC VIDEO LOADER
   ========================================== */

async function autoLoadBestVideo() {

    // Existing manually selected videos ko preserve karo
    const existingVideo = getLessonVideo();

    if (existingVideo) {
        return;
    }

    // API key configure nahi hai toh search nahi hogi
    if (!LEARNOVA_YOUTUBE_API_KEY) {
        return;
    }

    const selectedCourse = courseId;
    const selectedLesson = currentLessonIndex;

    const lessonTitle = lessons[selectedLesson].title;

    const bestVideo = await findBestYouTubeVideo(
        course.title,
        lessonTitle
    );

    // Agar user doosre lesson par chala gaya ho
    if (
        courseId !== selectedCourse ||
        currentLessonIndex !== selectedLesson
    ) {
        return;
    }

    if (!bestVideo) {
        showToast("No suitable YouTube lecture found.");
        return;
    }

    // Selected video save karo
    writeJSON(
        storageKey("learnovaVideoSource", selectedLesson),
        {
            type: "youtube",
            src: bestVideo.url
        }
    );

    // Video player update karo
    stopCurrentVideo();
    loadVideo();

    showToast("Popular YouTube lecture loaded!");
}

/* ==========================================
   YOUTUBE URL PARSER
========================================== */

function getYouTubeVideoId(input) {

    if (!input) {
        return null;
    }

    const value = input.trim();

    if (/^[a-zA-Z0-9_-]{11}$/.test(value)) {
        return value;
    }

    try {

        const url = new URL(value);

        const hostname = url.hostname.toLowerCase();

        let videoId = null;

        if (
            hostname === "youtube.com" ||
            hostname === "www.youtube.com" ||
            hostname === "m.youtube.com" ||
            hostname === "youtube-nocookie.com" ||
            hostname === "www.youtube-nocookie.com"
        ) {

            if (url.pathname === "/watch") {

                videoId = url.searchParams.get("v");

            } else {

                const parts = url.pathname.split("/").filter(Boolean);

                if (
                    ["embed", "shorts", "live"].includes(parts[0])
                ) {

                    videoId = parts[1];
                }
            }

        } else if (
            hostname === "youtu.be" ||
            hostname === "www.youtu.be"
        ) {

            videoId = url.pathname.split("/").filter(Boolean)[0];
        }

        return videoId &&
            /^[a-zA-Z0-9_-]{11}$/.test(videoId)
                ? videoId
                : null;

    } catch (error) {

        return null;
    }
}


/* ==========================================
   STOP PREVIOUS VIDEO
========================================== */

function stopCurrentVideo() {

    const video = byId("lessonVideo");

    const youtube = byId("youtubePlayer");

    if (video) {

        if (
            activeVideoType === "mp4" &&
            Number.isFinite(video.currentTime) &&
            video.currentTime > 0
        ) {

            saveVideoPosition();
        }

        video.pause();

        video.removeAttribute("src");

        video.load();

        video.style.display = "none";
    }

    if (youtube) {

        youtube.src = "";

        youtube.hidden = true;

        youtube.style.display = "none";
    }

    if (previewObjectUrl) {

        URL.revokeObjectURL(previewObjectUrl);

        previewObjectUrl = null;
    }

    activeVideoType = null;

    activeVideoSource = null;
}


/* ==========================================
   LOAD VIDEO
========================================== */

function loadVideo() {

    const config = getLessonVideo();

    const video = byId("lessonVideo");

    const youtube = byId("youtubePlayer");

    const placeholder = byId("videoPlaceholder");

    const sourceType = byId("videoSourceType");

    const sourceInput = byId("videoSourceInput");

    const videoTypeLabel = byId("videoTypeLabel");

    byId("resumeStatus").textContent = "";

    sourceType.value = config ? config.type : "youtube";

    sourceInput.value = config ? config.src : "";

    if (!config) {

        placeholder.style.display = "flex";

        videoTypeLabel.textContent = "🎬 Lecture not configured";

        byId("videoMessage").textContent =
            "No lecture has been added for this lesson yet.";

        return;
    }

    if (config.type === "youtube") {

        const videoId = getYouTubeVideoId(config.src);

        if (!videoId) {

            placeholder.style.display = "flex";

            videoTypeLabel.textContent = "⚠ Invalid YouTube link";

            byId("videoMessage").textContent =
                "Please enter a valid YouTube video URL.";

            return;
        }

        activeVideoType = "youtube";

        activeVideoSource = config.src;

        youtube.src =
            "https://www.youtube-nocookie.com/embed/" +
            videoId +
            "?rel=0";

        youtube.hidden = false;

        youtube.style.display = "block";

        video.style.display = "none";

        placeholder.style.display = "none";

        videoTypeLabel.textContent = "▶ YouTube Lecture";

        byId("timestampBtn").disabled = true;

        byId("resumeStatus").textContent =
            "Video moments are available for MP4 lectures.";

        return;
    }

    if (config.type === "mp4") {

        activeVideoType = "mp4";

        activeVideoSource = config.src;

        video.src = config.src;

        video.style.display = "block";

        youtube.hidden = true;

        youtube.style.display = "none";

        placeholder.style.display = "none";

        videoTypeLabel.textContent = "🎥 MP4 Lecture";

        byId("timestampBtn").disabled = false;

        video.load();

        return;
    }

    placeholder.style.display = "flex";
}


/* ==========================================
   APPLY VIDEO SOURCE
========================================== */

function applyVideoSource() {

    const type = byId("videoSourceType").value;

    const src = byId("videoSourceInput").value.trim();

    if (!src) {

        showToast("Please enter a video URL or file path.");

        return;
    }

    if (type === "youtube") {

        if (!getYouTubeVideoId(src)) {

            showToast("Please enter a valid YouTube link.");

            return;
        }

    } else if (type === "mp4") {

        const isSafePath =
            !src.startsWith("/") &&
            !src.startsWith("\\") &&
            !src.includes("..") &&
            !src.includes("://") &&
            !src.startsWith("//") &&
            /^[a-zA-Z0-9_./% -]+\.(mp4|webm)(\?.*)?$/i.test(src);

        if (!isSafePath) {

            showToast(
                "Use a project path such as videos/lesson.mp4"
            );

            return;
        }
    }

    writeJSON(
        storageKey("learnovaVideoSource"),
        {
            type: type,
            src: src
        }
    );

    stopCurrentVideo();

    loadVideo();

    showToast("Lecture source updated successfully!");
}


/* ==========================================
   CLEAR CUSTOM VIDEO SOURCE
========================================== */

function clearVideoSource() {

    localStorage.removeItem(
        storageKey("learnovaVideoSource")
    );

    stopCurrentVideo();

    loadVideo();

    showToast("Custom video source removed.");
}


/* ==========================================
   PREVIEW LOCAL VIDEO
========================================== */

function previewLocalVideo(file) {

    if (!file) {
        return;
    }

    if (
        !["video/mp4", "video/webm"].includes(file.type)
    ) {

        showToast("Please select an MP4 or WebM video.");

        return;
    }

    stopCurrentVideo();

    previewObjectUrl = URL.createObjectURL(file);

    const video = byId("lessonVideo");

    video.src = previewObjectUrl;

    video.style.display = "block";

    byId("youtubePlayer").style.display = "none";

    byId("youtubePlayer").hidden = true;

    byId("videoPlaceholder").style.display = "none";

    activeVideoType = "preview";

    activeVideoSource = previewObjectUrl;

    byId("videoTypeLabel").textContent =
        "🎥 Local Video Preview";

    byId("resumeStatus").textContent =
        "Preview only — add this file to your videos folder.";

    byId("timestampBtn").disabled = true;

    video.load();

    showToast("Local video preview loaded.");
}


/* ==========================================
   VIDEO POSITION / RESUME
========================================== */

function saveVideoPosition() {

    if (activeVideoType !== "mp4") {
        return;
    }

    const video = byId("lessonVideo");

    if (
        !video ||
        !Number.isFinite(video.currentTime) ||
        video.currentTime < 0
    ) {
        return;
    }

    localStorage.setItem(
        storageKey("learnovaVideoPosition"),
        String(video.currentTime)
    );
}

function restoreVideoPosition() {

    if (activeVideoType !== "mp4") {
        return;
    }

    const video = byId("lessonVideo");

    const savedPosition = Number(
        localStorage.getItem(
            storageKey("learnovaVideoPosition")
        ) || "0"
    );

    if (
        !Number.isFinite(savedPosition) ||
        savedPosition <= 0
    ) {
        return;
    }

    if (
        Number.isFinite(video.duration) &&
        savedPosition >= video.duration - 5
    ) {
        return;
    }

    try {

        video.currentTime = savedPosition;

        byId("resumeStatus").textContent =
            "↻ Resumed from " +
            formatTime(savedPosition);

    } catch (error) {

        console.warn("Could not restore video position.");
    }
}

function formatTime(seconds) {

    const total = Math.floor(
        Number.isFinite(seconds) ? seconds : 0
    );

    const minutes = Math.floor(total / 60);

    const remaining = total % 60;

    return (
        String(minutes).padStart(2, "0") +
        ":" +
        String(remaining).padStart(2, "0")
    );
}


/* ==========================================
   SAVE VIDEO MOMENTS
========================================== */

function saveVideoMoment() {

    if (activeVideoType !== "mp4") {

        showToast("Video moments work with MP4 lectures.");

        return;
    }

    const video = byId("lessonVideo");

    const timestamp = Math.floor(video.currentTime);

    if (!Number.isFinite(timestamp)) {
        return;
    }

    const moments = readJSON(
        storageKey("learnovaVideoMoments"),
        []
    );

    const safeMoments = Array.isArray(moments)
        ? moments
        : [];

    if (
        safeMoments.some(function (moment) {

            return Math.abs(moment.time - timestamp) < 2;

        })
    ) {

        showToast("This video moment is already saved.");

        return;
    }

    safeMoments.push({
        time: timestamp,
        label: "Important moment at " + formatTime(timestamp)
    });

    safeMoments.sort(function (a, b) {
        return a.time - b.time;
    });

    writeJSON(
        storageKey("learnovaVideoMoments"),
        safeMoments
    );

    renderSavedMoments();

    showToast("Video moment saved!");
}


/* ==========================================
   RENDER SAVED MOMENTS
========================================== */

function renderSavedMoments() {

    const container = byId("savedMoments");

    const moments = readJSON(
        storageKey("learnovaVideoMoments"),
        []
    );

    if (!Array.isArray(moments) || moments.length === 0) {

        container.textContent =
            "No moments saved yet. Save important timestamps while watching an MP4 lecture.";

        return;
    }

    container.innerHTML = "";

    moments.forEach(function (moment, index) {

        const item = document.createElement("div");

        item.className = "moment-item";

        const label = document.createElement("span");

        label.textContent =
            "🔖 " + formatTime(Number(moment.time));

        const actions = document.createElement("div");

        actions.style.display = "flex";

        actions.style.gap = "8px";

        const jumpButton = document.createElement("button");

        jumpButton.type = "button";

        jumpButton.textContent = "▶ Jump";

        jumpButton.addEventListener("click", function () {

            if (activeVideoType !== "mp4") {

                showToast("Open the MP4 lecture to use this moment.");

                return;
            }

            const video = byId("lessonVideo");

            video.currentTime = Number(moment.time) || 0;

            video.play().catch(function () {

                showToast("Press play to continue watching.");

            });

            window.scrollTo({
                top: 0,
                behavior: "smooth"
            });

        });

        const removeButton = document.createElement("button");

        removeButton.type = "button";

        removeButton.textContent = "✕";

        removeButton.setAttribute(
            "aria-label",
            "Remove saved video moment"
        );

        removeButton.addEventListener("click", function () {

            const updated = moments.filter(function (_, i) {
                return i !== index;
            });

            writeJSON(
                storageKey("learnovaVideoMoments"),
                updated
            );

            renderSavedMoments();

            showToast("Video moment removed.");
        });

        actions.appendChild(jumpButton);

        actions.appendChild(removeButton);

        item.appendChild(label);

        item.appendChild(actions);

        container.appendChild(item);
    });
}


/* ==========================================
   UPDATE LESSON BUTTONS
========================================== */

function updateLessonButtons() {

    const isCompleted =
        completedLessons.includes(currentLessonIndex);

    const completeBtn = byId("completeBtn");

    completeBtn.textContent = isCompleted
        ? "✓ Completed"
        : "✓ Mark as Completed";

    completeBtn.classList.toggle(
        "completed",
        isCompleted
    );

    const isBookmarked =
        bookmarkedLessons.includes(currentLessonIndex);

    const bookmarkBtn = byId("bookmarkBtn");

    bookmarkBtn.textContent = isBookmarked
        ? "★ Bookmarked"
        : "☆ Bookmark";

    bookmarkBtn.classList.toggle(
        "active",
        isBookmarked
    );

    byId("previousBtn").disabled =
        currentLessonIndex === 0;

    byId("nextBtn").disabled =
        currentLessonIndex === lessons.length - 1;
}


/* ==========================================
   COMPLETE LESSON
========================================== */

function markLessonCompleted() {

    const index = currentLessonIndex;

    if (completedLessons.includes(index)) {

        showToast("You have already completed this lesson!");

        return;
    }

    completedLessons.push(index);

    saveProgress();

    updateLessonButtons();

    updateProgress();

    renderCurriculum();

    showAchievement();
}


/* ==========================================
   UPDATE PROGRESS
========================================== */

function updateProgress() {

    const percentage = Math.round(
        (completedLessons.length / lessons.length) * 100
    );

    byId("progressPercentage").textContent =
        percentage + "%";

    byId("sidebarProgress").textContent =
        percentage + "%";

    byId("progressFill").style.width =
        percentage + "%";

    byId("sidebarProgressFill").style.width =
        percentage + "%";

    byId("progressDescription").textContent =
        completedLessons.length +
        " of " +
        lessons.length +
        " lessons completed.";
}


/* ==========================================
   BOOKMARK LESSON
========================================== */

function toggleBookmark() {

    const index = currentLessonIndex;

    if (bookmarkedLessons.includes(index)) {

        bookmarkedLessons = bookmarkedLessons.filter(
            function (lessonIndex) {

                return lessonIndex !== index;
            }
        );

        showToast("Bookmark removed.");

    } else {

        bookmarkedLessons.push(index);

        showToast("Lesson bookmarked successfully!");
    }

    saveProgress();

    updateLessonButtons();
}


/* ==========================================
   NOTES
========================================== */

function loadNotes() {

    clearTimeout(notesTimer);

    const savedNotes = localStorage.getItem(
        storageKey("learnovaNotes")
    );

    byId("notesInput").value = savedNotes || "";

    byId("notesStatus").textContent =
        "Your notes are saved automatically.";
}

function saveCurrentNotes() {

    const notesInput = byId("notesInput");

    if (!notesInput) {
        return;
    }

    clearTimeout(notesTimer);

    localStorage.setItem(
        storageKey("learnovaNotes"),
        notesInput.value
    );
}

function saveNotes() {

    saveCurrentNotes();

    byId("notesStatus").textContent =
        "✓ Notes saved successfully";
}

function downloadTextFile(filename, content) {

    const blob = new Blob(
        [content],
        {
            type: "text/plain;charset=utf-8"
        }
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;

    link.download = filename;

    document.body.appendChild(link);

    link.click();

    link.remove();

    setTimeout(function () {

        URL.revokeObjectURL(url);

    }, 1000);
}

function downloadNotes() {

    const lesson = lessons[currentLessonIndex];

    const notes = byId("notesInput").value.trim();

    if (!notes) {

        showToast("Write some notes before exporting.");

        return;
    }

    const content =
        "LEARNOVA STUDY NOTES\n\n" +
        "Course: " + course.title + "\n" +
        "Lesson: " + lesson.title + "\n\n" +
        notes;

    downloadTextFile(
        "Learnova-Notes-Course-" +
        courseId +
        "-Lesson-" +
        (currentLessonIndex + 1) +
        ".txt",
        content
    );

    showToast("Study notes downloaded!");
}


/* ==========================================
   INTERACTIVE QUIZ
========================================== */

function getCurrentQuiz() {

    const courseQuiz = lessonQuizzes[courseId] || {};

    return courseQuiz[currentLessonIndex] || null;
}

function renderQuiz() {

    const container = byId("quizArea");

    container.innerHTML = "";

    const quiz = getCurrentQuiz();

    if (!quiz) {

        const empty = document.createElement("div");

        empty.className = "quiz-empty";

        empty.textContent =
            "Quiz questions for this lesson have not been added yet. " +
            "You can continue learning, take notes, and complete the lesson.";

        container.appendChild(empty);

        return;
    }

    const savedAnswer = readJSON(
        storageKey("learnovaQuizAnswer"),
        null
    );

    const card = document.createElement("div");

    card.className = "quiz-card";

    const heading = document.createElement("h3");

    heading.textContent = quiz.question;

    card.appendChild(heading);

    const options = document.createElement("div");

    options.className = "quiz-options";

    quiz.options.forEach(function (option, index) {

        const label = document.createElement("label");

        label.className = "quiz-option";

        const radio = document.createElement("input");

        radio.type = "radio";

        radio.name = "learnovaQuizOption";

        radio.value = String(index);

        if (
            savedAnswer &&
            savedAnswer.selected === index
        ) {
            radio.checked = true;
            label.classList.add("selected");
        }

        const text = document.createElement("span");

        text.textContent = option;

        radio.addEventListener("change", function () {

            options.querySelectorAll(".quiz-option")
                .forEach(function (item) {

                    item.classList.remove("selected");

                });

            label.classList.add("selected");
        });

        label.appendChild(radio);

        label.appendChild(text);

        options.appendChild(label);
    });

    card.appendChild(options);

    const actions = document.createElement("div");

    actions.className = "quiz-actions";

    const submitButton = document.createElement("button");

    submitButton.className = "primary-btn";

    submitButton.textContent = "Check Answer";

    const retryButton = document.createElement("button");

    retryButton.className = "secondary-btn";

    retryButton.textContent = "Try Again";

    const feedback = document.createElement("div");

    feedback.setAttribute("aria-live", "polite");

    function showFeedback(selectedIndex) {

        const correct = selectedIndex === quiz.answer;

        feedback.className =
            "quiz-feedback " +
            (correct ? "success" : "error");

        feedback.textContent =
            (correct
                ? "✓ Correct! "
                : "✕ Not quite. ") +
            quiz.explanation;

        options.querySelectorAll(".quiz-option")
            .forEach(function (label, index) {

                label.classList.remove(
                    "correct",
                    "incorrect"
                );

                if (index === quiz.answer) {

                    label.classList.add("correct");

                } else if (index === selectedIndex) {

                    label.classList.add("incorrect");
                }
            });
    }

    submitButton.addEventListener("click", function () {

        const selected = options.querySelector(
            'input[name="learnovaQuizOption"]:checked'
        );

        if (!selected) {

            showToast("Please select an answer first.");

            return;
        }

        const selectedIndex = Number(selected.value);

        writeJSON(
            storageKey("learnovaQuizAnswer"),
            {
                selected: selectedIndex,
                correct: selectedIndex === quiz.answer
            }
        );

        showFeedback(selectedIndex);

        showToast(
            selectedIndex === quiz.answer
                ? "Great job! Correct answer."
                : "Keep practicing! Try again."
        );
    });

    retryButton.addEventListener("click", function () {

        localStorage.removeItem(
            storageKey("learnovaQuizAnswer")
        );

        renderQuiz();

        showToast("Quiz reset. Try again!");
    });

    actions.appendChild(submitButton);

    actions.appendChild(retryButton);

    card.appendChild(actions);

    card.appendChild(feedback);

    container.appendChild(card);

    if (
        savedAnswer &&
        Number.isInteger(savedAnswer.selected)
    ) {

        showFeedback(savedAnswer.selected);
    }
}


/* ==========================================
   LESSON RESOURCES
========================================== */

function showResource(type) {

    const lesson = lessons[currentLessonIndex];

    const content = byId("resourceContent");

    if (type === "summary") {

        content.textContent =
            "LESSON SUMMARY\n\n" +
            "Topic: " + lesson.title + "\n\n" +
            lesson.description;

    } else if (type === "practice") {

        content.textContent =
            "PRACTICE EXERCISE\n\n" +
            "1. Write down three important concepts " +
            "from this lesson.\n" +
            "2. Explain the topic in your own words.\n" +
            "3. Create a small practical example.";

    } else if (type === "revision") {

        content.textContent =
            "QUICK REVISION\n\n" +
            "• Review your lesson notes.\n" +
            "• Identify the most important concepts.\n" +
            "• Explain the topic without looking at notes.\n" +
            "• Attempt the lesson quiz if available.";
    }
}

function downloadLessonSummary() {

    const lesson = lessons[currentLessonIndex];

    const content =
        "LEARNOVA LESSON SUMMARY\n\n" +
        "Course: " + course.title + "\n" +
        "Lesson: " + lesson.title + "\n\n" +
        lesson.description + "\n\n" +
        "REVISION CHECKLIST\n" +
        "1. Understand the key concepts.\n" +
        "2. Practice the examples.\n" +
        "3. Review your study notes.\n";

    downloadTextFile(
        "Learnova-Summary-Course-" +
        courseId +
        "-Lesson-" +
        (currentLessonIndex + 1) +
        ".txt",
        content
    );

    showToast("Lesson summary downloaded!");
}


/* ==========================================
   ACHIEVEMENT MODAL
========================================== */

function showAchievement() {

    const percentage = Math.round(
        (completedLessons.length / lessons.length) * 100
    );

    let title = "Lesson Completed! 🎉";

    let message =
        "Excellent progress! Keep moving forward.";

    if (percentage === 100) {

        title = "Course Completed! 🏆";

        message =
            "Congratulations! You have completed every lesson.";

    } else if (percentage >= 50) {

        title = "Halfway Hero! 🌟";

        message =
            "You've reached an important learning milestone.";
    }

    byId("achievementTitle").textContent = title;

    byId("achievementMessage").textContent = message;

    byId("achievementModal").classList.add("show");
}


/* ==========================================
   SESSION TIMER
========================================== */

function startSessionTimer() {

    setInterval(function () {

        sessionSeconds++;

        const minutes = Math.floor(
            sessionSeconds / 60
        );

        const seconds = sessionSeconds % 60;

        byId("sessionTimer").textContent =
            String(minutes).padStart(2, "0") +
            ":" +
            String(seconds).padStart(2, "0");

    }, 1000);
}


/* ==========================================
   LEARNING STREAK
========================================== */

function updateStreak() {

    const today = new Date().toLocaleDateString("en-CA");

    const lastVisit = localStorage.getItem(
        "learnovaLastVisit"
    );

    let streak = Number(
        localStorage.getItem("learnovaStreak") || "0"
    );

    if (lastVisit !== today) {

        if (lastVisit) {

            const previousDate = new Date(lastVisit);

            const currentDate = new Date(today);

            const difference = Math.round(
                (currentDate - previousDate) / 86400000
            );

            streak = difference === 1
                ? streak + 1
                : 1;

        } else {

            streak = 1;
        }

        localStorage.setItem(
            "learnovaStreak",
            String(streak)
        );

        localStorage.setItem(
            "learnovaLastVisit",
            today
        );
    }

    byId("streakCount").textContent = streak;
}


/* ==========================================
   EVENT LISTENERS
========================================== */

function setupEventListeners() {

    /* COMPLETE LESSON */

    byId("completeBtn").addEventListener(
        "click",
        markLessonCompleted
    );


    /* BOOKMARK LESSON */

    byId("bookmarkBtn").addEventListener(
        "click",
        toggleBookmark
    );


    /* PREVIOUS LESSON */

    byId("previousBtn").addEventListener(
        "click",
        function () {

            loadLesson(currentLessonIndex - 1);

            window.scrollTo({
                top: 0,
                behavior: "smooth"
            });
        }
    );


    /* NEXT LESSON */

    byId("nextBtn").addEventListener(
        "click",
        function () {

            loadLesson(currentLessonIndex + 1);

            window.scrollTo({
                top: 0,
                behavior: "smooth"
            });
        }
    );


    /* TABS */

    document.querySelectorAll(".tab")
        .forEach(function (tab) {

            tab.addEventListener("click", function () {

                document.querySelectorAll(".tab")
                    .forEach(function (item) {

                        item.classList.remove("active");
                    });

                document.querySelectorAll(".tab-content")
                    .forEach(function (item) {

                        item.classList.remove("active");
                    });

                tab.classList.add("active");

                const target = byId(tab.dataset.tab);

                if (target) {
                    target.classList.add("active");
                }
            });
        });


    /* NOTES AUTOSAVE */

    byId("notesInput").addEventListener(
        "input",
        function () {

            byId("notesStatus").textContent =
                "Saving...";

            clearTimeout(notesTimer);

            notesTimer = setTimeout(function () {

                saveNotes();

            }, 600);
        }
    );


    /* MANUAL NOTES SAVE */

    byId("saveNotesBtn").addEventListener(
        "click",
        function () {

            saveNotes();

            showToast(
                "Your study notes have been saved!"
            );
        }
    );


    /* EXPORT NOTES */

    byId("downloadNotesBtn").addEventListener(
        "click",
        downloadNotes
    );


    /* RESOURCE BUTTONS */

    document.querySelectorAll(".resource-action")
        .forEach(function (button) {

            button.addEventListener("click", function () {

                showResource(button.dataset.resource);

            });
        });


    /* DOWNLOAD SUMMARY */

    byId("downloadSummaryBtn").addEventListener(
        "click",
        downloadLessonSummary
    );


    /* VIDEO SOURCE */

    byId("applyVideoSource").addEventListener(
        "click",
        applyVideoSource
    );

    byId("clearVideoSource").addEventListener(
        "click",
        clearVideoSource
    );


    /* LOCAL VIDEO PREVIEW */

    byId("previewVideoFile").addEventListener(
        "change",
        function (event) {

            const file = event.target.files[0];

            previewLocalVideo(file);

        }
    );


    /* VIDEO MOMENTS */

    byId("timestampBtn").addEventListener(
        "click",
        saveVideoMoment
    );


    /* MP4 VIDEO EVENTS */

    const video = byId("lessonVideo");

    video.addEventListener(
        "loadedmetadata",
        restoreVideoPosition
    );

    video.addEventListener(
        "timeupdate",
        function () {

            if (
                activeVideoType === "mp4" &&
                Math.floor(video.currentTime) % 5 === 0
            ) {

                saveVideoPosition();
            }
        }
    );

    video.addEventListener(
        "pause",
        saveVideoPosition
    );

    video.addEventListener(
        "ended",
        function () {

            if (activeVideoType === "mp4") {

                localStorage.removeItem(
                    storageKey("learnovaVideoPosition")
                );

                byId("resumeStatus").textContent =
                    "✓ Video finished!";
            }
        }
    );

    video.addEventListener(
        "error",
        function () {

            if (activeVideoType === "mp4") {

                byId("resumeStatus").textContent =
                    "⚠ Video could not be loaded. Check the MP4 path.";

                showToast(
                    "Video not found. Check your videos folder."
                );
            }
        }
    );


    /* CLOSE ACHIEVEMENT MODAL */

    byId("closeModalBtn").addEventListener(
        "click",
        function () {

            byId("achievementModal")
                .classList.remove("show");
        }
    );

    byId("achievementModal").addEventListener(
        "click",
        function (event) {

            if (event.target === this) {

                this.classList.remove("show");
            }
        }
    );


    /* KEYBOARD ESCAPE */

    document.addEventListener(
        "keydown",
        function (event) {

            if (event.key === "Escape") {

                byId("achievementModal")
                    .classList.remove("show");
            }
        }
    );


    /* SAVE BEFORE LEAVING */

    window.addEventListener(
        "pagehide",
        function () {

            saveCurrentNotes();

            saveVideoPosition();
        }
    );
}