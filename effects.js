const EFFECTS_CONFIG = {
    floaterSize: {
        min: 10, // smallest floater diameter in pixels
        max: 95  // largest floater diameter in pixels
    },
    canvas: {
        fontSize: 96, // base font size used when rasterizing the word
        scaleMax: 2, // maximum device pixel ratio used for canvas sharpness
        fallbackWidthMultiplier: 3, // fallback width when text measurement is unavailable
        paddingFactor: 0.25, // padding around the rasterized word, as a fraction of font size
        heightFactor: 1.15, // canvas height multiplier relative to font size
        paddingMultiplier: 2 // converts padding into both horizontal sides and vertical padding
    },
    initialColors: {
        count: 8, // number of word images / color variants generated
        saturation: 55, // saturation percentage for generated hex colors
        lightness: 76 // lightness percentage for generated hex colors
    },
    interactivity: {
        repulseDistance: 130, // distance at which particles are pushed away from the cursor
        repulseDuration: 0.4, // how long the repulse effect lasts
        bubbleDistance: 150, // distance at which particles enter bubble mode
        bubbleDuration: 0.6, // how long the bubble effect lasts
        bubbleSizeMultiplier: 2, // multiplier applied to max floater size in bubble mode
        pushQuantity: 4 // number of particles added on click
    },
    particles: {
        count: 40, // number of particles rendered
        densityWidth: 640, // reference width used for particle density
        densityHeight: 360, // reference height used for particle density
        moveSpeed: 0.5, // base particle movement speed
        opacityMin: 0.3, // minimum particle opacity
        opacityMax: 0.8, // maximum particle opacity
        rotateMin: -180, // minimum rotation angle in degrees
        rotateMax: 180, // maximum rotation angle in degrees
        rotationSpeedMin: 1, // minimum rotation animation speed
        rotationSpeedMax: 5, // maximum rotation animation speed
        rotationDecay: 0.04 // rotation speed decay over time
    },
    fpsLimit: 120, // maximum frames per second
    color: {
        hueCircleDegrees: 360, // full hue circle in degrees
        percentDivisor: 100, // converts percentage values to the 0-1 range
        hueSectorSize: 30, // hue sector size used by HSL-to-RGB conversion
        hslModulo: 12, // number of hue sectors in the conversion formula
        rgbMultiplier: 255, // scales normalized RGB channels to 0-255
        hexRadix: 16, // base used when converting RGB channels to hex
        hexPadLength: 2, // minimum number of hex digits per color channel
        channelOffsets: [0, 8, 4] // hue offsets used to generate red, green, and blue channels
    }
};

function randomHexColor({ saturation, lightness } = {}) {
    const hue = Math.floor(Math.random() * EFFECTS_CONFIG.color.hueCircleDegrees);
    const s = saturation / EFFECTS_CONFIG.color.percentDivisor;
    const l = lightness / EFFECTS_CONFIG.color.percentDivisor;
    const a = s * Math.min(l, 1 - l);

    const f = (n) => {
        const k = (n + hue / EFFECTS_CONFIG.color.hueSectorSize) % EFFECTS_CONFIG.color.hslModulo;
        const color = l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
        return Math.round(EFFECTS_CONFIG.color.rgbMultiplier * color)
            .toString(EFFECTS_CONFIG.color.hexRadix)
            .padStart(EFFECTS_CONFIG.color.hexPadLength, "0");
    };

    return `#${EFFECTS_CONFIG.color.channelOffsets.map(f).join("")}`;
}

(async () => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const containerId = "tsparticles";

    function randomPalette(count, options) {
        return Array.from({ length: count }, () => randomHexColor(options));
    }

    function getMainFontSpec() {
        const mainEl = document.querySelector("main");
        const styles = mainEl ? getComputedStyle(mainEl) : null;

        return {
            fontFamily: styles?.fontFamily || "system-ui, sans-serif",
            fontWeight: styles?.fontWeight || "700",
            fontStyle: styles?.fontStyle || "normal",
            color: styles?.color || "#e2e8f0"
        };
    }

    function wordToCanvasImage(text, { fontFamily, fontWeight, fontStyle }, color, fontSize = EFFECTS_CONFIG.canvas.fontSize) {
        const scale = Math.min(window.devicePixelRatio || 1, EFFECTS_CONFIG.canvas.scaleMax);
        const measureCanvas = document.createElement("canvas");
        const measureCtx = measureCanvas.getContext("2d");
        const fontString = `${fontStyle} ${fontWeight} ${fontSize}px ${fontFamily}`;

        measureCtx.font = fontString;
        const metrics = measureCtx.measureText(text);
        const measuredWidth = Math.ceil(metrics.width || fontSize * EFFECTS_CONFIG.canvas.fallbackWidthMultiplier);

        const pad = Math.round(fontSize * EFFECTS_CONFIG.canvas.paddingFactor);
        const width = Math.max(fontSize, measuredWidth + pad * EFFECTS_CONFIG.canvas.paddingMultiplier);
        const height = Math.round(fontSize * EFFECTS_CONFIG.canvas.heightFactor + pad * EFFECTS_CONFIG.canvas.paddingMultiplier);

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
    const word = wordEl?.dataset.word || wordEl?.textContent?.trim() || "footwork";

    if (document.fonts?.ready) {
        await document.fonts.ready;
    }

    const fontSpec = getMainFontSpec();

    const initialColors = randomPalette(EFFECTS_CONFIG.initialColors.count, {
        saturation: EFFECTS_CONFIG.initialColors.saturation,
        lightness: EFFECTS_CONFIG.initialColors.lightness
    });

    const wordImages = initialColors.map((color) =>
        wordToCanvasImage(word, fontSpec, color)
    );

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
                distance: EFFECTS_CONFIG.interactivity.repulseDistance,
                duration: EFFECTS_CONFIG.interactivity.repulseDuration
            },
            bubble: {
                distance: EFFECTS_CONFIG.interactivity.bubbleDistance,
                duration: EFFECTS_CONFIG.interactivity.bubbleDuration,
                mix: true,
                size: EFFECTS_CONFIG.floaterSize.max * EFFECTS_CONFIG.interactivity.bubbleSizeMultiplier
            },
            push: {
                quantity: EFFECTS_CONFIG.interactivity.pushQuantity
            }
        }
    };

    const particles = {
        number: {
            value: EFFECTS_CONFIG.particles.count,
            density: {
                enable: true,
                width: EFFECTS_CONFIG.particles.densityWidth,
                height: EFFECTS_CONFIG.particles.densityHeight
            }
        },
        move: {
            enable: !reducedMotion,
            speed: EFFECTS_CONFIG.particles.moveSpeed,
            direction: "none",
            outModes: { default: "out" }
        },
        opacity: {
            value: {
                min: EFFECTS_CONFIG.particles.opacityMin,
                max: EFFECTS_CONFIG.particles.opacityMax
            }
        },
        rotate: {
            value: {
                min: EFFECTS_CONFIG.particles.rotateMin,
                max: EFFECTS_CONFIG.particles.rotateMax
            },
            direction: "random",
            animation: {
                enable: !reducedMotion,
                speed: {
                    min: EFFECTS_CONFIG.particles.rotationSpeedMin,
                    max: EFFECTS_CONFIG.particles.rotationSpeedMax
                },
                sync: false,
                decay: EFFECTS_CONFIG.particles.rotationDecay
            }
        },
        shape: {
            type: "image",
            options: {
                image: wordImages
            }
        },
        size: {
            value: {
                min: EFFECTS_CONFIG.floaterSize.min,
                max: EFFECTS_CONFIG.floaterSize.max
            }
        }
    };

    await loadFull(tsParticles);

    await tsParticles.load({
        id: containerId,
        options: {
            fpsLimit: EFFECTS_CONFIG.fpsLimit,
            background: {
                color: { value: "#7f5382" }
            },
            detectRetina: true,
            interactivity,
            particles
        }
    });
})();
