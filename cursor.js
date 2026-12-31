const CURSOR_CONFIG = {
    colors: ["#38bdf8", "#f472b6", "#facc15", "#4ade80", "#a78bfa", "#fb923c"],
    maxSparkles: 100,
    throttleMs: 28,
    sizeBase: 6,
    sizeRange: 8,
    fullCircleRadians: Math.PI * 2,
    distanceBase: 14,
    distanceRange: 28,
    verticalDrift: 12,
    durationBase: 450,
    durationRange: 350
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
