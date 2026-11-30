(() => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const loader = document.getElementById('loader');
  const video = document.getElementById('bg-video');
  const bgParallaxWrap = document.getElementById('bg-parallax-wrap');
  const cards = document.querySelectorAll('.bento-card');
  const parallaxItems = document.querySelectorAll('[data-speed]');
  const filterBtns = document.querySelectorAll('.filter-btn');
  const copyToast = document.getElementById('copy-toast');

  const hideLoader = () => {
    if (!loader) return;
    loader.classList.add('hidden');
  };

  if (video) {
    video.play().catch(() => {});
    if (video.readyState >= 2) {
      setTimeout(hideLoader, 250);
    } else {
      video.addEventListener('loadeddata', () => setTimeout(hideLoader, 250), { once: true });
      setTimeout(hideLoader, 1200);
    }
  } else {
    hideLoader();
  }

  const updateClock = () => {
    const clockEl = document.getElementById('wib-clock');
    if (!clockEl) return;
    try {
      const now = new Date();
      const timeStr = new Intl.DateTimeFormat('id-ID', {
        timeZone: 'Asia/Jakarta',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
      }).format(now);
      clockEl.textContent = `${timeStr.replace(/\./g, ':')} WIB`;
    } catch (e) {
      clockEl.textContent = 'ONLINE • WIB';
    }
  };
  updateClock();
  setInterval(updateClock, 1000);

  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const delay = Number(entry.target.dataset.delay || 0);
          setTimeout(() => {
            entry.target.classList.add('is-visible');
          }, delay);
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.08, rootMargin: '0px 0px -30px 0px' }
  );

  cards.forEach((card, idx) => {
    card.dataset.delay = String(idx * 55);
    revealObserver.observe(card);
  });

  if (!prefersReducedMotion) {
    cards.forEach((card) => {
      card.addEventListener('pointermove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        card.style.setProperty('--mx', `${x}px`);
        card.style.setProperty('--my', `${y}px`);
      });
    });

    let currentScroll = window.scrollY;
    let targetScroll = window.scrollY;
    let ticking = false;

    const updateParallax = () => {
      currentScroll += (targetScroll - currentScroll) * 0.14;

      if (bgParallaxWrap) {
        const bgOffset = Math.min(currentScroll * 0.12, 85);
        const bgScale = 1 + Math.min(currentScroll * 0.00018, 0.08);
        bgParallaxWrap.style.transform = `translate3d(0, ${bgOffset.toFixed(1)}px, 0) scale(${bgScale.toFixed(4)})`;
      }

      parallaxItems.forEach((el) => {
        const speed = parseFloat(el.dataset.speed || '0');
        const yPos = -(currentScroll * speed * 0.22);
        el.style.setProperty('--py', `${yPos.toFixed(1)}px`);
      });

      if (Math.abs(targetScroll - currentScroll) > 0.4) {
        requestAnimationFrame(updateParallax);
      } else {
        ticking = false;
      }
    };

    window.addEventListener(
      'scroll',
      () => {
        targetScroll = window.scrollY;
        if (!ticking) {
          ticking = true;
          requestAnimationFrame(updateParallax);
        }
      },
      { passive: true }
    );
  }

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const cat = btn.dataset.filter;
      filterBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');

      cards.forEach((card) => {
        const cardCat = card.dataset.category;
        if (!cardCat) return;
        if (cat === 'all' || cardCat === cat) {
          card.classList.remove('filtered-out');
        } else {
          card.classList.add('filtered-out');
        }
      });
    });
  });

  const copyIdBtn = document.getElementById('copy-handle-btn');
  if (copyIdBtn && copyToast) {
    copyIdBtn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      const textToCopy = copyIdBtn.dataset.copy || '@Milin';
      navigator.clipboard?.writeText(textToCopy).catch(() => {});
      copyToast.classList.add('show');
      setTimeout(() => copyToast.classList.remove('show'), 2200);
    });
  }
})();