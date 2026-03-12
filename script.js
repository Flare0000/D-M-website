document.addEventListener('DOMContentLoaded', () => {
    
    // Initial reveals
    setTimeout(() => {
        const navbar = document.querySelector('.navbar');
        if (navbar) {
            navbar.style.opacity = '1';
        }
    }, 100);

    // ── Mobile Menu Toggle ───────────────────────────────────────────────────
    const menuToggle  = document.getElementById('menu-toggle');
    const mobileMenu  = document.getElementById('mobile-menu');
    const mobileLinks = document.querySelectorAll('.mobile-link, .mobile-cta');

    function openMenu() {
        menuToggle.classList.add('open');
        mobileMenu.classList.add('open');
        mobileMenu.setAttribute('aria-hidden', 'false');
        menuToggle.setAttribute('aria-expanded', 'true');
        document.body.classList.add('menu-open');
    }

    function closeMenu() {
        menuToggle.classList.remove('open');
        mobileMenu.classList.remove('open');
        mobileMenu.setAttribute('aria-hidden', 'true');
        menuToggle.setAttribute('aria-expanded', 'false');
        document.body.classList.remove('menu-open');
    }

    if (menuToggle) {
        menuToggle.addEventListener('click', () => {
            mobileMenu.classList.contains('open') ? closeMenu() : openMenu();
        });
    }

    // Close when a link is clicked
    mobileLinks.forEach(link => link.addEventListener('click', closeMenu));

    // Close on Escape key
    document.addEventListener('keydown', e => {
        if (e.key === 'Escape' && mobileMenu.classList.contains('open')) closeMenu();
    });

    // Navbar Scroll Effect
    const navbar = document.querySelector('.navbar');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });

    // Theme Toggle Logic
    const themeToggle = document.getElementById('theme-toggle');
    const sunIcon = document.querySelector('.sun-icon');
    const moonIcon = document.querySelector('.moon-icon');
    
    if (themeToggle) {
        // Check for saved theme
        const savedTheme = localStorage.getItem('theme');
        if (savedTheme === 'dark' || (!savedTheme && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
            document.documentElement.setAttribute('data-theme', 'dark');
            sunIcon.style.display = 'block';
            moonIcon.style.display = 'none';
        } else {
            document.documentElement.setAttribute('data-theme', 'light');
            sunIcon.style.display = 'none';
            moonIcon.style.display = 'block';
        }

        themeToggle.addEventListener('click', () => {
            const currentTheme = document.documentElement.getAttribute('data-theme');
            if (currentTheme === 'dark') {
                document.documentElement.setAttribute('data-theme', 'light');
                localStorage.setItem('theme', 'light');
                sunIcon.style.display = 'none';
                moonIcon.style.display = 'block';
            } else {
                document.documentElement.setAttribute('data-theme', 'dark');
                localStorage.setItem('theme', 'dark');
                sunIcon.style.display = 'block';
                moonIcon.style.display = 'none';
            }
        });
    }

    // Intersection Observer for scroll animations
    const observerOptions = {
        root: null,
        rootMargin: '0px',
        threshold: 0.15
    };

    const observer = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
            }
        });
    }, observerOptions);

    // Target elements to observe
    const animatedElements = document.querySelectorAll('.fade-up');
    animatedElements.forEach(el => observer.observe(el));

    // ─── DEEP-OPTIMIZED 3D AI NODE ANIMATION ────────────────────────────────────
    const canvas = document.getElementById('hero-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: false }); // opaque canvas = faster compositing

    const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) || window.innerWidth < 768;
    // Cap DPR: mobile at 1, desktop at 1.5 — huge memory & fill-rate win
    const DPR = isMobile ? 1 : Math.min(window.devicePixelRatio || 1, 1.5);

    // Tuned counts: fewer nodes = fewer O(n²) edge pairs
    const N          = isMobile ? 12 : 24;
    const EDGE_DIST  = isMobile ? 160 : 210;
    const EDGE_DIST2 = EDGE_DIST * EDGE_DIST; // compare squared, skip sqrt
    const FOCAL      = 550;
    const RADIUS     = isMobile ? 170 : 290;
    const ROT_SPD    = 0.00013;
    const DRIFT_SPD  = isMobile ? 0.18 : 0.22; // units/frame at 60fps

    // Dark charcoal on white
    const AR = 26, AG = 26, AB = 36;
    const EDGE_COLOR = `rgb(${AR},${AG},${AB})`;
    const NODE_COLOR = `rgb(${AR},${AG},${AB})`;

    // ── Flat typed array layout per node (13 floats) ──────────────────────────
    // [0] x  [1] y  [2] z
    // [3] vx [4] vy [5] vz
    // [6] phase  [7] pulseSpd  [8] baseSize
    // [9] sx [10] sy [11] sc (projected scale)  [12] depth
    const F = 13;
    const nd = new Float32Array(N * F);

    function initNode(i) {
        const b = i * F;
        let x, y, z;
        do {
            x = (Math.random() - 0.5) * 2 * RADIUS;
            y = (Math.random() - 0.5) * 2 * RADIUS;
            z = (Math.random() - 0.5) * 2 * RADIUS;
        } while (x * x + y * y + z * z > RADIUS * RADIUS);
        nd[b]   = x; nd[b+1] = y; nd[b+2] = z;
        nd[b+3] = (Math.random() - 0.5) * DRIFT_SPD;
        nd[b+4] = (Math.random() - 0.5) * DRIFT_SPD;
        nd[b+5] = (Math.random() - 0.5) * DRIFT_SPD;
        nd[b+6] = Math.random() * Math.PI * 2;          // phase
        nd[b+7] = 0.012 + Math.random() * 0.016;        // pulseSpd
        nd[b+8] = 1.4 + Math.random() * 1.8;            // baseSize
    }
    for (let i = 0; i < N; i++) initNode(i);

    // ── Canvas sizing ────────────────────────────────────────────────────────
    let CW = 0, CH = 0;
    function resize() {
        CW = canvas.clientWidth;
        CH = canvas.clientHeight;
        canvas.width  = Math.round(CW * DPR);
        canvas.height = Math.round(CH * DPR);
        ctx.setTransform(DPR, 0, 0, DPR, 0, 0); // apply DPR once via transform
    }
    resize();
    window.addEventListener('resize', resize, { passive: true });

    // ── Mouse parallax (passive, cheap lerp) ─────────────────────────────────
    let mX = 0, mY = 0, tX = 0, tY = 0;
    if (!isMobile) {
        window.addEventListener('mousemove', e => {
            tX = (e.clientX / window.innerWidth  - 0.5) * 50;
            tY = (e.clientY / window.innerHeight - 0.5) * 35;
        }, { passive: true });
    }

    // ── Edge alpha buckets (batch edges by similar alpha to reduce state changes) ─
    // We use 4 buckets: 0.05, 0.12, 0.22, 0.35
    const BUCKETS = [0.06, 0.14, 0.24, 0.38];
    const bucketPaths = [[], [], [], []]; // will hold {ax,ay,bx,by} per bucket

    // ── Animation loop ───────────────────────────────────────────────────────
    let rotY = 0, lastTS = 0;

    function animate(ts) {
        // Cap dt to avoid spiral-of-death on hidden tab resume
        const dt = Math.min(ts - lastTS, 48);
        lastTS = ts;

        // Lerp mouse (only if not mobile)
        if (!isMobile) {
            mX += (tX - mX) * 0.055;
            mY += (tY - mY) * 0.055;
        }

        // Rotation (Y axis continuous, X gently rocks)
        rotY += ROT_SPD * dt;
        const rotX  = Math.sin(rotY * 0.38) * 0.18;
        const cosY  = Math.cos(rotY), sinY = Math.sin(rotY);
        const cosX  = Math.cos(rotX), sinX = Math.sin(rotX);
        const halfW = CW * 0.5, halfH = CH * 0.5;
        const R2    = RADIUS * RADIUS;

        // ── Clear (white background) ────────────────────────────────────────
        ctx.fillStyle = '#f4f4f6';
        ctx.fillRect(0, 0, CW, CH);

        // ── Update all nodes + project ─────────────────────────────────────
        for (let i = 0; i < N; i++) {
            const b = i * F;

            // Drift
            nd[b]   += nd[b+3];
            nd[b+1] += nd[b+4];
            nd[b+2] += nd[b+5];
            nd[b+6] += nd[b+7]; // phase pulse

            // Bounce inside sphere (squared dist, no sqrt)
            const dx = nd[b], dy = nd[b+1], dz = nd[b+2];
            const d2 = dx*dx + dy*dy + dz*dz;
            if (d2 > R2) {
                nd[b+3] *= -0.98; nd[b+4] *= -0.98; nd[b+5] *= -0.98;
                const inv = RADIUS / Math.sqrt(d2) * 0.98;
                nd[b] *= inv; nd[b+1] *= inv; nd[b+2] *= inv;
            }

            // Rotate Y
            const rx  =  nd[b] * cosY + nd[b+2] * sinY;
            const rz  = -nd[b] * sinY + nd[b+2] * cosY;
            // Rotate X
            const ry2 = nd[b+1] * cosX - rz * sinX;
            const rz2 = nd[b+1] * sinX + rz * cosX;

            // Mouse shift (0 on mobile)
            const fx = rx + mX;
            const fy = ry2 + mY;

            // Perspective projection
            const sc = FOCAL / (FOCAL + rz2 + RADIUS);
            nd[b+9]  = halfW + fx * sc;
            nd[b+10] = halfH + fy * sc;
            nd[b+11] = sc;
            nd[b+12] = rz2; // depth
        }

        // ── Batch edges by alpha bucket ────────────────────────────────────
        // Clear buckets (reuse arrays to avoid GC)
        for (let k = 0; k < 4; k++) bucketPaths[k].length = 0;

        for (let i = 0; i < N - 1; i++) {
            const ai = i * F;
            const ax = nd[ai+9], ay = nd[ai+10];
            for (let j = i + 1; j < N; j++) {
                const bj = j * F;
                const ddx = ax - nd[bj+9];
                const ddy = ay - nd[bj+10];
                const d2  = ddx * ddx + ddy * ddy;
                if (d2 >= EDGE_DIST2) continue;

                const prox = 1 - Math.sqrt(d2) / EDGE_DIST;
                const avgD = (nd[ai+12] + nd[bj+12]) * 0.5;
                const dAlp = Math.max(0, 0.5 - avgD / (RADIUS * 2.4));
                const alpha = prox * dAlp * 0.55;
                if (alpha < 0.025) continue;

                // Assign to closest bucket
                let bucket = 0;
                if (alpha > 0.28) bucket = 3;
                else if (alpha > 0.18) bucket = 2;
                else if (alpha > 0.09) bucket = 1;

                bucketPaths[bucket].push(ax, ay, nd[bj+9], nd[bj+10]);
            }
        }

        // Draw each bucket as one beginPath pass
        ctx.lineWidth = 0.7;
        for (let k = 0; k < 4; k++) {
            const pts = bucketPaths[k];
            if (pts.length === 0) continue;
            ctx.globalAlpha = BUCKETS[k];
            ctx.strokeStyle = EDGE_COLOR;
            ctx.beginPath();
            for (let p = 0; p < pts.length; p += 4) {
                ctx.moveTo(pts[p],   pts[p+1]);
                ctx.lineTo(pts[p+2], pts[p+3]);
            }
            ctx.stroke();
        }

        // ── Draw nodes (no shadowBlur on white — dark dots are crisp) ──────
        ctx.shadowColor = 'transparent';
        ctx.shadowBlur  = 0;
        ctx.fillStyle   = NODE_COLOR;

        for (let i = 0; i < N; i++) {
            const b  = i * F;
            const sc = nd[b+11];
            const pulse = 0.6 + 0.4 * Math.sin(nd[b+6]);
            const alpha = Math.max(0.1, sc * pulse);
            const r     = nd[b+8] * sc * (0.75 + 0.35 * pulse);

            ctx.globalAlpha = alpha;
            ctx.beginPath();
            ctx.arc(nd[b+9], nd[b+10], Math.max(0.5, r), 0, 6.2832);
            ctx.fill();
        }

        // Reset state
        ctx.shadowBlur  = 0;
        ctx.globalAlpha = 1;

        requestAnimationFrame(animate);
    }

    requestAnimationFrame(animate);
    // ─────────────────────────────────────────────────────────────────────────

});

