const hour = new Date().getHours();
const greetingEl = document.getElementById('greeting');
if (greetingEl) {
    if (hour >= 5 && hour < 11) greetingEl.textContent = 'Selamat Pagi 🌤️';
    else if (hour >= 11 && hour < 15) greetingEl.textContent = 'Selamat Siang ☀️';
    else if (hour >= 15 && hour < 18) greetingEl.textContent = 'Selamat Sore 🌅';
    else greetingEl.textContent = 'Selamat Malam 🌙';
}

function revealPage() {
    const skeleton = document.getElementById('skeleton');
    if (!skeleton || skeleton.classList.contains('loaded')) return;
    skeleton.classList.add('loaded');
    document.body.classList.add('web-ready');
}

window.addEventListener('load', () => {
    setTimeout(revealPage, 600);
}, { once: true });

setTimeout(revealPage, 3000);

const shareBtn = document.getElementById('share-btn');
const toast = document.getElementById('toast');
let toastTimer;

shareBtn?.addEventListener('click', async () => {
    const shareData = {
        title: 'Shotozakirei | Links',
        text: 'Temukan profil dan link resmi dari Shotozakirei.',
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
        if (toast) {
            toast.classList.add('show');
            clearTimeout(toastTimer);
            toastTimer = setTimeout(() => toast.classList.remove('show'), 3000);
        }
    } catch {}
});

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const hasFinePointer = window.matchMedia('(pointer: fine)').matches;
const parallaxBg = document.getElementById('parallax-bg');
const parallaxParticles = document.getElementById('parallax-particles');
const ambientGlow = document.getElementById('ambient-glow');
const parallaxItems = Array.from(document.querySelectorAll('[data-parallax]')).map((el) => ({
    el,
    speed: parseFloat(el.dataset.parallax) || 0.1
}));

let targetScrollY = window.scrollY;
let currentScrollY = window.scrollY;
let mouseNormX = 0;
let mouseNormY = 0;

if (!prefersReducedMotion) {
    window.addEventListener('scroll', () => {
        targetScrollY = window.scrollY;
    }, { passive: true });

    if (hasFinePointer) {
        window.addEventListener('mousemove', (e) => {
            mouseNormX = (e.clientX / window.innerWidth - 0.5) * 2;
            mouseNormY = (e.clientY / window.innerHeight - 0.5) * 2;

            if (ambientGlow) {
                ambientGlow.style.left = `${e.clientX}px`;
                ambientGlow.style.top = `${e.clientY}px`;
            }
        }, { passive: true });
    }

    const getParallaxTransform = (speed) => {
        const yPos = currentScrollY * -speed;
        const shift = speed * 16;
        return `translate3d(${mouseNormX * shift}px, ${yPos + mouseNormY * shift}px, 0)`;
    };

    const animateParallax = () => {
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
    };

    requestAnimationFrame(animateParallax);
}

document.querySelectorAll('.bento-tile').forEach((tile) => {
    const speed = parseFloat(tile.dataset.parallax) || 0.1;

    if (hasFinePointer && !prefersReducedMotion) {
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
            const yPos = currentScrollY * -speed;
            const shift = speed * 16;
            tile.style.transform = `translate3d(${mouseNormX * shift}px, ${yPos + mouseNormY * shift}px, 0)`;
        });
    }

    if (tile.classList.contains('link-card')) {
        tile.addEventListener('click', function (e) {
            const rect = this.getBoundingClientRect();
            const circle = document.createElement('span');
            const diameter = Math.max(this.clientWidth, this.clientHeight);
            const radius = diameter / 2;

            circle.style.width = circle.style.height = `${diameter}px`;
            circle.style.left = `${e.clientX - rect.left - radius}px`;
            circle.style.top = `${e.clientY - rect.top - radius}px`;
            circle.classList.add('ripple');

            this.querySelector('.ripple')?.remove();
            this.appendChild(circle);
            circle.addEventListener('animationend', () => circle.remove(), { once: true });
        });
    }
});

document.addEventListener('click', (e) => {
    if (e.target.closest('.bento-tile, .share-btn')) return;

    const drop = document.createElement('div');
    const icons = ['✦', '✧', '⚡', '★'];
    drop.textContent = icons[Math.floor(Math.random() * icons.length)];
    drop.className = 'click-effect';
    drop.style.left = `${e.clientX - 10}px`;
    drop.style.top = `${e.clientY - 10}px`;
    document.body.appendChild(drop);

    drop.addEventListener('animationend', () => drop.remove(), { once: true });
});
