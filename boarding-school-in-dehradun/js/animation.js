// Scroll reveal. WAAPI + translate/scale, taaki hover effects pe asar na ho
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
  const small = matchMedia('(max-width: 991px)').matches;
  const from = {
    up: { translate: '0 45px' },
    down: { translate: '0 -30px' },
    left: { translate: small ? '0 40px' : '-70px 0' },
    right: { translate: small ? '0 40px' : '70px 0' },
    zoom: { translate: '0 30px', scale: '.9' },
    rise: { translate: '0 80px', scale: '1.04' },
  };
  const map = {
    down: '.hero',
    up: '.hero-title, .hero-sub, .hero-copy p, .hero-btns, .d-head, .card, .day, .r-head, .safety-head, .faq-item, .cta > *, .foot-info > *',
    zoom: '.students, .feature, .safety-card, .safety-deco, .why-shape',
    left: '.why-art, .adm-text > .chip, .adm-text > .sec-title, .adm-text > p, .step, .admission-btn, .faq-intro',
    right: '.why-media + div > .chip, .why-title, .why-text, .why-btn, .admission-photo, .faq-photo',
    rise: '.foot-school',
  };
  const io = new IntersectionObserver((entries) => {
    entries.filter((e) => e.isIntersecting).forEach(({ target }, i) => {
      io.unobserve(target);
      target.style.opacity = '';
      target.animate([{ opacity: 0, ...from[target.dataset.anim] }, { opacity: 1, translate: '0 0', scale: '1' }],
        { duration: 900, delay: Math.min(i, 8) * 100, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' });
    });
  }, { threshold: 0.12 });

  Object.entries(map).forEach(([type, selector]) =>
    document.querySelectorAll(selector).forEach((el) => {
      el.dataset.anim = type;
      el.style.opacity = '0';
      io.observe(el);
    }));
})();