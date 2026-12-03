/* ===== Intro Loader ===== */
(function () {
  const loader = document.getElementById('introLoader');
  if (!loader) return;

  const video = loader.querySelector('.intro-video');

  function hide() {
    loader.classList.add('hidden');
  }

  if (video) {
    const HIDE_AT = 6.5; // seconds before end (7s video → hide at 6.5s)

    video.addEventListener('timeupdate', function () {
      if (video.currentTime >= HIDE_AT) hide();
    });

    // Fallbacks
    video.addEventListener('ended', hide);
    video.addEventListener('error', hide);
  } else {
    hide();
  }
})();


(function () {
  document.querySelectorAll('[data-fade-slider]').forEach(function (box) {
    var slides = box.querySelectorAll('.fade-slide');
    if (slides.length < 2) return;

    var i = 0;
    var delay = Number(box.dataset.interval) || 2000;

    setInterval(function () {
      if (document.hidden) return; // tab hidden = pause
      slides[i].classList.remove('active');
      i = (i + 1) % slides.length;
      slides[i].classList.add('active');
    }, delay);
  });
})();

/* ===== Footer Reveal ===== */
(function () {
  const footer = document.getElementById('footer');
  if (!footer) return;
  const io = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          footer.classList.add('in-view');
          obs.unobserve(footer);
        }
      });
    },
    { threshold: 0.05, rootMargin: '0px 0px -40px 0px' },
  );
  io.observe(footer);
})();

/* ===== Enquiry Dock ===== */
(function () {
  const dock = document.getElementById('enqDock');
  const hero = document.getElementById('hero');
  const panel = document.getElementById('enqPanel');

  if (!dock || !hero || !panel) return;

  const tab = dock.querySelector('.enq-tab');
  const closeBtn = dock.querySelector('.enq-close');
  const desktop = window.matchMedia('(min-width: 768px)'); // web + tab

  let timer;

  function setOpen(open) {
    dock.classList.toggle('is-open', open);
    if (tab) tab.setAttribute('aria-expanded', String(open));
    panel.setAttribute('aria-hidden', desktop.matches ? String(!open) : 'false');
  }

  setOpen(false);

  // Hero in view -> slide form in; hero scrolled away -> close (tab stays)
  const io = new IntersectionObserver(
    ([entry]) => {
      if (!desktop.matches) return;
      clearTimeout(timer);
      if (entry.isIntersecting) timer = setTimeout(() => setOpen(true), 500);
      else setOpen(false);
    },
    { threshold: 0.4 },
  );

  io.observe(hero);

  // Any "Enquire / Apply" button on the page
  document.addEventListener('click', (e) => {
    const t = e.target.closest('a[href="#enquire"], .enq-tab');
    if (!t) return;
    e.preventDefault();
    if (desktop.matches) {
      if (t.classList.contains('enq-tab')) setOpen(!dock.classList.contains('is-open'));
      else setOpen(true);
    } else {
      panel.scrollIntoView({ behavior: 'smooth', block: 'center' }); // mobile: go to form
    }
  });

  if (closeBtn) closeBtn.addEventListener('click', () => setOpen(false));

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && desktop.matches) setOpen(false);
  });

  desktop.addEventListener('change', () => setOpen(false));
})();

/* ===== Flip / Rolling Counter ===== */
(function () {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function build(el) {
    const text = String(el.dataset.count) + (el.dataset.suffix || '');
    el.innerHTML = '';
    el.reels = [];
    [...text].forEach((ch) => {
      if (/\d/.test(ch)) {
        const wrap = document.createElement('span');
        wrap.className = 'digit';
        wrap.setAttribute('aria-hidden', 'true');
        const reel = document.createElement('span');
        reel.className = 'reel';
        for (let i = 0; i < 20; i++) {
          const s = document.createElement('span');
          s.textContent = i % 10;
          reel.appendChild(s);
        }
        reel.dataset.target = 10 + Number(ch); // second lap = final digit
        wrap.appendChild(reel);
        el.appendChild(wrap);
        el.reels.push(reel);
      } else {
        const sym = document.createElement('span');
        sym.className = 'sym';
        sym.setAttribute('aria-hidden', 'true');
        sym.textContent = ch;
        el.appendChild(sym);
      }
    });
  }

  function play(el) {
    el.reels.forEach((reel, i) => {
      const t = Number(reel.dataset.target);
      if (reduce) {
        reel.style.transform = `translateY(${-t * 1.1}em)`;
        return;
      }
      reel.style.transition = `transform ${1.4 + i * 0.35}s cubic-bezier(.2,.8,.2,1) ${i * 0.08}s`;
      requestAnimationFrame(() => {
        reel.style.transform = `translateY(${-t * 1.1}em)`;
      });
    });
  }

  const nums = document.querySelectorAll('.stat-num[data-count]');
  nums.forEach(build);

  const io = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          play(e.target);
          obs.unobserve(e.target);
        }
      });
    },
    { threshold: 0.4 },
  );
  nums.forEach((n) => io.observe(n));
})();

/* ===== Scroll Reveal ===== */
(function () {
  const els = document.querySelectorAll('[data-reveal]');
  if (!els.length) return;

  if (!('IntersectionObserver' in window)) {
    els.forEach((el) => el.classList.add('in-view'));
    return;
  }

  const io = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add('in-view');
          obs.unobserve(e.target);
        }
      });
    },
    { threshold: 0.15, rootMargin: '0px 0px -6% 0px' },
  );

  els.forEach((el) => io.observe(el));
})();
