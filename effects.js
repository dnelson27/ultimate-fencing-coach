function randomHexColor({ saturation, lightness } = {}) {
    const hue = Math.floor(Math.random() * 360);
    const s = saturation / 100;
    const l = lightness / 100;
    const a = s * Math.min(l, 1 - l);

    const f = (n) => {
        const k = (n + hue / 30) % 12;
        const color = l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
        return Math.round(255 * color)
            .toString(16)
            .padStart(2, "0");
    };

    return `#${f(0)}${f(8)}${f(4)}`;
}

(async () => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const containerId = "tsparticles";
    const fallbackFontClass = "font-display";

    function randomPalette(count, options) {
        return Array.from({ length: count }, () => randomHexColor(options));
    }

    function getMainFontSpec() {
        const mainEl = document.querySelector("main");
        let target = mainEl;
        let styles = target ? getComputedStyle(target) : null;

        if (!styles?.fontFamily) {
            const probe = document.createElement("span");
            probe.className = fallbackFontClass;
            probe.textContent = "A";
            probe.style.position = "fixed";
            probe.style.visibility = "hidden";
            probe.style.pointerEvents = "none";
            (mainEl || document.body).appendChild(probe);

            styles = getComputedStyle(probe);
            probe.remove();
        }

        return {
            fontFamily: styles.fontFamily || "system-ui, sans-serif",
            fontWeight: styles.fontWeight || "700",
            fontStyle: styles.fontStyle === "normal" ? "normal" : styles.fontStyle,
            color: styles.color || "#e2e8f0"
        };
    }

    function wordToCanvasImage(text, { fontFamily, fontWeight, fontStyle }, color, fontSize = 96) {
        const scale = Math.min(window.devicePixelRatio || 1, 2);
        const measureCanvas = document.createElement("canvas");
        const measureCtx = measureCanvas.getContext("2d");
        const fontString = `${fontStyle} ${fontWeight} ${fontSize}px ${fontFamily}`;

        measureCtx.font = fontString;
        const metrics = measureCtx.measureText(text);
        const measuredWidth = Math.ceil(
            metrics.width || (metrics.actualBoundingBoxLeft + metrics.actualBoundingBoxRight) || fontSize * 3
        );

        const padX = Math.round(fontSize * 0.25);
        const padY = Math.round(fontSize * 0.25);
        const width = Math.max(fontSize, measuredWidth + padX * 2);
        const height = Math.round(fontSize * 1.15 + padY * 2);

        const canvas = document.createElement("canvas");
        canvas.width = Math.round(width * scale);
        canvas.height = Math.round(height * scale);

        const ctx = canvas.getContext("2d");
        ctx.scale(scale, scale);
        ctx.font = fontString;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillStyle = color;
        ctx.fillText(text, width / 2, height / 2);

        return {
            src: canvas.toDataURL("image/png"),
            width,
            height,
            replaceColor: false
        };
    }

    const wordEl = document.getElementById("wordmark");
    const word = (wordEl?.dataset.word || wordEl?.textContent.trim()) || "footwork";

    if ("fonts" in document && document.fonts?.ready) {
        await document.fonts.ready;
    }

    const fontSpec = getMainFontSpec();

    const initialColors = randomPalette(8, { saturation: 55, lightness: 76 });
    const interactionColors = randomPalette(6, { saturation: 92, lightness: 64 });

    const wordImages = initialColors.map((color) => wordToCanvasImage(word, fontSpec, color, 96));

    const interactivity = {
        detectsOn: "window",
        events: {
            onHover: {
                enable: !reducedMotion,
                mode: ["repulse", "bubble"]
            },
            onClick: {
                enable: !reducedMotion,
                mode: "push"
            },
            resize: { enable: true }
        },
        modes: {
            repulse: {
                distance: 130,
                duration: 0.4
            },
            bubble: {
                distance: 150,
                duration: 0.6,
                mix: true,
                color: interactionColors
            },
            push: {
                quantity: 4
            }
        }
    };

    const particles = {
        number: {
            value: 40,
            density: {
                enable: true,
                width: 1280 / 2,
                height: 720 / 2
            }
        },
        move: {
            enable: !reducedMotion,
            speed: 0.5,
            direction: "none",
            outModes: { default: "out" }
        },
        opacity: {
            value: { min: 0.3, max: 0.8 }
        },
        rotate: {
            value: { min: -180, max: 180 },
            direction: "random",
            animation: {
                enable: !reducedMotion,
                speed: { min: 1, max: 5 },
                sync: false,
                decay: 0.04 // damps angular speed over time if supported in your v4 build
            }
        },
        shape: {
            type: "image",
            options: {
                image: wordImages
            }
        },
        size: {
            value: { min: 10, max: 100 }
        }
    };

    await loadFull(tsParticles);

    await tsParticles.load({
        id: containerId,
        options: {
            fpsLimit: 120,
            background: {
                color: { value: "#7f5382" }
            },
            detectRetina: true,
            interactivity,
            particles
        }
    });
})();