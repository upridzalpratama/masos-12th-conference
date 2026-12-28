const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Entrance animations. The attribute is removed afterwards so hover transforms work again.
const entrance = new IntersectionObserver((entries) => {
  for (const { isIntersecting, target } of entries) {
    if (!isIntersecting) continue;
    entrance.unobserve(target);
    target.style.animationDelay = `${target.dataset.delay || 0}ms`;
    target.classList.add('is-in');
    target.addEventListener('animationend', (e) => {
      if (e.target === target) target.removeAttribute('data-animate');
    });
  }
});
document.querySelectorAll('[data-animate]').forEach((el) => entrance.observe(el));

// Hero background parallax
const heroBg = document.querySelector('.hero-bg');
if (!reducedMotion) {
  addEventListener('scroll', () => {
    if (scrollY < innerHeight * 1.5) heroBg.style.transform = `translateY(${scrollY * 0.12}px)`;
  }, { passive: true });
}

// Countdown
const countdown = document.querySelector('.countdown');
const due = new Date(countdown.dataset.due).getTime();
const digits = Object.fromEntries([...countdown.querySelectorAll('[data-unit]')].map((el) => [el.dataset.unit, el]));
const tick = () => {
  const left = Math.floor((due - Date.now()) / 1000);
  if (left <= 0) {
    clearInterval(timer);
    countdown.classList.add('is-expired');
    countdown.textContent = countdown.dataset.expired;
    return;
  }
  const values = { days: Math.floor(left / 86400), hours: Math.floor(left / 3600) % 24, minutes: Math.floor(left / 60) % 60, seconds: left % 60 };
  for (const unit in values) digits[unit].textContent = String(values[unit]).padStart(2, '0');
};
const timer = setInterval(tick, 1000);
tick();

// Tabs (stacked as an accordion on mobile)
document.querySelectorAll('.tabs').forEach((tabs) => {
  const buttons = [...tabs.querySelectorAll('.tab')];
  buttons.forEach((button) => button.addEventListener('click', () => {
    buttons.forEach((b) => {
      b.setAttribute('aria-expanded', b === button);
      document.getElementById(b.getAttribute('aria-controls')).hidden = b !== button;
    });
  }));
});

// Carousels
document.querySelectorAll('.carousel').forEach((carousel) => {
  const track = carousel.querySelector('.carousel-track');
  const slides = [...track.children];
  const dots = carousel.querySelector('.carousel-dots');
  const step = () => slides[1].offsetLeft - slides[0].offsetLeft;
  const last = () => Math.round((track.scrollWidth - track.clientWidth) / step());
  const current = () => Math.round(track.scrollLeft / step());
  const go = (i) => {
    const target = i > last() ? 0 : i < 0 ? last() : i;
    track.scrollTo({ left: target * step(), behavior: reducedMotion ? 'auto' : 'smooth' });
  };
  const mark = () => [...dots.children].forEach((dot, i) => dot.setAttribute('aria-current', i === current()));
  const buildDots = () => {
    if (dots.children.length === last() + 1) return;
    dots.replaceChildren(...Array.from({ length: last() + 1 }, (_, i) => {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.setAttribute('aria-label', `Go to slide ${i + 1}`);
      dot.addEventListener('click', () => go(i));
      return dot;
    }));
    mark();
  };

  buildDots();
  addEventListener('resize', buildDots);
  track.addEventListener('scroll', mark, { passive: true });
  carousel.querySelector('.prev')?.addEventListener('click', () => go(current() - 1));
  carousel.querySelector('.next')?.addEventListener('click', () => go(current() + 1));

  if (carousel.dataset.autoplay && !reducedMotion) {
    setInterval(() => {
      if (!document.hidden && !carousel.matches(':hover, :focus-within')) go(current() + 1);
    }, Number(carousel.dataset.autoplay));
  }
});

// Lightbox
const lightbox = document.querySelector('.lightbox');
document.querySelectorAll('[data-lightbox]').forEach((link) => link.addEventListener('click', (e) => {
  e.preventDefault();
  const img = lightbox.querySelector('img');
  img.src = link.href;
  img.alt = link.querySelector('img').alt;
  lightbox.showModal();
}));
lightbox.addEventListener('click', (e) => {
  if (e.target.tagName !== 'IMG') lightbox.close();
});

// Contact form: this site has no backend, so the message opens in the visitor's email app.
const form = document.getElementById('contact-form');
form.addEventListener('submit', (e) => {
  e.preventDefault();
  const { name, email, message } = Object.fromEntries(new FormData(form));
  const subject = encodeURIComponent(`12th MASOS inquiry${name ? ` from ${name}` : ''}`);
  const body = encodeURIComponent(`${message}\n\n${name}\n${email}`);
  location.href = `mailto:${form.dataset.mailto}?subject=${subject}&body=${body}`;
  form.querySelector('.form-status').textContent = `Your email app should open. If it does not, write to ${form.dataset.mailto}.`;
});

// Navigation
const nav = document.getElementById('site-nav');
const navToggle = document.querySelector('.nav-toggle');
const setNav = (open) => {
  nav.classList.toggle('is-open', open);
  navToggle.setAttribute('aria-expanded', open);
};
navToggle.addEventListener('click', () => setNav(!nav.classList.contains('is-open')));
nav.addEventListener('click', (e) => {
  if (e.target.closest('a')) setNav(false);
});
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape' || !nav.classList.contains('is-open')) return;
  setNav(false);
  navToggle.focus();
});

const navLinks = [...nav.querySelectorAll('a')];
const activeSection = new IntersectionObserver((entries) => {
  for (const { isIntersecting, target } of entries) {
    const link = navLinks.find((a) => a.hash === `#${target.id}`);
    if (isIntersecting) link.setAttribute('aria-current', 'true');
    else link.removeAttribute('aria-current');
  }
}, { rootMargin: '-40% 0px -60% 0px' });
navLinks.forEach((a) => activeSection.observe(document.querySelector(a.hash)));
