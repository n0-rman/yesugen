
// Enable animation styles only when JavaScript is available.
document.documentElement.classList.add("js-enabled");

// Find all elements that should reveal when scrolled into view.
const revealElements = document.querySelectorAll(
    ".hero-text, .hero-image, .hero-bottom, " +
    ".section-heading, .project, .about, .contact"
);

revealElements.forEach(element => {
    element.classList.add("reveal");
});

// Reveal elements when they enter the viewport.
const observer = new IntersectionObserver(
    (entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add("visible");
                observer.unobserve(entry.target);
            }
        });
    },
    {
        threshold: 0.12
    }
);

revealElements.forEach(element => {
    observer.observe(element);
});

console.log("Architecture portfolio initialized.");
