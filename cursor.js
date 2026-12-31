const CURSOR_CONFIG = {
    colors: ["#ff0000", "#ffa600", "#facc15", "#4ade80", "#001eff", "#590095", "#ff0095"], // sparkle color palette, just a rainbow
    maxSparkles: 60, // maximum number of active sparkles
    throttleMs: 28, // minimum time between sparkle creation in milliseconds
    sizeBase: 6, // base sparkle size in pixels
    sizeRange: 8, // random sparkle size variation in pixels
    fullCircleRadians: Math.PI * 2, // full circle in radians
    distanceBase: 14, // base travel distance in pixels
    distanceRange: 28, // random travel distance variation in pixels
    verticalDrift: 12, // extra downward movement in pixels
    durationBase: 450, // base animation duration in milliseconds
    durationRange: 350 // random animation duration variation in milliseconds
};

(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let activeCount = 0;
    let lastTime = 0;

    window.addEventListener("pointermove", (e) => {
        const now = performance.now();
        if (now - lastTime < CURSOR_CONFIG.throttleMs || activeCount >= CURSOR_CONFIG.maxSparkles) return;
        lastTime = now;

        const el = document.createElement("span");
        el.className = "sparkle";

        const angle = Math.random() * CURSOR_CONFIG.fullCircleRadians;
        const distance = CURSOR_CONFIG.distanceBase + Math.random() * CURSOR_CONFIG.distanceRange;

        el.style.left = `${e.clientX}px`;
        el.style.top = `${e.clientY}px`;
        el.style.setProperty("--size", `${(CURSOR_CONFIG.sizeBase + Math.random() * CURSOR_CONFIG.sizeRange).toFixed(1)}px`);
        el.style.setProperty("--color", CURSOR_CONFIG.colors[Math.floor(Math.random() * CURSOR_CONFIG.colors.length)]);
        el.style.setProperty("--dx", `${(Math.cos(angle) * distance).toFixed(1)}px`);
        el.style.setProperty("--dy", `${(Math.sin(angle) * distance + CURSOR_CONFIG.verticalDrift).toFixed(1)}px`);
        el.style.setProperty("--duration", `${(CURSOR_CONFIG.durationBase + Math.random() * CURSOR_CONFIG.durationRange).toFixed(0)}ms`);

        activeCount++;
        el.addEventListener("animationend", () => {
            el.remove();
            activeCount--;
        }, { once: true });

        document.body.appendChild(el);
    }, { passive: true });
})();
