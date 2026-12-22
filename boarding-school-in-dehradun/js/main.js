// CRM lead integration — Mediagarh CRM
const ENDPOINT = 'https://crm.mediagarh.com/CRM/api/leads/create';
const API_KEY = 'b62d20f5cd5e82d3ee1cfe7fc85cccbbe43db37e36830923557c912602afe023';
const FORM_ID = 127;

const enq = document.getElementById('enquiry');
const tab = enq.querySelector('.enq-tab');
const form = document.getElementById('enqForm');
const out = form.querySelector('output');
const mobile = matchMedia('(max-width: 767px)');

// Class options: Class 3 to Class 12
const classSelect = form.elements['class'];
for (let c = 3; c <= 12; c++) {
  classSelect.add(new Option('Class ' + c, 'Class ' + c));
}

// Marquee: duplicate list once for a seamless loop
const track = document.querySelector('.track');
const copy = track.firstElementChild.cloneNode(true);
copy.setAttribute('aria-hidden', 'true');
track.append(copy);

function setOpen(open) {
  enq.classList.toggle('open', open);
  tab.setAttribute('aria-expanded', open);
}

tab.addEventListener('click', () => setOpen(!enq.classList.contains('open')));
enq.querySelector('.enq-close').addEventListener('click', () => setOpen(false));

document.querySelectorAll('[data-enquire]').forEach((btn) =>
  btn.addEventListener('click', () => {
    if (mobile.matches) enq.scrollIntoView({ behavior: 'smooth' });
    else setOpen(true);
  })
);

addEventListener(
  'scroll',
  () => {
    // tablet keyboard khulne par scroll hota hai, tab form band na ho
    const typing = matchMedia('(pointer: coarse)').matches && form.contains(document.activeElement);
    if (!mobile.matches && !typing) setOpen(false);
  },
  { passive: true }
);

addEventListener('keydown', (e) => {
  if (e.key === 'Escape') setOpen(false);
});

/* ---------- validation helpers ---------- */
const NAME_RE = /^[A-Za-z][A-Za-z .'\-]{2,59}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/;
const PHONE_RE = /^[6-9]\d{9}$/; // exactly 10 digits, no +91

function setErr(el, msg) {
  let small = el.nextElementSibling;
  if (!(small && small.tagName === 'SMALL')) {
    small = document.createElement('small');
    el.insertAdjacentElement('afterend', small);
  }
  small.textContent = msg || '';
  el.classList.toggle('is-invalid', !!msg);
  el.setAttribute('aria-invalid', msg ? 'true' : 'false');
  return !msg;
}

function validateField(el) {
  const v = el.value.trim();
  switch (el.name) {
    case 'name':
      if (!v) return setErr(el, 'Please enter your name.');
      if (!NAME_RE.test(v)) return setErr(el, 'Use letters only (min 3 characters).');
      return setErr(el, '');
    case 'email':
      if (!v) return setErr(el, 'Please enter your email address.');
      if (!EMAIL_RE.test(v)) return setErr(el, 'Enter a valid email, e.g. name@example.com.');
      return setErr(el, '');
    case 'phone': {
      if (!v) return setErr(el, 'Please enter your mobile number.');
      const digits = v.replace(/\D/g, '');
      if (v.includes('+') || v.length !== digits.length) return setErr(el, 'Enter 10 digits only, without +91.');
      if (!PHONE_RE.test(digits)) return setErr(el, 'Enter a valid 10-digit mobile number.');
      return setErr(el, '');
    }
    case 'state':
      if (!v) return setErr(el, 'Please enter your state.');
      return setErr(el, '');
    case 'city':
      if (!v) return setErr(el, 'Please enter your city.');
      return setErr(el, '');
    case 'class':
      if (!v) return setErr(el, 'Please select a class.');
      return setErr(el, '');
    default:
      return true;
  }
}

['name', 'email', 'phone', 'state', 'city', 'class'].forEach((n) => {
  const el = form.elements[n];
  el.addEventListener('blur', () => validateField(el));
  el.addEventListener('input', () => {
    if (el.classList.contains('is-invalid')) validateField(el);
  });
});

/* ---------- payload builder ---------- */
function customField(id, label, type, value, mapTo) {
  return [id, { label, type, value, map_to: mapTo }];
}

function buildPayload(data) {
  const url = new URL(location.href);
  const utm = (key) => url.searchParams.get('utm_' + key) || '';

  const fields = [
    customField('field_field_1796371314310_hvb9n', 'Name', 'text', data.name, 'first_name'),
    customField('field_field_1796371314690_6rs85', 'Email Address', 'email', data.email, 'email'),
    customField('field_field_1796371315040_snxgx', 'Phone Number', 'phone', data.phone, 'phone_number'),
    customField('field_field_1796371326390_eibuh', 'State', 'text', data.state, 'state'),
    customField('field_field_1796371326825_7enmd', 'City', 'text', data.city, 'city'),
    customField('field_field_1796371329773_nxcx2', 'Class Applying For', 'select', data.class, 'class'),
  ];

  return {
    form_id: FORM_ID,
    first_name: data.name,
    last_name: '',
    email: data.email,
    phone: data.phone.replace(/\D/g, ''),
    utm_source: utm('source'),
    utm_medium: utm('medium'),
    utm_campaign: utm('campaign'),
    landing_url: location.href,
    referrer_url: document.referrer || '',
    custom_fields: Object.fromEntries(fields),
  };
}

/* ---------- submit ---------- */
form.addEventListener('submit', async (e) => {
  e.preventDefault();

  const controls = ['name', 'email', 'phone', 'state', 'city', 'class'].map((n) => form.elements[n]);
  const allValid = controls.map(validateField).every(Boolean);
  if (!allValid) {
    out.textContent = 'Please fix the highlighted fields.';
    controls.find((el) => el.classList.contains('is-invalid'))?.focus();
    return;
  }

  const data = Object.fromEntries(new FormData(form).entries());
  const btn = form.querySelector('[type=submit]');
  const btnLabel = btn.innerHTML;
  btn.disabled = true;
  btn.textContent = 'Submitting…';
  out.textContent = '';

  try {
    const res = await fetch(ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Api-Key': API_KEY,
      },
      body: JSON.stringify(buildPayload(data)),
    });

    if (!res.ok) console.error('Lead submit failed: HTTP ' + res.status);
  } catch (err) {
    // Network/CORS error ho sakta hai — lead bhejne ki koshish ho chuki hai,
    // user ko thank-you page par le jaate hain (main page jaisa hi flow)
    console.error('Lead submit failed:', err);
  } finally {
    // Main (root) thank-you page par redirect — boarding ka alag page nahi
    const params = new URLSearchParams({
      name: data.name.trim(),
      email: data.email.trim(),
      phone: data.phone.trim(),
      class: data.class.trim(),
      state: data.state.trim(),
      city: data.city.trim(),
    });
    window.location.href = '../thank-you?' + params.toString();
  }
});
