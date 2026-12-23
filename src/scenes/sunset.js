export function createSunset(canvas) {
    const c = canvas.getContext("2d");

    const W = canvas.width;
    const H = canvas.height;

    const sunX = 377;
    const sunY = 171;
    const radius = 48;
    const horizon = 211;
    const seed = 4057;

    // Seeding RNG b/c JS doesn't let you
    function generator(start) {
        let state = start;
        return function random() {
            state = (1664525 * state + 1013904223) >>> 0;
            return state / 4294967296;
        };
    }

    function dot(ctx, x, y, colour, w = 1, h = 1) {
        ctx.fillStyle = colour;
        ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
    }

    function layer() {
        const sheet = document.createElement("canvas");
        sheet.width = W;
        sheet.height = H;
        return sheet.getContext("2d");
    }

    // Piecewise linear interpolation for mountains.
    function noise(span, amplitude, random) {
        const heights = Array.from(
            { length: Math.ceil(W / span) + 2 },
            () => (2 * random() - 1) * amplitude
        );
        return function (x) {
            const i = Math.floor(x / span);
            const t = x / span - i;
            return heights[i] * (1 - t) + heights[i + 1] * t;
        };
    }

    // Cache the expensive parts once
    const sky = layer();
    const valley = layer();
    const banks = layer();
    const clouds = [];
    const ripples = [];

    function drawSky() {
        const palette = [
            "#541959", "#792067", "#95236d", "#b32a70", "#ce3269",
            "#e33a60", "#ef4554", "#f95845", "#ff6b36", "#ff802b",
            "#ff9428", "#ffa933", "#ffbd41", "#ffd353", "#ffe66c", "#fff39a"
        ];
        const random = generator(seed);
        const drift = noise(95, 6, random);
        const rough = noise(12, 1.4, random);

        for (let x = 0; x < W; x++) {
            const offset = drift(x) + rough(x) + 0.055 * (x - W / 2);
            for (let y = 0; y <= horizon; y++) {
                // Quantize both the sky and the glow into the same palette.
                const distance = Math.hypot(x - sunX, y - sunY);
                const glow = Math.max(0, 1 - distance / 157) ** 2;
                const level = (y + offset) / 15 + 5 * glow + random() * 0.28;
                const index = Math.max(0, Math.min(palette.length - 1, Math.floor(level)));
                dot(sky, x, y, palette[index]);
            }
        }

        for (let dy = -radius; dy <= radius; dy++) {
            const r = Math.round(Math.sqrt(radius ** 2 - dy ** 2));
            dot(sky, sunX - r, sunY + dy, "#fffaa8", 2 * r + 1);
        }
    }

    // A cloud is a cluster of flat streaks and thin, brighter rows catch the light.
    function makeClouds() {
        const random = generator(seed + 1);
        const colours = [
            ["#722061", "#a5286c", "#de3568"],
            ["#b62b68", "#e6385d", "#ff6050"],
            ["#e73d50", "#ff6037", "#ff9634"],
            ["#fb722e", "#ff9c30", "#ffd452"],
            ["#ffb638", "#ffdb5c", "#fff198"]
        ];

        for (let i = 0; i < 63; i++) {
            const x = random() * W;
            const y = random() * 184;
            const width = 32 + random() * 122;
            const depth = 2 + random() * 9;
            const slope = (185 - y) * 0.00087;
            const palette = colours[Math.min(4, Math.floor(y / 37))];
            const strips = [];
            for (let j = 0; j < 58; j++) {
                const u = random() - 0.5;
                const dx = u * width;
                const v = random();
                const dy = (v - 0.5) * depth * (1 - 4 * u * u) - dx * slope;
                const colour = palette[v < 0.35 ? 0 : v < 0.84 ? 1 : 2];
                strips.push({ dx, dy, length: 2 + random() * width * 0.24, colour });
            }
            clouds.push({ x, y, strips, speed: 0.45 + random() * 1.1 });
        }
    }

    function drawClouds(seconds) {
        for (const cloud of clouds) {
            const x = (cloud.x + cloud.speed * seconds) % W;
            for (const s of cloud.strips) {
                const left = x + s.dx;
                dot(c, left, cloud.y + s.dy, s.colour, s.length);
                if (left < 0) dot(c, left + W, cloud.y + s.dy, s.colour, s.length);
                if (left + s.length > W) dot(c, left - W, cloud.y + s.dy, s.colour, s.length);
            }
        }
    }

    function pine(ctx, x, y, height, colour) {
        for (let i = 0; i < height; i++) {
            const r = Math.floor(i * 0.26);
            dot(ctx, x - r, y - height + i, colour, 2 * r + 1);
        }
    }

    function drawMountains() {
        // Each row holds the shadow, sunlit slope and haze colours.
        const palettes = [
            ["#f98753", "#ff9850", "#ffab5b"],
            ["#ee5d5b", "#fa7359", "#ff8765"],
            ["#d94464", "#ed5363", "#f97269"],
            ["#b43260", "#c83c64", "#e55769"],
            ["#842454", "#992954", "#bd3b61"],
            ["#541b48", "#67204f", "#8f2b58"]
        ];
        for (let k = 0; k < palettes.length; k++) {
            const random = generator(seed + 20 + k);
            const broad = noise(50, 35, random);
            const medium = noise(22, 6, random);
            const fine = noise(8, 2, random);
            const detail = noise(2, 0.85, random);
            const [shadow, light, haze] = palettes[k];
            const ridge = [];
            for (let x = 0; x < W; x++) {
                const d = Math.min(1, Math.abs(x - sunX) / (0.43 * W));
                const variation = broad(x) + medium(x) + fine(x) + detail(x);
                // Keep the middle low so the valley opens onto the water.
                ridge[x] = Math.round(184 + 10 * k - d * (34 + 6 * k)
                    + variation * (0.32 + 0.68 * d));
            }
            for (let x = 0; x < W; x++) {
                const y = ridge[x];
                dot(valley, x, y, shadow, 1, H - y);
                const towardSun = Math.sign(sunX - x);
                const slope = (ridge[x + 5 * towardSun] ?? y) - y;
                const lit = Math.max(0, Math.round(slope * 2 + random() * 2));
                if (lit) dot(valley, x, y, light, 1, lit);
                // Dither a little haze into the lower slopes.
                for (let row = y + 7; row < horizon; row++) {
                    if (random() < (row - y) * 0.005) dot(valley, x, row, haze);
                }
                if (k > 1 && random() < 0.25) {
                    pine(valley, x, y, Math.round(1 + random() * k * 1.6), shadow);
                }
            }
        }
    }

    // Draw a flat valley floor first. Water and banks share same row.
    function drawRiver() {
        const random = generator(seed + 100);
        const earth = ["#cc5066", "#b43d61", "#9b3058", "#812751", "#682049"];
        const water = ["#ffcf61", "#ffac54", "#fc8854", "#ef6860", "#da5263"];
        for (let y = horizon; y < H; y++) {
            const t = (y - horizon) / (H - horizon - 1);
            const band = Math.min(4, Math.floor(t * 5));
            const center = sunX - 68 * t + (6 + 39 * t) * Math.sin(13 * Math.sqrt(t));
            const half = 1 + 11 * t + 29 * t ** 2;
            const left = Math.round(center - half - random() * 2);
            const right = Math.round(center + half + random() * 2);
            const width = right - left + 1;

            dot(valley, 0, y, earth[band], W);
            for (let j = 0; j < 28; j++) {
                dot(valley, random() * W, y, random() < 0.5 ? "#51133b33" : "#ff96712b",
                    1 + random() * 14);
            }

            // Foothills narrow the valley near the horizon.
            const reach = Math.max(0, 1 - t * 3);
            const leftHill = Math.round(sunX - 190 + 165 * reach ** 2);
            const rightHill = Math.round(sunX + 115 - 96 * reach);
            if (reach > 0) {
                dot(valley, 0, y, "#842454", leftHill);
                dot(valley, rightHill, y, "#842454", W - rightHill);
            }

            // Broken lines of shadow and reflected light along the banks.
            dot(valley, left - 3, y, "#69204d", width + 6);
            dot(valley, left, y, water[band], width);
            for (let i = 0; i < 7; i++) {
                const length = Math.max(1, Math.floor(width * (0.04 + random() * 0.32)));
                const x = left + Math.floor(random() * (width - length + 1));
                const colour = i % 2 === 0 ? "#ffbd55" : "#ff9256";
                dot(valley, x, y, colour, length);
                ripples.push({ x, y, length, phase: random() * 2 * Math.PI });
            }
        }
    }

    // darker ridges overlap valley floor and conceal parts of the bends.
    function drawBanks() {
        const random = generator(seed + 200);
        for (let k = 0; k < 3; k++) {
            const colour = ["#922951", "#67204d", "#41173f"][k];
            const rough = noise(23, 11, random);
            const fine = noise(4, 1.6, random);
            for (let x = 0; x < W; x++) {
                // The two slopes descend towards the gap between the banks.
                const left = x < sunX - 38;
                const edge = left ? sunX - 87 - k * 21 : sunX + 10 + k * 12;
                const distance = Math.max(0, left ? edge - x : x - edge);
                const descent = 165 * Math.exp(-distance / (left ? 32 : 22));
                const y = Math.round(193 + k * 35 + descent
                    + 10 * Math.sin(x / 33 + k * 3) + rough(x) + fine(x));
                if (y >= H) continue;
                dot(banks, x, y, colour, 1, H - y);
                // Break up the dark slopes with scattered clusters of pixels.
                for (let row = y + 4; row < H; row += 2) {
                    if (random() < 0.12) {
                        dot(banks, x, row, "#ff896117", 1 + random() * 3);
                    }
                }
                if (random() < 0.32) pine(banks, x, y, Math.ceil(random() * (3 + 4 * k)), colour);
            }
        }
    }

    function shimmer(seconds) {
        for (const r of ripples) {
            if (Math.sin(2.3 * seconds + r.phase) > 0.38) {
                dot(c, r.x, r.y, "#fffca6", r.length);
            }
        }
    }

    function draw(seconds) {
        c.drawImage(sky.canvas, 0, 0);
        drawClouds(seconds);
        c.drawImage(valley.canvas, 0, 0);
        shimmer(seconds);
        c.drawImage(banks.canvas, 0, 0);
        // large tree and foreground will go here.
    }

    // Generate the static layers and initialize animation data once.
    drawSky();
    makeClouds();
    drawMountains();
    drawRiver();
    drawBanks();

    // React controls when this function is called.
    return draw;
}
