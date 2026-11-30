const greetingEl = document.getElementById('greeting');
const clockEl = document.getElementById('live-clock');

function getGreeting(hour) {
    if (hour >= 5 && hour < 11) return 'Selamat Pagi 🌤️';
    if (hour >= 11 && hour < 15) return 'Selamat Siang ☀️';
    if (hour >= 15 && hour < 18) return 'Selamat Sore 🌅';
    return 'Selamat Malam 🌙';
}

function updateTimeAndGreeting() {
    const now = new Date();
    const hour = now.getHours();
    const pad = (n) => String(n).padStart(2, '0');

    if (greetingEl) greetingEl.textContent = getGreeting(hour);
    if (clockEl) clockEl.textContent = `${pad(hour)}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
}

updateTimeAndGreeting();
setInterval(updateTimeAndGreeting, 1000);

function revealPage() {
    const skeleton = document.getElementById('skeleton');
    if (!skeleton || skeleton.classList.contains('loaded')) return;

    skeleton.classList.add('loaded');
    document.body.classList.add('web-ready');
}

window.addEventListener('load', () => setTimeout(revealPage, 550), { once: true });
setTimeout(revealPage, 2800);

const videoBg = document.getElementById('video-bg');
const speedBtn = document.getElementById('video-speed-btn');
const vibeBadge = document.getElementById('vibe-badge');
const vibeIcon = document.getElementById('vibe-icon');

const videoModes = [
    { label: 'NORMAL', rate: 1.0, filter: 'brightness(0.62) contrast(1.14) saturate(1.18)', icon: 'fa-film' },
    { label: 'CHILL 0.5x', rate: 0.5, filter: 'brightness(0.55) contrast(1.2) saturate(1.35)', icon: 'fa-wand-magic-sparkles' },
    { label: 'HYPER 1.5x', rate: 1.5, filter: 'brightness(0.72) contrast(1.18) saturate(1.4)', icon: 'fa-bolt-lightning' }
];
let currentModeIdx = 0;

speedBtn?.addEventListener('click', () => {
    if (!videoBg) return;
    currentModeIdx = (currentModeIdx + 1) % videoModes.length;
    const { label, rate, filter, icon } = videoModes[currentModeIdx];

    videoBg.playbackRate = rate;
    videoBg.style.filter = filter;
    if (vibeBadge) vibeBadge.textContent = label;
    if (vibeIcon) vibeIcon.className = `fa-solid ${icon}`;
});

const toast = document.getElementById('toast');
let toastTimeout;

function showToast() {
    if (!toast) return;
    toast.classList.add('show');
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => toast.classList.remove('show'), 3000);
}

document.getElementById('share-btn')?.addEventListener('click', async () => {
    const shareData = {
        title: 'Shotozakirei | Bento Hub',
        text: 'Temukan profil dan tautan resmi dari Shotozakirei.',
        url: window.location.href
    };

    if (navigator.share) {
        try {
            await navigator.share(shareData);
            return;
        } catch (err) {
            if (err.name === 'AbortError') return;
        }
    }

    try {
        await navigator.clipboard?.writeText(window.location.href);
        showToast();
    } catch {}
});

const parallaxBg = document.getElementById('parallax-bg');
const parallaxParticles = document.getElementById('parallax-particles');
const ambientCursor = document.getElementById('ambient-cursor');
const parallaxItems = Array.from(document.querySelectorAll('[data-parallax]')).map((el) => ({
    el,
    speed: parseFloat(el.dataset.parallax) || 0.1
}));

const hasFinePointer = window.matchMedia('(pointer: fine)').matches;
let targetScrollY = window.scrollY;
let currentScrollY = window.scrollY;
let mouseNormX = 0;
let mouseNormY = 0;

window.addEventListener('scroll', () => {
    targetScrollY = window.scrollY;
}, { passive: true });

if (hasFinePointer) {
    window.addEventListener('mousemove', (e) => {
        mouseNormX = (e.clientX / window.innerWidth - 0.5) * 2;
        mouseNormY = (e.clientY / window.innerHeight - 0.5) * 2;

        if (ambientCursor) {
            ambientCursor.style.left = `${e.clientX}px`;
            ambientCursor.style.top = `${e.clientY}px`;
        }
    }, { passive: true });
}

function getParallaxTransform(speed) {
    const yPos = currentScrollY * -speed;
    const shift = speed * 18;
    return `translate3d(${mouseNormX * shift}px, ${yPos + mouseNormY * shift}px, 0)`;
}

function animateParallax() {
    currentScrollY += (targetScrollY - currentScrollY) * 0.09;

    if (parallaxBg) {
        parallaxBg.style.transform = `translate3d(${mouseNormX * -10}px, ${currentScrollY * -0.12 + mouseNormY * -10}px, 0)`;
    }

    if (parallaxParticles) {
        parallaxParticles.style.transform = `translate3d(${mouseNormX * -18}px, ${currentScrollY * -0.22 + mouseNormY * -18}px, 0)`;
    }

    for (const { el, speed } of parallaxItems) {
        if (!el.dataset.tilting) {
            el.style.transform = getParallaxTransform(speed);
        }
    }

    requestAnimationFrame(animateParallax);
}

requestAnimationFrame(animateParallax);

document.querySelectorAll('.bento-tile').forEach((tile) => {
    const speed = parseFloat(tile.dataset.parallax) || 0.1;

    if (hasFinePointer) {
        tile.addEventListener('mousemove', (e) => {
            const rect = tile.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;

            tile.dataset.tilting = '1';
            tile.style.setProperty('--mouse-x', `${x}px`);
            tile.style.setProperty('--mouse-y', `${y}px`);

            const rotateX = ((y - rect.height / 2) / (rect.height / 2)) * -6;
            const rotateY = ((x - rect.width / 2) / (rect.width / 2)) * 6;

            tile.style.transform = `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-4px) scale(1.015)`;
        });

        tile.addEventListener('mouseleave', () => {
            delete tile.dataset.tilting;
            tile.style.transform = getParallaxTransform(speed);
        });
    }

    tile.addEventListener('click', (e) => {
        const rect = tile.getBoundingClientRect();
        const diameter = Math.max(tile.clientWidth, tile.clientHeight);
        const radius = diameter / 2;

        const circle = document.createElement('span');
        circle.className = 'ripple';
        circle.style.width = circle.style.height = `${diameter}px`;
        circle.style.left = `${e.clientX - rect.left - radius}px`;
        circle.style.top = `${e.clientY - rect.top - radius}px`;

        tile.querySelector('.ripple')?.remove();
        tile.appendChild(circle);
        circle.addEventListener('animationend', () => circle.remove(), { once: true });
    });
});

const sparkIcons = ['✦', '✧', '⚡', '★'];

document.addEventListener('click', (e) => {
    if (e.target.closest('.bento-tile, .icon-action-btn')) return;

    const spark = document.createElement('div');
    spark.className = 'click-effect';
    spark.textContent = sparkIcons[Math.floor(Math.random() * sparkIcons.length)];
    spark.style.left = `${e.clientX - 10}px`;
    spark.style.top = `${e.clientY - 10}px`;
    document.body.appendChild(spark);

    spark.addEventListener('animationend', () => spark.remove(), { once: true });
});
