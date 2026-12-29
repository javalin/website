// Christmas theme for the landing page, modelled on LiveGuide's "Christmas Dark". Turns on the styles in
// christmas.css, puts a Santa hat on the logo, lets slowly spinning snow crystals fall through the dark sections,
// and has Santa's sleigh fly across them in place of the rockets (which christmas.css hides).
(() => {
    // Only in December (by the visitor's clock). Add ?christmas to the URL to preview it any other time.
    if (new Date().getMonth() !== 11 && !new URLSearchParams(location.search).has('christmas')) return;

    document.body.classList.add('christmas'); // right away, so the page never flashes the regular theme
    const font = document.createElement('link');
    font.rel = 'stylesheet';
    font.href = 'https://fonts.googleapis.com/css2?family=Dancing+Script:wght@700&display=swap';
    document.head.appendChild(font);

    // SVG can't use a CSS gradient for fill, so the gold that the sleigh references as
    // url(#javalin-christmas-gold) is defined once in a hidden SVG (same stops as --xmas-gold-metal)
    function addGoldGradient() {
        const holder = document.createElement('div');
        holder.innerHTML = '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>'
            + '<linearGradient id="javalin-christmas-gold" x1="0" y1="0" x2="1" y2="1">'
            + '<stop offset="0" stop-color="#fff1c8"/><stop offset="0.22" stop-color="#e3c27c"/>'
            + '<stop offset="0.48" stop-color="#ad8336"/><stop offset="0.62" stop-color="#f1d999"/>'
            + '<stop offset="0.84" stop-color="#a2772d"/><stop offset="1" stop-color="#d6b26a"/>'
            + '</linearGradient></defs></svg>';
        document.body.append(holder.firstChild);
    }

    // Drawn in the logo's own coordinates (the ball is the circle at 91,91 with radius 91), and laid over the
    // logo at the same size, so the hat stays on the ball at every logo size. The ball looks right, so the hat
    // is tipped back: the brim is lower on the left and the tip flops down behind it, to the left.
    function addLogoHat() {
        const logo = document.getElementById('logo');
        if (!logo) return;
        // Tipped well back (the brim ends up at about -41deg) and pulled down onto the ball's upper left, so the
        // brim cuts into the ball from its left side up to its top, the eye stays clear, and the pompom hangs
        // off to the left of the ball
        logo.insertAdjacentHTML('beforeend', `<svg class="xmas-logo-hat" viewBox="0 0 845 216" aria-hidden="true"><g transform="translate(-32 8) rotate(-17 125 8)">
            <path d="M112 -18 C 104 -50, 76 -72, 30 -70 C -6 -68, -34 -50, -36 -24 L -22 -22 C -20 -38, -4 -46, 12 -40 C 20 -34, 16 -6, 8 28 Z" fill="#c0392b"/>
            <path d="M12 -40 C 28 -52, 56 -48, 74 -28 C 56 -34, 34 -32, 20 -24 Z" fill="#a52c20"/>
            <rect x="-2" y="12" width="134" height="34" rx="17" fill="rgba(0, 0, 0, 0.28)" transform="rotate(-24 65 19)"/>
            <rect x="-2" y="2" width="134" height="34" rx="17" fill="#f4efe9" stroke="#a89a8c" stroke-width="6" transform="rotate(-24 65 19)"/>
            <circle cx="-30" cy="-20" r="16" fill="#f4efe9" stroke="#a89a8c" stroke-width="5"/>
        </g></svg>`);
    }

    // The reindeer gallop, posed after Muybridge's deer photographs and Google Santa Tracker's reindeer run cycle.
    // Each leg has an upper and a lower segment joined like a real deer's: the foreleg's visible "knee" is the
    // wrist and only folds backward, the hind leg's is the hock and only folds forward. One stride is a list of
    // key poses [time in the stride, upper angle, joint angle], in degrees, 0 = straight down, positive = the
    // foot swinging backward (the deer faces right). Both legs share one stride clock, following Santa Tracker's
    // nine frames: at 0 all legs are gathered under the body in the air, the hinds land (~0.12), the forelegs
    // reach and land while the hinds stretch back (0.3-0.55), the forelegs push off while the hinds fold forward
    // (0.7-0.85), and everything gathers again.
    const STRIDE_S = 0.6;
    const FORE_STRIDE = [[0, 10, 100], [0.15, -30, 40], [0.3, -40, 5], [0.45, -10, 0], [0.62, 30, 0], [0.75, 40, 45], [0.88, 20, 100]];
    const HIND_STRIDE = [[0, -10, -45], [0.12, -5, -25], [0.25, 15, -20], [0.4, 45, -10], [0.55, 60, -15], [0.7, 40, -70], [0.85, 10, -75]];

    // Where a leg is at time t (0..1, wrapping) in its stride, interpolating between key poses
    function poseAt(stride, t) {
        t = ((t % 1) + 1) % 1;
        let i = stride.length - 1;
        while (stride[i][0] > t) i--;
        const [t0, ...a] = stride[i];
        const [t1, ...b] = i + 1 < stride.length ? stride[i + 1] : [1 + stride[0][0], ...stride[0].slice(1)];
        const f = (t - t0) / (t1 - t0);
        return a.map((v, k) => v + (b[k] - v) * f);
    }

    // A two-segment leg hanging from (hipX, hipY). The lower segment sits inside the upper one's group, so it
    // rides along with the upper rotation and bends at the joint on top of it. `phase` shifts the leg within the
    // stride, which is what puts the hooves down in gallop order.
    function leg(hipX, hipY, stride, phase, color, begin) {
        const samples = 12;
        const poses = Array.from({ length: samples + 1 }, (_, k) => poseAt(stride, k / samples + phase));
        const keyTimes = poses.map((_, k) => (k / samples).toFixed(4)).join(';');
        const jointY = hipY + 6; // long, slender legs: about as long below the belly as the body is deep
        const rotate = (angles, cx, cy) => `<animateTransform attributeName="transform" type="rotate" dur="${STRIDE_S}s"
            begin="${begin}s" repeatCount="indefinite" keyTimes="${keyTimes}" values="${angles.map(a => `${a.toFixed(1)} ${cx} ${cy}`).join(';')}"/>`;
        return `<g>${rotate(poses.map(p => p[0]), hipX, hipY)}
            <path d="M${hipX} ${hipY} L${hipX} ${jointY}" stroke="${color}" stroke-width="2.4" fill="none"/>
            <g>${rotate(poses.map(p => p[1]), hipX, jointY)}
                <path d="M${hipX} ${jointY} L${hipX} ${jointY + 6} l1.3 0.2" stroke="${color}" stroke-width="1.6" fill="none"/>
            </g>
        </g>`;
    }

    // Santa's sleigh with two reindeer (the lead one is Rudolph), facing right, the way it flies.
    // Gallop footfalls: far hind, near hind (each near leg trails its far partner a little), far fore, near fore,
    // then all four legs gather under the body in the air. The body is highest while gathered, dips nose-up as
    // the hinds land and nose-down as the forelegs land.
    // `far` draws the far reindeer of a side-by-side pair: darker, and a little higher, so it reads as standing
    // just behind its partner
    function reindeer(x, rudolph, delay, far = false) {
        const fur = far ? '#8f6340' : '#b07a4f', farFur = far ? '#6f4a2e' : '#8a5c3a';
        const antler = far ? '#c9b28c' : '#e8d3b0', belly = far ? '#c2a684' : '#e3c9a6';
        const tail = far ? '#d6c8b0' : '#f3e6d0', harness = far ? '#b0924f' : '#d8b56d';
        return `<g transform="translate(${far ? '3.5 -4' : '0 0'})"><g stroke-linecap="round" stroke-linejoin="round">
            <animateTransform attributeName="transform" type="translate" dur="${STRIDE_S}s" begin="${delay}s" repeatCount="indefinite"
                keyTimes="0;0.2;0.5;0.75;0.9;1" values="0 -1.2; 0 0; 0 0.4; 0 -0.6; 0 -1.4; 0 -1.2"/>
            <animateTransform attributeName="transform" type="rotate" dur="${STRIDE_S}s" begin="${delay}s" repeatCount="indefinite" additive="sum"
                keyTimes="0;0.2;0.5;0.8;1" values="-1 ${x} 26; -2 ${x} 26; 2.5 ${x} 26; 0 ${x} 26; -1 ${x} 26"/>
            ${leg(x + 3.5, 28.5, FORE_STRIDE, 0, farFur, delay)}
            ${leg(x - 4.5, 28.5, HIND_STRIDE, 0, farFur, delay)}
            <circle cx="${x - 10.5}" cy="24.3" r="1.4" fill="${tail}"/>
            <path d="M${x - 10} 27 C${x - 11} 23, ${x - 7} 21.5, ${x - 2} 22 L${x + 6} 21.5 C${x + 9} 21.3, ${x + 11} 23, ${x + 10.5} 26.5 C${x + 10} 29.5, ${x + 7} 31, ${x + 4} 31 L${x - 6} 31 C${x - 9} 31, ${x - 10} 29.5, ${x - 10} 27 Z" fill="${fur}"/>
            <ellipse cx="${x}" cy="29.8" rx="6" ry="1.3" fill="${belly}" opacity="0.7"/>
            <path d="M${x + 5} 22.5 C${x + 7} 19, ${x + 9} 16.5, ${x + 11} 15 L${x + 13.5} 16.5 C${x + 12} 19, ${x + 11} 21.5, ${x + 10} 24 Z" fill="${fur}"/>
            <path d="M${x + 10.5} 14.5 C${x + 11.5} 12, ${x + 15} 12, ${x + 17} 13.5 L${x + 19.5} 15 C${x + 20.3} 15.6, ${x + 19.8} 16.8, ${x + 18.8} 16.8 L${x + 14} 16.6 C${x + 12} 16.5, ${x + 10.4} 16, ${x + 10.5} 14.5 Z" fill="${fur}"/>
            <path d="M${x + 12} 13 L${x + 9.8} 10.8 L${x + 13.2} 12.1 Z" fill="${farFur}"/>
            <path d="M${x + 12.5} 12.5 C${x + 12} 9, ${x + 10} 7, ${x + 8} 6.5 M${x + 11.2} 9 L${x + 9} 8.6 M${x + 10.2} 7.4 L${x + 9.6} 5.4 M${x + 13.8} 12.4 C${x + 14.5} 9, ${x + 16.5} 7.5, ${x + 18.5} 7 M${x + 15} 9.2 L${x + 16.8} 9.2 M${x + 16} 8 L${x + 16.6} 6.2" stroke="${antler}" stroke-width="1" fill="none"/>
            <circle cx="${x + 14.6}" cy="13.9" r="0.5" fill="#2b1a10"/>
            ${rudolph
                ? `<circle cx="${x + 19.7}" cy="15.6" r="2.8" fill="#ff3b30" opacity="0.3"/><circle cx="${x + 19.7}" cy="15.6" r="1.4" fill="#ff3b30"/>`
                : `<circle cx="${x + 19.7}" cy="15.7" r="0.8" fill="#3a2414"/>`}
            <path d="M${x + 4} 21.8 L${x + 4} 31 M${x + 6.5} 21 C${x + 8.5} 22, ${x + 10} 23, ${x + 10.5} 24.5" stroke="${harness}" stroke-width="1.6" fill="none"/>
            <circle cx="${x + 9}" cy="25.2" r="1.15" fill="url(#javalin-christmas-gold)" stroke="#8a6a2a" stroke-width="0.3"/>
            ${leg(x + 5, 28.5, FORE_STRIDE, -0.07, fur, delay)}
            ${leg(x - 6, 28.5, HIND_STRIDE, -0.07, fur, delay)}
        </g></g>`;
    }
    // Five reindeer, 2-2-1: a wheel pair by the sleigh, a middle pair, and Rudolph alone in front. Each pair's far
    // reindeer runs a little out of step with its partner, so the overlapping legs read as a busy team.
    const SLEIGH_SVG = `<svg width="186" height="60" viewBox="0 0 186 60" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <path fill="none" stroke="#d8b56d" stroke-width="1.3">
            <animate attributeName="d" dur="${STRIDE_S}s" repeatCount="indefinite" keyTimes="0;0.5;0.9;1"
                values="M46 27 Q66 26.4 86 25.4 Q105 25 124 25.4 Q143 25 162 25.4; M46 27 Q66 28.6 86 27 Q105 28.6 124 27 Q143 28.6 162 27; M46 27 Q66 26.4 86 25.4 Q105 25 124 25.4 Q143 25 162 25.4; M46 27 Q66 26.4 86 25.4 Q105 25 124 25.4 Q143 25 162 25.4"/>
        </path>
        <path fill="none" stroke="#e3c27c" stroke-width="0.6" opacity="0.8">
            <animate attributeName="d" dur="${STRIDE_S}s" begin="-0.18s" repeatCount="indefinite" keyTimes="0;0.5;0.9;1"
                values="M41 20.6 Q100 8.6 173 12.4; M41 20.6 Q100 6 173 14; M41 20.6 Q100 8.6 173 12.4; M41 20.6 Q100 8.6 173 12.4"/>
        </path>
        ${reindeer(82, false, -0.12, true)}${reindeer(120, false, -0.37, true)}
        ${reindeer(82, false, 0)}${reindeer(120, false, -0.25)}${reindeer(158, true, -0.18)}
        <rect x="10" y="9.5" width="5.5" height="5.5" fill="#2e7d4f"/>
        <path d="M12.75 9.5 V15 M10 12.25 H15.5" stroke="#e3c27c" stroke-width="0.8"/>
        <rect x="15" y="7.5" width="4.2" height="5.5" fill="#e3c27c"/>
        <path d="M17.1 7.5 V13" stroke="#c0392b" stroke-width="0.8"/>
        <path d="M9.5 30 C7 22, 9 13, 14.5 12.5 C19.5 12, 21 17, 20 23 C19.6 26, 19 28, 18 30 Z" fill="#7a2e2e"/>
        <path d="M12.5 13.4 Q14.5 15 16.8 13.2" stroke="#e3c27c" stroke-width="0.7" fill="none"/>
        <path d="M17 31 C17 23, 21 18.5, 26 18.5 C31 18.5, 34 23, 34 31 Z" fill="#c0392b"/>
        <path d="M26 19 V30" stroke="#ffffff" stroke-width="1.8"/>
        <rect x="17.5" y="25.5" width="16.5" height="2.4" fill="#2b1d16"/>
        <rect x="24.6" y="25.1" width="2.8" height="3.2" fill="none" stroke="#e3c27c" stroke-width="0.7"/>
        <path d="M30 22 C34.5 22, 37.5 23, 39.8 21.2" stroke="#c0392b" stroke-width="3.4" fill="none" stroke-linecap="round"/>
        <circle cx="38.6" cy="21.6" r="1.6" fill="#ffffff"/>
        <circle cx="41" cy="20.6" r="1.8" fill="#2e7d4f"/>
        <circle cx="27" cy="13.2" r="3.6" fill="#f2c9a8"/>
        <circle cx="29.1" cy="14.2" r="0.9" fill="#f08c8c" opacity="0.8"/>
        <circle cx="28.6" cy="12.2" r="0.45" fill="#333333"/>
        <path d="M23.5 13.4 C23 19, 26 21.2, 28.2 21.2 C31 21.2, 32.6 18.2, 31.8 14.4 C30 16.2, 26.2 16.6, 23.5 13.4 Z" fill="#ffffff"/>
        <path d="M23.4 10.6 L31.2 10.6 C30.5 6.5, 27 4.2, 23.5 5.2 C21.6 5.8, 20.5 7.2, 20.2 8.6 Z" fill="#c0392b"/>
        <rect x="22.8" y="9.6" width="9" height="2.2" rx="1.1" fill="#ffffff"/>
        <circle cx="20" cy="9" r="1.5" fill="#ffffff"/>
        <path d="M8 46 C4 46, 3 40, 4 34 L6 16 C6 12, 10 10, 13 12 C15 13.5, 15 17, 12 17 C11 17, 10.5 16, 11 15.2 L12 30 L38 30 C44 30, 47 26, 46 21 C45.5 18, 49 17, 50 20 C51 23, 49 26, 47 27 C46 36, 44 44, 38 46 Z" fill="#a8261d" stroke="url(#javalin-christmas-gold)" stroke-width="1.4"/>
        <path d="M7 38 C18 40, 32 40, 44 37" stroke="url(#javalin-christmas-gold)" stroke-width="1" fill="none"/>
        <path d="M22 41.5 C22 39, 26 39, 26 41.5 C26 43.5, 23.2 43.5, 23.4 41.8" stroke="url(#javalin-christmas-gold)" stroke-width="0.9" fill="none"/>
        <path d="M10 46 Q11 50 12 54 M36 46 Q36 50 35 54" stroke="url(#javalin-christmas-gold)" stroke-width="1.8" fill="none"/>
        <path d="M4 50 C1 51, 1 54, 4 54 L44 54 C54 54, 58 48, 55 43 C53 40, 49 41, 50 44" stroke="url(#javalin-christmas-gold)" stroke-width="2.2" fill="none" stroke-linecap="round"/>
    </svg>`;

    // A sleigh flies left to right across a section's stars layer with a gentle bob, leaving gold sparkle dust
    function flySleigh(layer, x, y) {
        const sleigh = document.createElement('div');
        sleigh.className = 'xmas-sleigh';
        sleigh.innerHTML = SLEIGH_SVG;
        layer.append(sleigh);
        let last = null, lastDust = 0, t = 0;
        const step = (now) => {
            const dt = last === null ? 0 : Math.min(now - last, 100) / 1000;
            last = now;
            t += dt;
            x += 110 * dt;
            const bob = Math.sin(t * 2.2) * 8;
            sleigh.style.transform = `translate(${x}px, ${y + bob}px) rotate(${Math.cos(t * 2.2) * 4}deg)`;
            if (now - lastDust > 90) {
                lastDust = now;
                addSleighDust(layer, x + 2, y + bob + 30);
            }
            if (x < layer.clientWidth + 20) requestAnimationFrame(step);
            else sleigh.remove();
        };
        requestAnimationFrame(step);
    }

    function addSleighDust(layer, x, y) {
        const dust = document.createElement('div');
        dust.className = 'xmas-sleigh-dust';
        // A star glyph is much bigger than a dot at the same font size, so the stars get a smaller size range
        const star = Math.random() < 0.25;
        dust.textContent = star ? '✦' : '·';
        const size = star ? 6 + Math.random() * 4 : 10 + Math.random() * 8;
        Object.assign(dust.style, { left: `${x}px`, top: `${y}px`, fontSize: `${size}px` });
        layer.append(dust);
        setTimeout(() => dust.remove(), 2600); // after its delayed fade-in, linger and fade-out (christmas.css)
    }

    // Like the rockets: now and then in each section on screen, and wherever you click an empty spot
    function startSleighs(layers, visible) {
        layers.forEach(layer => {
            const next = (delay) => setTimeout(() => {
                // Not in a background tab: timers keep firing there but animation frames don't, so sleighs would
                // pile up at the start and all set off together when you come back
                if (visible.has(layer) && !document.hidden) flySleigh(layer, -200, layer.clientHeight * (0.15 + Math.random() * 0.45));
                next(15000 + Math.random() * 5000);
            }, delay);
            next(3000 + Math.random() * 3000);

            layer.parentElement.addEventListener('click', (e) => {
                if (e.target.closest('a, button, .multitab-code')) return;
                const rect = layer.getBoundingClientRect();
                flySleigh(layer, e.clientX - rect.left - 93, e.clientY - rect.top - 30);
            });
        });
    }

    // One section's snow, drawn on a canvas inside the section's stars layer (made by stars-background.js)
    class Snowfall {
        constructor(layer) {
            this.layer = layer;
            this.canvas = document.createElement('canvas');
            Object.assign(this.canvas.style, { position: 'absolute', inset: '0', width: '100%', height: '100%' });
            layer.prepend(this.canvas); // first child, so the sleighs fly in front of the snow
            this.resize();
        }
        resize() {
            const dpr = window.devicePixelRatio || 1;
            this.width = this.layer.clientWidth;
            this.height = this.layer.clientHeight;
            this.canvas.width = this.width * dpr;
            this.canvas.height = this.height * dpr;
            this.ctx = this.canvas.getContext('2d');
            this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            const count = Math.round(Math.min(80, this.width * this.height / 15000));
            this.flakes = Array.from({ length: count }, () => this.newFlake(Math.random() * this.height));
        }
        newFlake(y) {
            const r = 3 + Math.random() * 5; // arm length
            return {
                x: Math.random() * this.width, y, r,
                speed: 10 + r * 5, sway: 0.4 + Math.random(), phase: Math.random() * 6.28,
                angle: Math.random() * Math.PI / 3, spin: (Math.random() - 0.5) * 0.9,
                alpha: 0.5 + Math.random() * 0.45
            };
        }
        // Six-armed crystal; arms longer than ~4.5px also get a pair of side branches
        drawCrystal(ctx, f) {
            ctx.save();
            ctx.translate(f.x, f.y);
            ctx.rotate(f.angle);
            ctx.beginPath();
            for (let k = 0; k < 6; k++) {
                ctx.rotate(Math.PI / 3);
                ctx.moveTo(0, 0);
                ctx.lineTo(0, -f.r);
                if (f.r > 4.5) {
                    const by = -f.r * 0.6, bl = f.r * 0.35;
                    ctx.moveTo(0, by);
                    ctx.lineTo(-bl * 0.8, by - bl * 0.6);
                    ctx.moveTo(0, by);
                    ctx.lineTo(bl * 0.8, by - bl * 0.6);
                }
            }
            ctx.stroke();
            ctx.restore();
        }
        draw(t, dt) {
            const { ctx } = this;
            ctx.clearRect(0, 0, this.width, this.height);
            ctx.strokeStyle = '#ffffff';
            ctx.lineCap = 'round';
            for (const f of this.flakes) {
                f.y += f.speed * dt;
                f.x += Math.sin(t * f.sway + f.phase) * 14 * dt;
                f.angle += f.spin * dt;
                if (f.y - f.r > this.height) Object.assign(f, this.newFlake(-f.r));
                ctx.globalAlpha = f.alpha;
                ctx.lineWidth = f.r > 4.5 ? 1.3 : 1;
                this.drawCrystal(ctx, f);
            }
        }
    }

    function startSnow(layers, visible) {
        const snowfalls = layers.map(layer => new Snowfall(layer));
        const resizeObserver = new ResizeObserver(entries => {
            entries.forEach(entry => snowfalls.find(s => s.layer === entry.target).resize());
        });
        snowfalls.forEach(s => resizeObserver.observe(s.layer));

        // Only sections on screen are animated, capped at ~30 fps
        let lastFrame = 0;
        const tick = (now) => {
            requestAnimationFrame(tick);
            if (now - lastFrame < 33) return;
            const dt = lastFrame ? Math.min(now - lastFrame, 100) / 1000 : 0;
            lastFrame = now;
            snowfalls.forEach(s => visible.has(s.layer) && s.draw(now / 1000, dt));
        };
        requestAnimationFrame(tick);
    }

    // The set of stars layers currently on screen, kept up to date
    function trackVisibility(layers) {
        const visible = new Set();
        const observer = new IntersectionObserver(entries => {
            entries.forEach(entry => entry.isIntersecting ? visible.add(entry.target) : visible.delete(entry.target));
        });
        layers.forEach(layer => observer.observe(layer));
        return visible;
    }

    function init() {
        addGoldGradient();
        addLogoHat();
        // stars-background.js makes the stars layers on DOMContentLoaded too; it's included first, so they exist by now
        const layers = [...document.querySelectorAll('.bluepart.blackpart .stars-container')];
        if (layers.length === 0) return;
        const visible = trackVisibility(layers);
        startSnow(layers, visible);
        startSleighs(layers, visible);
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
