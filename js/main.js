
// Enable animation styles only when JavaScript is available.
document.documentElement.classList.add("js-enabled");

// Find all elements that should reveal when scrolled into view.
const revealElements = document.querySelectorAll(
    ".hero-text, .hero-image, .hero-bottom, " +
    ".section-heading, .project, .cv, .contact"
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

// Side spine: fills as you scroll and marks the current section.
const spine = document.querySelector(".spine");
const stops = [...spine.querySelectorAll("a")];
const marks = stops.map(a => document.querySelector(a.getAttribute("href")));

function updateSpine() {
    const max = document.documentElement.scrollHeight - innerHeight;
    spine.style.setProperty("--p", max > 0 ? scrollY / max : 0);
    let on = 0;
    marks.forEach((m, i) => { if (m.getBoundingClientRect().top <= innerHeight * 0.4) on = i; });
    if (max - scrollY < 8) on = marks.length - 1;
    stops.forEach((a, i) => a.setAttribute("aria-current", i === on));
}
addEventListener("scroll", updateSpine, { passive: true });
addEventListener("resize", updateSpine);
updateSpine();

// Project viewer: a post-style window with date, description and prev/next.
const viewer = document.getElementById("viewer");
const posts = [...document.querySelectorAll(".project[data-title]")];

if (viewer && viewer.showModal && posts.length) {
    const $ = id => document.getElementById(id);
    const pad = n => String(n).padStart(2, "0");
    let current = 0;

    function show(i) {
        current = (i + posts.length) % posts.length;
        const data = posts[current].dataset;
        const img = posts[current].querySelector("img");
        $("v-img").src = img.getAttribute("src");
        $("v-img").alt = img.alt;
        $("v-title").textContent = data.title;
        $("v-date").textContent = data.date || "";
        $("v-desc").textContent = data.desc || "";
        $("v-meta").textContent = data.medium || "";
        $("v-count").textContent = pad(current + 1) + " / " + pad(posts.length);
        [...$("v-thumbs").children].forEach((b, n) => b.setAttribute("aria-current", n === current));
    }

    posts.forEach((post, n) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "thumb";
        b.setAttribute("aria-label", "Show " + post.dataset.title);
        b.append(Object.assign(new Image(), { src: post.querySelector("img").getAttribute("src"), alt: "" }));
        b.addEventListener("click", () => show(n));
        $("v-thumbs").append(b);
    });

    // Clicking any picture that belongs to a project opens the viewer on it.
    document.querySelectorAll("a.frame[href]").forEach(link => {
        link.addEventListener("click", event => {
            const i = posts.findIndex(p => p.querySelector("img").getAttribute("src") === link.getAttribute("href"));
            if (i < 0) return;
            event.preventDefault();
            show(i);
            viewer.showModal();
        });
    });

    viewer.querySelectorAll("[data-dir]").forEach(b => b.addEventListener("click", () => show(current + Number(b.dataset.dir))));
    viewer.querySelector("[data-close]").addEventListener("click", () => viewer.close());
    viewer.addEventListener("click", e => { if (e.target === viewer) viewer.close(); });
    viewer.addEventListener("keydown", e => {
        if (e.key === "ArrowLeft") show(current - 1);
        if (e.key === "ArrowRight") show(current + 1);
    });
}
