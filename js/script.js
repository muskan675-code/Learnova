/* ==========================================
   LEARNOVA - LOGIN PAGE FUNCTIONALITY
========================================== */

// CURRENT LOGIN ROLE
let currentRole = "student";

// GET ELEMENTS
const studentBtn = document.getElementById("studentBtn");
const adminBtn = document.getElementById("adminBtn");

const signupSection = document.getElementById("signupSection");

const loginForm = document.getElementById("loginForm");

const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");

const togglePassword = document.getElementById("togglePassword");

const loginMessage = document.getElementById("loginMessage");

// STUDENT LOGIN TAB
studentBtn.addEventListener("click", function () {

    currentRole = "student";

    studentBtn.classList.add("active");
    adminBtn.classList.remove("active");

    signupSection.style.display = "block";

    loginMessage.textContent = "";

});

// ADMIN LOGIN TAB
adminBtn.addEventListener("click", function () {

    currentRole = "admin";

    adminBtn.classList.add("active");
    studentBtn.classList.remove("active");

    signupSection.style.display = "none";

    loginMessage.textContent = "";

});

// SHOW / HIDE PASSWORD
togglePassword.addEventListener("click", function () {

    if (passwordInput.type === "password") {

        passwordInput.type = "text";
        togglePassword.textContent = "Hide";

    } else {

        passwordInput.type = "password";
        togglePassword.textContent = "Show";

    }

});

// LOGIN FORM
loginForm.addEventListener("submit", function (event) {

    event.preventDefault();

    const email = emailInput.value.trim();
    const password = passwordInput.value;

    if (email === "" || password === "") {

        loginMessage.style.color = "#C0392B";

        loginMessage.textContent =
            "Please enter your email and password.";

        return;
    }

    loginMessage.style.color = "#57956C";

	if (currentRole === "student") {

	    window.location.href = "Student-Dashboard.html";

	} else {

	    loginMessage.textContent =
	        "Admin dashboard is not available yet.";

	}

});

// FORGOT PASSWORD
document.getElementById("forgotPassword")
    .addEventListener("click", function (event) {

        event.preventDefault();

        loginMessage.style.color = "#94721E";

        loginMessage.textContent =
            "Password recovery will be implemented with the backend.";

    });

// CREATE ACCOUNT
document.getElementById("signupLink")
    .addEventListener("click", function (event) {

        event.preventDefault();

        loginMessage.style.color = "#94721E";

        loginMessage.textContent =
            "Student registration will be added in the next phase.";

    });
	/* ==========================================
	   LEARNOVA PHOTO SLIDER
	========================================== */

	const slides = document.querySelectorAll(".slide");
	const dots = document.querySelectorAll(".dot");

	const prevSlide = document.getElementById("prevSlide");
	const nextSlide = document.getElementById("nextSlide");

	let currentSlide = 0;
	let slideInterval;

	// DISPLAY SLIDE
	function showSlide(index) {

	    currentSlide = (index + slides.length) % slides.length;

	    slides.forEach((slide, i) => {

	        slide.classList.toggle("active", i === currentSlide);

	    });

	    dots.forEach((dot, i) => {

	        dot.classList.toggle("active", i === currentSlide);

	    });

	}

	// NEXT SLIDE
	function goNext() {

	    showSlide(currentSlide + 1);

	}

	// PREVIOUS SLIDE
	function goPrevious() {

	    showSlide(currentSlide - 1);

	}

	// AUTO SLIDE
	function startAutoSlide() {

	    clearInterval(slideInterval);

	    slideInterval = setInterval(goNext, 4000);

	}

	// NEXT BUTTON
	nextSlide.addEventListener("click", function() {

	    goNext();
	    startAutoSlide();

	});

	// PREVIOUS BUTTON
	prevSlide.addEventListener("click", function() {

	    goPrevious();
	    startAutoSlide();

	});

	// DOT NAVIGATION
	dots.forEach((dot, index) => {

	    dot.addEventListener("click", function() {

	        showSlide(index);
	        startAutoSlide();

	    });

	});

	// START SLIDESHOW
	if (slides.length > 0) {

	    startAutoSlide();

	}