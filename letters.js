const LETTERS_CONFIG = {
    hueCircleDegrees: 360, // full hue circle in degrees
    hueJitterFactor: 0.4, // amount of hue jitter relative to palette spacing
    randomCenterOffset: 0.5, // centers the random jitter around zero
    saturationBase: 78, // base saturation percentage
    saturationRange: 18, // random saturation variation
    lightnessBase: 58, // base lightness percentage
    lightnessRange: 12, // random lightness variation
    ambientUpdateIntervalMs: 200 // ambient color refresh interval in milliseconds
};

function generateRandomPalette(count) {
    const startHue = Math.random() * LETTERS_CONFIG.hueCircleDegrees;
    const step = LETTERS_CONFIG.hueCircleDegrees / count;

    return Array.from({ length: count }, (_, i) => {
        const jitter = (Math.random() - LETTERS_CONFIG.randomCenterOffset) * (step * LETTERS_CONFIG.hueJitterFactor);
        const hue = Math.round((startHue + i * step + jitter + LETTERS_CONFIG.hueCircleDegrees) % LETTERS_CONFIG.hueCircleDegrees);
        const saturation = Math.round(LETTERS_CONFIG.saturationBase + Math.random() * LETTERS_CONFIG.saturationRange);
        const lightness = Math.round(LETTERS_CONFIG.lightnessBase + Math.random() * LETTERS_CONFIG.lightnessRange);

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
    window.setInterval(tickAmbientColors, LETTERS_CONFIG.ambientUpdateIntervalMs);
})();
