function generateRandomPalette(count) {
    const startHue = Math.random() * 360;
    const step = 360 / count;

    return Array.from({ length: count }, (_, i) => {
        const jitter = (Math.random() - 0.5) * (step * 0.4);
        const hue = Math.round((startHue + i * step + jitter + 360) % 360);
        const saturation = Math.round(78 + Math.random() * 18);
        const lightness = Math.round(58 + Math.random() * 12);

        return `hsl(${hue}, ${saturation}%, ${lightness}%)`;
    });
}

(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const host = document.getElementById("wordmark");
    if (!host) return;

    const word = host.dataset.word.trim();
    const palette = generateRandomPalette(word.length);

    const fragment = document.createDocumentFragment();
    const letterEls = [];

    [...word].forEach((char, index) => {
        const span = document.createElement("span");

        span.className = "letter";
        span.textContent = char === " " ? "\u00A0" : char;
        span.style.setProperty("--highlight", palette[index]);
        span.setAttribute("aria-hidden", "true");
        span.tabIndex = 0;

        const activate = () => span.classList.add("is-highlighted");
        const deactivate = () => span.classList.remove("is-highlighted");

        span.addEventListener("pointerenter", activate);
        span.addEventListener("pointerleave", deactivate);
        span.addEventListener("pointercancel", deactivate);
        span.addEventListener("focus", activate);
        span.addEventListener("blur", deactivate);

        fragment.appendChild(span);
        letterEls.push(span);
    });

    host.replaceChildren(fragment);

    if (reducedMotion || !letterEls.length) return;

    let stepOffset = 0;

    function tickAmbientColors() {
        const ambientPalette = generateRandomPalette(letterEls.length);
        stepOffset = (stepOffset + 1) % ambientPalette.length;

        letterEls.forEach((el, index) => {
            const isInteracting =
                el.matches(":hover") ||
                el.matches(":focus-visible") ||
                el.classList.contains("is-highlighted");

            if (isInteracting) return;

            const color = ambientPalette[(index + stepOffset) % ambientPalette.length];
            el.style.setProperty("--ambient", color);
        });
    }

    tickAmbientColors();
    window.setInterval(tickAmbientColors, 200);
})();
