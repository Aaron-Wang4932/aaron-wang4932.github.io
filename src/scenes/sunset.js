export function createSunset(canvas) {
    const c = canvas.getContext("2d");

    const W = canvas.width;
    const H = canvas.height;

    // Preserve the original framing inside a wider, continuous landscape.
    const margin = (W - 480) / 2;
    const sunX = margin + 377;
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

    const foreground = layer();
    const treeX = margin + 48;
    const foregroundColour = "#210e29";
    const groundHeights = [];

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

        for (let i = 0; i < 63 * W / 480; i++) {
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
                const d = Math.min(1, Math.abs(x - sunX) / (0.43 * 480));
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
            for (let j = 0; j < 28 * W / 480; j++) {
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

    function drawGround() {
        const random = generator(seed + 300);
        const rough = noise(26, 3, random);

        for (let x = 0; x < W; x++) {
            const hill = 40 * Math.exp(-(((x - treeX) / 96) ** 2));
            const y = Math.round(H - 15 - hill + rough(x));

            groundHeights[x] = y;

            dot(foreground, x, y, foregroundColour, 1, H - y);
        }
    }

    // Grass follows the same contour as the roots. Grow it in uneven tufts.
    function drawGrass() {
        const random = generator(seed + 301);
        for (let x = 0; x < W; x++) {
            if (random() > 0.55) continue;
            const height = 2 + random() * (4 + 2 * Math.sin(x / 11));
            for (let blade = 0; blade < 3; blade++) {
                const lean = random() * 6 - 2;
                const length = height * (0.45 + random());
                for (let i = 0; i < length; i++) {
                    dot(foreground, x + lean * (i / length) ** 2,
                        groundHeights[x] - i, foregroundColour);
                }
            }
        }
    }

    // Each point is [horizontal distance from trunk, y, thickness].
    function branch(points, colour = foregroundColour) {
        for (let i = 1; i < points.length; i++) {
            const [x, y, w] = points[i - 1];
            const [endX, endY, endW] = points[i];
            const steps = Math.max(1, Math.abs(endX - x), Math.abs(endY - y));
            for (let j = 0; j <= steps; j++) {
                const t = j / steps;
                const size = Math.round(w + (endW - w) * t);
                const offset = Math.floor(size / 2);
                dot(foreground, treeX + x + (endX - x) * t - offset,
                    y + (endY - y) * t - offset, colour, size, size);
            }
        }
    }

    const perchX = 194;
    const perchY = 93;

    // Fill each root down to the actual hill surface, even on uneven ground.
    function drawRoots() {
        for (let dx = -54; dx <= 60; dx++) {
            const x = treeX + dx;
            const reach = dx < 0 ? 54 : 60;
            const t = Math.abs(dx) / reach;
            const rise = Math.round(32 * (1 - t) ** 3 + 3 * (1 - t));
            const y = groundHeights[x];
            dot(foreground, x, y - rise, foregroundColour, 1, rise + 2);
        }
    }

    function drawTree() {
        const base = groundHeights[treeX];
        branch([[-3, base + 3, 30], [-8, base - 25, 23], [-12, 187, 19], [-8, 152, 20],
            [-14, 127, 17], [-11, 92, 14], [0, 64, 9], [25, 22, 3]]);
        drawRoots();
        branch([[-9, 167, 16], [12, 136, 13], [43, 115, 10], [83, 108, 8],
            [117, 95, 6], [145, 92, 5], [170, 96, 4], [perchX, perchY, 3],
            [206, 91, 2], [222, 83, 1]]);
        branch([[42, 115, 8], [55, 94, 6], [60, 69, 4], [86, 42, 2]]);
        branch([[60, 70, 4], [47, 53, 3], [41, 29, 1]]);
        branch([[114, 96, 5], [134, 75, 3], [142, 51, 1]]);
        branch([[133, 77, 3], [155, 67, 2], [164, 56, 1]]);
        branch([[79, 108, 4], [108, 112, 2], [126, 108, 1]]);
        branch([[-13, 130, 13], [-34, 109, 9], [-70, 92, 6], [-105, 58, 3]]);
        branch([[-12, 102, 9], [-25, 66, 6], [-50, 33, 2]]);
        // Broken lines of reflected light on the sunward side.
        branch([[2, 170, 2], [-3, 188, 1], [-1, 206, 1]], "#602044");
        branch([[4, base - 25, 2], [10, base - 14, 1], [25, groundHeights[treeX + 25] - 4, 1]], "#602044");
        branch([[65, 108, 1], [82, 105, 1], [101, 99, 1]], "#8f2e50");
    }

    // Overlap bits of leaves, leaving sky between the outer twigs.
    const crown = [
        [-122, 43, 53, 38], [-84, 23, 46, 46], [-45, 33, 48, 54], [-10, 9, 59, 45], [14, 44, 36, 28],
        [61, 13, 58, 36], [85, 40, 36, 19], [115, 12, 56, 27],
        [144, 40, 31, 18], [168, 53, 15, 10], [175, 18, 37, 15],
        [210, 28, 15, 8], [-35, 81, 20, 15], [43, 73, 15, 9]
    ];

    function drawCanopy() {
        const random = generator(seed + 302);
        for (const [dx, cy, rx, ry] of crown) {
            for (let i = 0; i < rx * ry / 3; i++) {
                const u = 2 * random() - 1;
                const v = 2 * random() - 1;
                const distance = u * u + v * v;
                if (distance > 1) continue;
                const x = treeX + dx + rx * u;
                const y = cy + ry * v;
                const lit = u + v > 0.65 && random() < 0.33;
                const colour = lit ? "#552044" : foregroundColour;
                const size = distance < 0.62 ? 5 : 2;
                dot(foreground, x, y, colour, size + 2, size);
                dot(foreground, x + 1, y - 1, colour, size, size + 2);
                if (distance > 0.78) {
                    dot(foreground, x + 7 * u, y + 7 * v,
                        lit ? "#b43d53" : foregroundColour, 2, 1);
                }
            }
        }
    }

    // A round birb
    const feathers = {
        a: "#210e29", b: "#842454", c: "#e33a60", d: "#ff802b",
        e: "#ffd353", f: "#fffaa8", g: "#fff9ee"
    };
    const bird = [
        ".......aaaaaaa.....",
        ".....aadddddddaa...",
        "....adddeeeeeedda..",
        "...acdddeeeeeeeeda.",
        "..accdddeeeefffeea.",
        "..acccddeeefffffea.",
        ".abcccccdeeffffffaa",
        ".abbccccddeeefeeeda",
        ".abbbccccddeefffea.",
        "aabbbaabccdefffffa.",
        "aabbbaaabbdefffffa.",
        ".abbbbbbbcdeffffea.",
        "..aabbbbcdeffffea..",
        "...aabccdeeeeeea...",
        ".....aabdddddaa....",
        ".......aaaaaa......"
    ];

    function drawBird(seconds) {
        const x = treeX + perchX;
        const feet = perchY - 2;
        const bob = Math.sin(seconds * 2.6) > 0.6 ? 1 : 0;
        const top = feet - bird.length - bob;
        const flick = seconds % 3.7 < 0.35 ? 2 : 0;
        for (const dx of [-2, 2]) {
            dot(c, x + dx, feet - 3, feathers.a, 1, 4);
            dot(c, x + dx, feet, feathers.e, 2);
        }
        dot(c, x - 14, top + 9 - flick, feathers.a, 7, 3);
        dot(c, x - 12, top + 10 - flick, feathers.c, 5, 1);
        dot(c, x - 11, top + 11 - flick, feathers.a, 5, 2);
        dot(c, x - 13, top + 10 - flick, feathers.b, 2);
        bird.forEach((row, y) => {
            for (let i = 0; i < row.length; i++) {
                if (row[i] !== ".") dot(c, x + i - 9, top + y, feathers[row[i]]);
            }
        });
        dot(c, x + 9, top + 6, feathers.a, 3, 2);
        dot(c, x + 9, top + 6, feathers.e, 2);
        dot(c, x + 4, top + 6, feathers.a, 3);
        if (seconds % 4.6 < 4.42) {
            dot(c, x + 4, top + 4, feathers.a, 3, 3);
            dot(c, x + 5, top + 4, feathers.g);
        }
    }

    const leaves = [];

    function makeLeaves() {
        const random = generator(seed + 303);
        for (let i = 0; i < 85; i++) {
            const [dx, cy, rx, ry] = crown[Math.floor(random() * crown.length)];
            leaves.push({
                x: treeX + dx + (random() - 0.5) * rx,
                y: cy + ry * 0.55,
                phase: random(), duration: 12 + random() * 12,
                drift: 190 + random() * 190,
                colour: ["#411437", "#862447", "#cf4053", "#ff9660"][i % 4]
            });
        }
    }

    function drawLeaves(seconds) {
        for (const leaf of leaves) {
            const t = (seconds / leaf.duration + leaf.phase) % 1;
            const angle = t * 36 + leaf.phase * 12;
            const x = leaf.x + leaf.drift * t + 9 * Math.sin(angle);
            const y = leaf.y + (H - leaf.y) * t + 3 * Math.sin(angle * 2);
            if (y >= groundHeights[Math.round(x)] - 1) continue;
            const tilt = Math.round(Math.cos(angle * 2));
            dot(c, x, y, leaf.colour, 2);
            dot(c, x + 1, y + tilt, leaf.colour, 2);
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
        drawLeaves(seconds);
        c.drawImage(foreground.canvas, 0, 0);
        drawBird(seconds);
    }

    // Generate the static layers and initialize animation data once.
    drawSky();
    makeClouds();
    drawMountains();
    drawRiver();
    drawBanks();
    drawGround();
    drawGrass();
    drawTree();
    drawCanopy();
    makeLeaves();

    // React controls when this function is called.
    return draw;
}
