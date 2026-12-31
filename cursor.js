(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const colors = ["#38bdf8", "#f472b6", "#facc15", "#4ade80", "#a78bfa", "#fb923c"];
    const maxSparkles = 60;
    let activeCount = 0;
    let lastTime = 0;

    window.addEventListener("pointermove", (e) => {
        const now = performance.now();
        if (now - lastTime < 28 || activeCount >= maxSparkles) return;
        lastTime = now;

        const el = document.createElement("span");
        el.className = "sparkle";

        const size = 6 + Math.random() * 8;
        const angle = Math.random() * Math.PI * 2;
        const distance = 14 + Math.random() * 28;
        const color = colors[Math.floor(Math.random() * colors.length)];

        el.style.left = `${e.clientX}px`;
        el.style.top = `${e.clientY}px`;
        el.style.setProperty("--size", `${size.toFixed(1)}px`);
        el.style.setProperty("--color", color);
        el.style.setProperty("--dx", `${(Math.cos(angle) * distance).toFixed(1)}px`);
        el.style.setProperty("--dy", `${(Math.sin(angle) * distance + 12).toFixed(1)}px`);
        el.style.setProperty("--duration", `${(450 + Math.random() * 350).toFixed(0)}ms`);

        activeCount++;
        el.addEventListener("animationend", () => {
            el.remove();
            activeCount--;
        }, { once: true });

        document.body.appendChild(el);
    }, { passive: true });
})();