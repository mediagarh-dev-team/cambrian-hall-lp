/* ===== Intro Loader ===== */
(function () {
  const loader = document.getElementById('introLoader');
  if (!loader) return;

  const video = loader.querySelector('.intro-video');

  function hide() {
    loader.classList.add('hidden');
  }

  if (video) {
    const HIDE_AT = 3.8; // seconds (4s video → hide at 3.8s)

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

/* ===== Enquiry Form — CRM API Submit ===== */
(function () {
  const form = document.getElementById('enqForm');
  if (!form) return;

  const btn = document.getElementById('enqSubmit');
  const API_URL = 'https://crm.mediagarh.com/CRM/api/leads/create';
  const SECRET = 'b62d20f5cd5e82d3ee1cfe7fc85cccbbe43db37e36830923557c912602afe023';
  const FORM_ID = 104;

  // Read UTM params from current URL
  function getUTM(key) {
    return new URLSearchParams(window.location.search).get(key) || '';
  }

  form.addEventListener('submit', async function (e) {
    e.preventDefault();

    const name = form.enqName.value.trim();
    const email = form.enqEmail.value.trim();
    const phone = form.enqPhone.value.trim();
    const cls = form.enqClass.value.trim();

    // Basic validation
    if (!name || !email || !phone || !cls) {
      alert('Please fill in all fields.');
      return;
    }

    // Split name into first / last
    const parts = name.split(' ');
    const firstName = parts[0];
    const lastName = parts.slice(1).join(' ') || parts[0];

    // Loading state
    btn.disabled = true;
    btn.style.opacity = '0.7';

    const payload = {
      form_id: FORM_ID,
      secret: SECRET,
      first_name: firstName,
      last_name: lastName,
      email: email,
      phone: phone,
      utm_source: getUTM('utm_source'),
      utm_medium: getUTM('utm_medium'),
      utm_campaign: getUTM('utm_campaign'),
      landing_url: window.location.href,
      referrer_url: document.referrer || '',
      custom_fields: {
        field_field_1796371314310_hvb9n: {
          label: 'Name',
          type: 'text',
          value: name,
          map_to: 'first_name'
        },
        field_field_1796371314690_6rs85: {
          label: 'Email Address',
          type: 'email',
          value: email,
          map_to: 'email'
        },
        field_field_1796371315040_snxgx: {
          label: 'Phone Number',
          type: 'phone',
          value: phone,
          map_to: 'phone_number'
        },
        field_field_1796371326390_eibuh: {
          label: 'State',
          type: 'text',
          value: 'Sample',
          map_to: 'state'
        },
        field_field_1796371326825_7enmd: {
          label: 'City',
          type: 'text',
          value: 'Sample',
          map_to: 'city'
        },
        field_field_1796371329773_nxcx2: {
          label: 'Class Applying For',
          type: 'select',
          value: cls,
          map_to: 'class'
        }
      }
    };

    try {
      await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Api-Key': SECRET
        },
        body: JSON.stringify(payload)
      });
    } catch (_) {
      // Silently continue — still redirect on network error
    } finally {
      // Redirect to thank-you with user details as query params
      const params = new URLSearchParams({
        name: name,
        email: email,
        phone: phone
      });
      window.location.href = 'thank-you?' + params.toString();
    }
  });
})();
