
let images = [
    "images/slider1.png",
    "images/slider2.png",
    "images/slider3.png"
];

let i = 0;

function changeImage() {

    let slide = document.getElementById("slideImage");

    // Stop if the image slider doesn't exist on this page
    if (!slide) {
        return;
    }

    i++;

    if (i >= images.length) {
        i = 0;
    }

    slide.style.opacity = 0;

    setTimeout(function () {
        slide.src = images[i];
        slide.style.opacity = 1;
    }, 500);
}

// Run slider only if homepage image exists
if (document.getElementById("slideImage")) {
    setInterval(changeImage, 3000);
}



let originalTexts = new Map();
let marathiTranslator = null;


function getTextNodes() {

    let walker = document.createTreeWalker(
        document.body,
        NodeFilter.SHOW_TEXT
    );

    let nodes = [];

    while (walker.nextNode()) {

        let node = walker.currentNode;

        if (
            node.textContent.trim() !== "" &&
            !node.parentElement.closest(
                "script, style, noscript, textarea, input, select, option, svg, [data-no-translate]"
            )
        ) {
            nodes.push(node);
        }
    }

    return nodes;
}


async function translateToMarathi() {

    let status = document.getElementById("translationStatus");

    try {

        if (!("Translator" in self)) {
            status.innerText =
                "Your Chrome browser does not support AI translation.";
            return;
        }

        status.innerText = "Checking translation support...";

        let availability = await Translator.availability({
            sourceLanguage: "en",
            targetLanguage: "mr"
        });

        if (availability === "unavailable") {
            status.innerText =
                "Marathi translation is unavailable on this device.";
            return;
        }

        status.innerText = "Preparing Marathi translation...";

        if (!marathiTranslator) {

            marathiTranslator = await Translator.create({
                sourceLanguage: "en",
                targetLanguage: "mr",

                monitor(monitor) {
                    monitor.addEventListener(
                        "downloadprogress",
                        (event) => {
                            let percent = Math.round(event.loaded * 100);

                            status.innerText =
                                "Downloading language model: " +
                                percent + "%";
                        }
                    );
                }
            });
        }

        let nodes = getTextNodes();

        nodes.forEach(node => {
            if (!originalTexts.has(node)) {
                originalTexts.set(node, node.textContent);
            }
        });

        status.innerText = "Translating into Marathi...";

        for (let node of nodes) {

            let original = originalTexts.get(node);

            if (!original || !original.trim()) {
                continue;
            }

            let translated =
                await marathiTranslator.translate(original);

            node.textContent = translated;
        }

        document.documentElement.lang = "mr";

        status.innerText = "मराठी भाषा निवडली आहे.";

        document.getElementById("englishBtn")
            .classList.remove("active");

        document.getElementById("marathiBtn")
            .classList.add("active");

    } catch (error) {

        console.error("Translation error:", error);

       
        restoreEnglish();

        status.innerText =
            "Translation failed. Please try again.";
    }
}


function restoreEnglish() {

    originalTexts.forEach((original, node) => {
        if (node.isConnected) {
            node.textContent = original;
        }
    });

    document.documentElement.lang = "en";

    document.getElementById("englishBtn")
        .classList.add("active");

    document.getElementById("marathiBtn")
        .classList.remove("active");

    document.getElementById("translationStatus")
        .innerText = "English selected.";
}


document.getElementById("marathiBtn")
    .addEventListener("click", translateToMarathi);

document.getElementById("englishBtn")
    .addEventListener("click", restoreEnglish);


 
const chatbotToggle = document.getElementById("chatbotToggle");
const chatbotPopup = document.getElementById("chatbotPopup");
const closeChat = document.getElementById("closeChat");

if (chatbotToggle && chatbotPopup) {
    chatbotToggle.addEventListener("click", function () {
        chatbotPopup.classList.toggle("active");
    });
}

if (closeChat && chatbotPopup) {
    closeChat.addEventListener("click", function () {
        chatbotPopup.classList.remove("active");
    });
}



//SERVICES

const servicesContainer = document.querySelector(".services-container");
const serviceCards = document.querySelectorAll(".service-card");
const serviceDots = document.querySelectorAll(".service-dot");

const totalCards = serviceCards.length;
const visibleDots = 5;

serviceDots.forEach((dot, index) => {
    dot.addEventListener("click", function () {

        const targetLeft =
            serviceCards[index].getBoundingClientRect().left -
            servicesContainer.getBoundingClientRect().left +
            servicesContainer.scrollLeft;

        servicesContainer.scrollTo({
            left: targetLeft,
            behavior: "smooth"
        });
    });
});


function updateDots() {

    let activeIndex = 0;
    let minDistance = Infinity;

    serviceCards.forEach((card, index) => {

        const distance = Math.abs(
            card.getBoundingClientRect().left -
            servicesContainer.getBoundingClientRect().left
        );

        if (distance < minDistance) {
            minDistance = distance;
            activeIndex = index;
        }
    });

   
    let start = Math.max(
        0,
        Math.min(activeIndex - 2, totalCards - visibleDots)
    );

    serviceDots.forEach((dot, index) => {

        if (index >= start && index < start + visibleDots) {
            dot.style.display = "block";
        } else {
            dot.style.display = "none";
        }

        dot.classList.toggle("active", index === activeIndex);
    });
}



if (servicesContainer) {
    servicesContainer.addEventListener("scroll", updateDots);
    window.addEventListener("resize", updateDots);
    updateDots();
}




// CONTACT PAGE BOOKING FORM LOGIC 

// LANGUAGE SWITCHING ON ALL PAGES

document.addEventListener("DOMContentLoaded", function () {

    const marathiBtn = document.getElementById("marathiBtn");
    const englishBtn = document.getElementById("englishBtn");

    if (marathiBtn) {
        marathiBtn.addEventListener("click", translateToMarathi);
    }

    if (englishBtn) {
        englishBtn.addEventListener("click", restoreEnglish);
    }

});



const appointmentDate = document.getElementById("appointmentDate");

if (appointmentDate) {
    const today = new Date();

    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    const currentDate = `${year}-${month}-${day}`;

    appointmentDate.setAttribute("min", currentDate);
}

// APPOINTMENT BOOKING FORM

const bookingForm = document.getElementById("bookingForm");

if (bookingForm) {

    const dateInput = document.getElementById("appointmentDate");

    function getTodayDate() {
        const today = new Date();

        const year = today.getFullYear();
        const month = String(today.getMonth() + 1).padStart(2, "0");
        const day = String(today.getDate()).padStart(2, "0");

        return `${year}-${month}-${day}`;
    }

    dateInput.min = getTodayDate();

    bookingForm.addEventListener("submit", function(event) {

        event.preventDefault();

        if (dateInput.value < getTodayDate()) {
            alert("Please select today or a future date!");
            return;
        }

        alert("Your appointment request has been submitted successfully!");

        bookingForm.reset();

        dateInput.min = getTodayDate();

    });
}


// AUTOMATIC HOMEPAGE BOOKING POPUP

const bookingPopup = document.getElementById("bookingPopup");
const closeBookingPopup = document.getElementById("closeBookingPopup");
const popupBookingForm = document.getElementById("popupBookingForm");
const popupAppointmentDate = document.getElementById("popupAppointmentDate");

if (bookingPopup) {

    // Open popup when homepage button is clicked
const homeBookingBtn = document.getElementById("homeBookingBtn");

if (homeBookingBtn) {
    homeBookingBtn.addEventListener("click", function () {
        bookingPopup.classList.add("active");
    });
}

   // Show popup 5 seconds after homepage loads
window.addEventListener("load", function () {
    setTimeout(function () {
        bookingPopup.classList.add("active");
    }, 5000);
});

    // Close popup
    closeBookingPopup.addEventListener("click", function () {
        bookingPopup.classList.remove("active");
    });

    // Close when clicking outside
    bookingPopup.addEventListener("click", function (event) {
        if (event.target === bookingPopup) {
            bookingPopup.classList.remove("active");
        }
    });

    // Prevent past dates
    if (popupAppointmentDate) {
        const today = new Date();
        const year = today.getFullYear();
        const month = String(today.getMonth() + 1).padStart(2, "0");
        const day = String(today.getDate()).padStart(2, "0");

        popupAppointmentDate.min = `${year}-${month}-${day}`;
    }

    // Form submission
    popupBookingForm.addEventListener("submit", function (event) {
        event.preventDefault();

        alert("Your appointment request has been submitted successfully!");

        popupBookingForm.reset();
        bookingPopup.classList.remove("active");
    });
}



/* ============================= */
/* PREGNANCY CALCULATOR */
/* ============================= */

const pregnancyForm = document.getElementById("pregnancyForm");

if (pregnancyForm) {

    const lastPeriod = document.getElementById("lastPeriod");

    const pregnancyResult = document.getElementById("pregnancyResult");

    const dueDateOutput = document.getElementById("dueDate");

    const weeksOutput = document.getElementById("pregnancyWeeks");

    const trimesterOutput = document.getElementById("pregnancyTrimester");


    // Get today's date without time
    function getToday() {
        const today = new Date();

        today.setHours(0, 0, 0, 0);

        return today;
    }

    lastPeriod.max = getToday().toISOString().split("T")[0];


    pregnancyForm.addEventListener("submit", function (event) {

        event.preventDefault();

        const lmp = new Date(lastPeriod.value + "T00:00:00");

        const today = getToday();

        if (isNaN(lmp.getTime()) || lmp > today) {
            alert("Please enter a valid last menstrual period date.");
            return;
        }

        const difference = today - lmp;

        const totalDays = Math.floor(difference / (1000 * 60 * 60 * 24));

        const weeks = Math.floor(totalDays / 7);

        const days = totalDays % 7;


        // Calculate estimated due date (LMP + 280 days)
        const dueDate = new Date(lmp);

        dueDate.setDate(dueDate.getDate() + 280);

        const formattedDueDate = dueDate.toLocaleDateString(
            "en-IN",
            {
                day: "numeric",
                month: "long",
                year: "numeric"
            }
        );


        // Calculate trimester
        let trimester;

        if (totalDays < 98) {
            trimester = "First Trimester";
        }
        else if (totalDays < 196) {
            trimester = "Second Trimester";
        }
        else {
            trimester = "Third Trimester";
        }


        // Display results
        dueDateOutput.textContent = formattedDueDate;

        weeksOutput.textContent = weeks + " weeks, " + days + " days";

        trimesterOutput.textContent = trimester;

        pregnancyResult.style.display = "block";

    });

}

// Infinite Testimonials Slider

const testimonialsTrack = document.getElementById("testimonialsTrack");

if (testimonialsTrack) {

    const originalCards = Array.from(testimonialsTrack.children);
    const totalCards = originalCards.length;

    // Duplicate cards for continuous looping
    originalCards.forEach(card => {
        testimonialsTrack.appendChild(card.cloneNode(true));
    });

    let currentIndex = 0;
    let sliderTimer;

    function moveTestimonials() {

        const card = originalCards[0];
        const gap = parseFloat(
            getComputedStyle(testimonialsTrack).columnGap
        ) || 0;

        const cardWidth = card.getBoundingClientRect().width;

        currentIndex++;

        testimonialsTrack.style.transform =
            `translateX(-${currentIndex * (cardWidth + gap)}px)`;

        if (currentIndex === totalCards) {
            testimonialsTrack.addEventListener("transitionend", resetSlider, {
                once: true
            });
        }
    }

    function resetSlider() {

        testimonialsTrack.style.transition = "none";
        currentIndex = 0;

        testimonialsTrack.style.transform = "translateX(0)";

        // Restore animation
        testimonialsTrack.offsetHeight;

        testimonialsTrack.style.transition =
            "transform 0.7s ease-in-out";
    }

    function startSlider() {
        clearInterval(sliderTimer);
        sliderTimer = setInterval(moveTestimonials, 3000);
    }

    function stopSlider() {
        clearInterval(sliderTimer);
    }

    testimonialsTrack.addEventListener("mouseenter", stopSlider);
    testimonialsTrack.addEventListener("mouseleave", startSlider);

    startSlider();

}

// ANC Enrolment Popup

const ancPopup = document.getElementById("ancPopup");
const openAncForm = document.getElementById("openAncForm");
const closeAncForm = document.getElementById("closeAncForm");
const ancEnrollmentForm = document.getElementById("ancEnrollmentForm");

if (ancPopup && openAncForm && closeAncForm) {

    // Open popup
    openAncForm.addEventListener("click", function () {
        ancPopup.classList.add("active");
    });

    // Close popup
    closeAncForm.addEventListener("click", function () {
        ancPopup.classList.remove("active");
    });

    // Close when clicking outside
    ancPopup.addEventListener("click", function (event) {
        if (event.target === ancPopup) {
            ancPopup.classList.remove("active");
        }
    });

    // Submit form
    if (ancEnrollmentForm) {
        ancEnrollmentForm.addEventListener("submit", function (event) {
            event.preventDefault();

            alert("Thank you for your interest! Our team will contact you soon.");

            ancEnrollmentForm.reset();
            ancPopup.classList.remove("active");
        });
    }
}


// FAQ Accordion

const faqItems = document.querySelectorAll(".faq-item");

faqItems.forEach((item) => {

    const question = item.querySelector(".faq-question");

    if (question) {
        question.addEventListener("click", () => {

            // Close other FAQ items
            faqItems.forEach((otherItem) => {
                if (otherItem !== item) {
                    otherItem.classList.remove("active");
                }
            });

            // Toggle selected FAQ
            item.classList.toggle("active");

        });
    }

});



/* Common FAQ Accordion */

document.querySelectorAll(".service-faq-list").forEach((faqList) => {

    const faqItems = faqList.querySelectorAll(".service-faq-item");

    faqItems.forEach((item) => {

        item.addEventListener("toggle", () => {

            if (item.open) {

                faqItems.forEach((otherItem) => {

                    if (otherItem !== item) {
                        otherItem.open = false;
                    }

                });

            }

        });

    });

});
