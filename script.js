(() => {
    'use strict';

    const root = document.documentElement;
    const mqReduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    const mqFine = window.matchMedia('(hover: hover) and (pointer: fine)');
    let reduce = mqReduce.matches;
    let fine = mqFine.matches;

    const onChange = (mq, fn) => {
        if (mq.addEventListener) mq.addEventListener('change', fn);
        else if (mq.addListener) mq.addListener(fn);
    };

    const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

    const video = document.getElementById('video-bg');
    const syncVideo = () => {
        if (!video) return;
        if (reduce || document.hidden) {
            video.pause();
            return;
        }
        const p = video.play();
        if (p && typeof p.catch === 'function') p.catch(() => {});
    };

    if (video) {
        video.muted = true;
        syncVideo();
        document.addEventListener('visibilitychange', syncVideo);
    }

    const greetingEl = document.getElementById('greeting');
    const clockEl = document.getElementById('clock');
    const pad = (n) => String(n).padStart(2, '0');
    const greetFor = (h) => {
        if (h >= 4 && h < 11) return 'Selamat pagi';
        if (h >= 11 && h < 15) return 'Selamat siang';
        if (h >= 15 && h < 18) return 'Selamat sore';
        return 'Selamat malam';
    };
    const tickClock = () => {
        const now = new Date();
        const h = now.getHours();
        const label = `${pad(h)}:${pad(now.getMinutes())}`;
        if (greetingEl) greetingEl.textContent = greetFor(h);
        if (clockEl) {
            clockEl.textContent = label;
            clockEl.dateTime = label;
        }
        window.setTimeout(tickClock, 60000 - (now.getSeconds() * 1000 + now.getMilliseconds()) + 30);
    };
    tickClock();

    const shareBtn = document.getElementById('share-btn');
    const toast = document.getElementById('toast');
    const toastText = document.getElementById('toast-text');
    let toastTimer = 0;

    const showToast = (msg) => {
        if (!toast) return;
        if (toastText) toastText.textContent = msg;
        toast.classList.add('is-visible');
        window.clearTimeout(toastTimer);
        toastTimer = window.setTimeout(() => toast.classList.remove('is-visible'), 2400);
    };

    const copyText = async (text) => {
        if (navigator.clipboard && window.isSecureContext) {
            await navigator.clipboard.writeText(text);
            return true;
        }
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        let ok = false;
        try {
            ok = document.execCommand('copy');
        } catch (err) {
            ok = false;
        }
        ta.remove();
        return ok;
    };

    if (shareBtn) {
        shareBtn.addEventListener('click', async () => {
            const url = window.location.href;
            if (navigator.share) {
                try {
                    await navigator.share({
                        title: 'Shotozakirei | Tautan',
                        text: 'Temukan profil dan tautan resmi Shotozakirei.',
                        url
                    });
                    return;
                } catch (err) {
                    if (err && err.name === 'AbortError') return;
                }
            }
            try {
                const ok = await copyText(url);
                showToast(ok ? 'Tautan disalin' : 'Gagal menyalin tautan');
            } catch (err) {
                showToast('Gagal menyalin tautan');
            }
        });
    }

    const backdrop = document.getElementById('backdrop');
    const MAX_TILT = 6;
    const PRESS_TILT = 3.5;

    const tiles = Array.from(document.querySelectorAll('[data-tilt]'))
        .map((el) => ({
            el,
            surface: el.querySelector('.surface'),
            sheen: el.querySelector('.sheen'),
            depth: parseFloat(el.dataset.depth) || 0.8,
            w: 1,
            h: 1,
            mid: 0,
            rx: 0, ry: 0, tz: 0, py: 0, sx: 0, sy: 0,
            tRx: 0, tRy: 0, tTz: 0, tPy: 0, tSx: 0, tSy: 0,
            last: '',
            lastSheen: ''
        }))
        .filter((t) => t.surface);

    let vh = window.innerHeight;
    let raf = 0;
    let lastTime = 0;
    let lastBg = '';

    const approach = (cur, tgt, k, eps) => {
        const next = cur + (tgt - cur) * k;
        return Math.abs(tgt - next) < eps ? tgt : next;
    };

    const frame = (now) => {
        raf = 0;
        const dt = lastTime ? Math.min(64, now - lastTime) : 16.67;
        lastTime = now;
        const k = 1 - Math.pow(1 - 0.14, dt / 16.67);
        const ks = 1 - Math.pow(1 - 0.24, dt / 16.67);
        const y = window.scrollY;
        const parallax = !reduce && !fine;
        let active = false;

        if (backdrop) {
            const bg = reduce ? '' : `translate3d(0, ${(-Math.min(y * 0.04, vh * 0.05)).toFixed(2)}px, 0)`;
            if (bg !== lastBg) {
                backdrop.style.transform = bg;
                lastBg = bg;
            }
        }

        for (const t of tiles) {
            t.tPy = parallax ? clamp(((y + vh / 2) - t.mid) / vh * 12 * t.depth, -10, 10) : 0;

            t.rx = approach(t.rx, t.tRx, k, 0.01);
            t.ry = approach(t.ry, t.tRy, k, 0.01);
            t.tz = approach(t.tz, t.tTz, k, 0.02);
            t.py = approach(t.py, t.tPy, k, 0.02);
            t.sx = approach(t.sx, t.tSx, ks, 0.2);
            t.sy = approach(t.sy, t.tSy, ks, 0.2);

            const settled = t.rx === t.tRx && t.ry === t.tRy && t.tz === t.tTz && t.py === t.tPy && t.sx === t.tSx && t.sy === t.tSy;
            if (!settled) active = true;

            const tilted = t.rx !== 0 || t.ry !== 0 || t.tz !== 0;
            let tf = '';
            if (tilted) {
                tf = `perspective(900px) translate3d(0, ${t.py.toFixed(2)}px, ${t.tz.toFixed(2)}px) rotateX(${t.rx.toFixed(3)}deg) rotateY(${t.ry.toFixed(3)}deg)`;
            } else if (Math.abs(t.py) > 0.05) {
                tf = `translate3d(0, ${t.py.toFixed(2)}px, 0)`;
            }
            if (tf !== t.last) {
                t.surface.style.transform = tf;
                t.last = tf;
            }

            if (t.sheen) {
                const sh = `translate3d(${t.sx.toFixed(1)}px, ${t.sy.toFixed(1)}px, 0)`;
                if (sh !== t.lastSheen) {
                    t.sheen.style.transform = sh;
                    t.lastSheen = sh;
                }
            }

            t.el.classList.toggle('is-live', !settled || tilted);
        }

        if (active) raf = requestAnimationFrame(frame);
        else lastTime = 0;
    };

    const kick = () => {
        if (!raf) raf = requestAnimationFrame(frame);
    };

    const measure = () => {
        vh = window.innerHeight;
        const y = window.scrollY;
        for (const t of tiles) {
            const r = t.el.getBoundingClientRect();
            t.mid = r.top + y + r.height / 2;
        }
        kick();
    };

    const aim = (t, e, base, lift) => {
        const r = t.el.getBoundingClientRect();
        t.w = r.width || 1;
        t.h = r.height || 1;
        const x = clamp(e.clientX - r.left, 0, t.w);
        const y = clamp(e.clientY - r.top, 0, t.h);
        const strength = base * clamp(220 / Math.max(t.w, t.h), 0.5, 1);
        const nx = (x / t.w) * 2 - 1;
        const ny = (y / t.h) * 2 - 1;
        t.tRy = nx * strength;
        t.tRx = -ny * strength;
        t.tTz = lift;
        t.tSx = x;
        t.tSy = y;
    };

    const release = (t) => {
        t.tRx = 0;
        t.tRy = 0;
        t.tTz = 0;
        t.el.classList.remove('is-hover', 'is-pressed');
        kick();
    };

    for (const t of tiles) {
        t.el.addEventListener('pointerenter', (e) => {
            if (reduce || e.pointerType !== 'mouse') return;
            aim(t, e, MAX_TILT, 8);
            t.sx = t.tSx;
            t.sy = t.tSy;
            t.el.classList.add('is-hover');
            kick();
        });

        t.el.addEventListener('pointermove', (e) => {
            if (reduce) return;
            if (e.pointerType === 'mouse') {
                if (!t.el.classList.contains('is-hover')) {
                    t.el.classList.add('is-hover');
                    t.sx = e.clientX - t.el.getBoundingClientRect().left;
                    t.sy = e.clientY - t.el.getBoundingClientRect().top;
                }
                aim(t, e, MAX_TILT, 8);
                kick();
            } else if (t.el.classList.contains('is-pressed')) {
                aim(t, e, PRESS_TILT, -6);
                kick();
            }
        });

        t.el.addEventListener('pointerleave', () => release(t));

        t.el.addEventListener('pointerdown', (e) => {
            if (reduce || e.pointerType === 'mouse') return;
            aim(t, e, PRESS_TILT, -6);
            t.sx = t.tSx;
            t.sy = t.tSy;
            t.el.classList.add('is-pressed');
            kick();
        });

        const end = (e) => {
            if (e.pointerType !== 'mouse') release(t);
        };
        t.el.addEventListener('pointerup', end);
        t.el.addEventListener('pointercancel', end);
    }

    document.addEventListener('touchstart', () => {}, { passive: true });
    window.addEventListener('scroll', kick, { passive: true });

    let resizeRaf = 0;
    window.addEventListener('resize', () => {
        if (resizeRaf) return;
        resizeRaf = requestAnimationFrame(() => {
            resizeRaf = 0;
            measure();
        });
    });

    onChange(mqReduce, (e) => {
        reduce = e.matches;
        syncVideo();
        if (reduce) tiles.forEach(release);
        kick();
    });

    onChange(mqFine, (e) => {
        fine = e.matches;
        kick();
    });

    let revealed = false;
    const loadingTimer = window.setTimeout(() => {
        if (!revealed) root.classList.add('is-loading');
    }, 140);

    const reveal = () => {
        if (revealed) return;
        revealed = true;
        window.clearTimeout(loadingTimer);
        root.classList.remove('is-loading');
        root.classList.add('is-ready');
        window.setTimeout(measure, 900);
    };

    const waits = [];
    const avatar = document.querySelector('.avatar');
    if (document.fonts && document.fonts.ready) waits.push(document.fonts.ready.catch(() => {}));
    if (avatar && typeof avatar.decode === 'function') waits.push(avatar.decode().catch(() => {}));
    Promise.all(waits).then(() => requestAnimationFrame(reveal));
    window.setTimeout(reveal, 1800);

    measure();
})();