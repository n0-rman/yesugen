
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
        threshold: 0.05
    }
);

revealElements.forEach(element => {
    if ("IntersectionObserver" in window) observer.observe(element);
    else element.classList.add("visible");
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

    function setZoomed(zoomed) {
        const frame = $("v-frame");
        frame.classList.toggle("zoomed", zoomed);
        if (!zoomed) {
            frame.scrollLeft = 0;
            frame.scrollTop = 0;
        }
        frame.setAttribute("aria-pressed", String(zoomed));
        frame.setAttribute("aria-label", zoomed ? "Zoom image out" : "Zoom image in");
    }

    function toggleZoom(event) {
        const zoomed = !$("v-frame").classList.contains("zoomed");
        if (zoomed) {
            const image = $("v-img");
            const bounds = image.getBoundingClientRect();
            const transform = getComputedStyle(image).transform;
            const matrix = transform === "none" ? null : new DOMMatrixReadOnly(transform);
            const scaleX = matrix ? matrix.a : 1;
            const scaleY = matrix ? matrix.d : 1;
            const x = event ? Math.max(0, Math.min(image.offsetWidth, (event.clientX - bounds.left) / scaleX)) : image.offsetWidth / 2;
            const y = event ? Math.max(0, Math.min(image.offsetHeight, (event.clientY - bounds.top) / scaleY)) : image.offsetHeight / 2;
            image.style.transformOrigin = `${x}px ${y}px`;
        }
        setZoomed(zoomed);
    }

    function show(i) {
        current = (i + posts.length) % posts.length;
        const data = posts[current].dataset;
        const img = posts[current].querySelector("img");
        $("v-img").style.transformOrigin = "center";
        setZoomed(false);
        $("v-img").src = img.getAttribute("src");
        $("v-img").alt = img.alt;
        // horizontal works get a landscape frame in the viewer
        $("v-img").parentElement.classList.toggle("landscape", posts[current].classList.contains("wide"));
        $("v-title").textContent = data.title;
        $("v-date").textContent = data.date || "";
        // description: paragraphs and links written inside the work's .desc block
        const desc = posts[current].querySelector(".desc");
        if (desc) $("v-desc").innerHTML = desc.innerHTML;
        else $("v-desc").textContent = data.desc || "";
        viewer.querySelector(".v-body").scrollTop = 0;
        $("v-meta").textContent = data.medium || "";
        $("v-count").textContent = pad(current + 1) + " / " + pad(posts.length);
        [...$("v-thumbs").children].forEach((b, n) => b.setAttribute("aria-current", n === current));
        if (viewer.open) centerThumb();
    }

    // Keep the active thumbnail in view when the strip scrolls sideways.
    function centerThumb() {
        const strip = $("v-thumbs");
        const t = strip.children[current];
        if (t) strip.scrollTo({ left: t.offsetLeft - (strip.clientWidth - t.offsetWidth) / 2, behavior: "smooth" });
    }

    posts.forEach((post, n) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "thumb";
        b.setAttribute("aria-label", "Show " + post.dataset.title);
        b.append(Object.assign(new Image(), { loading: "lazy", decoding: "async", alt: "", src: post.querySelector("img").getAttribute("src") }));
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
            centerThumb();
        });
    });

    // Swipe left or right on the picture to move between works (phones and tablets).
    let startX = 0, startY = 0;
    const stage = $("v-img").parentElement;
    stage.addEventListener("click", toggleZoom);
    stage.addEventListener("keydown", event => {
        if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            toggleZoom();
        }
    });
    stage.addEventListener("touchstart", e => {
        startX = e.changedTouches[0].clientX;
        startY = e.changedTouches[0].clientY;
    }, { passive: true });
    stage.addEventListener("touchend", e => {
        if (stage.classList.contains("zoomed")) return;
        const dx = e.changedTouches[0].clientX - startX;
        const dy = e.changedTouches[0].clientY - startY;
        if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) show(current + (dx < 0 ? 1 : -1));
    }, { passive: true });

    viewer.querySelectorAll("[data-dir]").forEach(b => b.addEventListener("click", () => show(current + Number(b.dataset.dir))));
    viewer.querySelector("[data-close]").addEventListener("click", () => viewer.close());
    viewer.addEventListener("click", e => { if (e.target === viewer) viewer.close(); });
    viewer.addEventListener("keydown", e => {
        if (e.key === "ArrowLeft") show(current - 1);
        if (e.key === "ArrowRight") show(current + 1);
    });
}

// Custom cursor ink: a pen that leaks a little ink while it rests on anything clickable.
// (The pen and monocle cursors themselves are pure CSS; this only adds the falling drops.)
(() => {
    const clickable = "a[href], button, .thumb, summary, .v-img";
    const noInk = ".v-img"; // the zoomable viewer picture gets the monocle instead of the leaking pen
    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    let x = 0, y = 0, timer = 0;

    // Ink is black on light backgrounds and white on dark ones: look at the first solid background under the pen.
    function inkColor(px, py) {
        const lin = c => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
        for (let el = document.elementFromPoint(px, py); el; el = el.parentElement) {
            const m = getComputedStyle(el).backgroundColor.match(/[\d.]+/g);
            if (!m || m.length < 3 || (m.length > 3 && Number(m[3]) < 0.5)) continue;
            const [r, g, b] = m.map(Number);
            return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b) < 0.179 ? "#fff" : "#111";
        }
        return "#111";
    }

    function drop() {
        const host = viewer && viewer.open ? viewer : document.body; // the open window sits above the page
        if (host.querySelectorAll(".ink-drip").length > 5) return;
        const fall = 22 + Math.random() * 22;
        const color = inkColor(x, y + 4 + fall / 2);
        const drip = document.createElement("i");
        drip.className = "ink-drip";
        drip.style.cssText = `left:${x - 1}px;top:${y + 4}px;--fall:${fall}px;--drip:${color}`;
        const blot = document.createElement("i");
        blot.className = "ink-blot";
        blot.style.cssText = `left:${x - 1}px;top:${y + 4 + fall + 3}px;--s:${6 + Math.random() * 5}px;--drip:${color}`;
        host.append(drip, blot);
        setTimeout(() => { drip.remove(); blot.remove(); }, 2400);
    }

    function leak() {
        // keep leaking only while the pen is still resting on something clickable
        const el = document.elementFromPoint(x, y);
        const hit = el && el.closest(clickable);
        if (calm.matches || !hit || hit.matches(noInk)) { timer = 0; return; }
        drop();
        timer = setTimeout(leak, 650 + Math.random() * 750);
    }

    document.addEventListener("pointermove", e => {
        if (e.pointerType === "mouse") { x = e.clientX; y = e.clientY; }
    }, { passive: true });

    document.addEventListener("pointerover", e => {
        if (e.pointerType !== "mouse" || timer) return;
        x = e.clientX; y = e.clientY;
        const hit = e.target.closest && e.target.closest(clickable);
        if (hit && !hit.matches(noInk)) timer = setTimeout(leak, 160);
    });

    document.documentElement.addEventListener("pointerleave", () => { clearTimeout(timer); timer = 0; });
})();
