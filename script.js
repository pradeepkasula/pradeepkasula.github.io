const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

$('#year').textContent = new Date().getFullYear();

/* theme */
const root = document.documentElement;
/* light/dark and palette are applied before paint by the inline script in <head> */
const palette = $('#palette');
palette.value = root.dataset.palette === 'legacy' ? 'legacy' : 'purple';
palette.addEventListener('change', () => {
  root.dataset.palette = palette.value;
  try { localStorage.setItem('palette', palette.value); } catch (e) {}
});
$('#theme').addEventListener('click', () => {
  const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
  root.dataset.theme = next;
  try { localStorage.setItem('theme', next); } catch (e) {}
});

/* scroll progress, back-to-top */
const bar = $('#progress'), toTop = $('#toTop');
function onScroll() {
  const h = document.documentElement;
  const max = h.scrollHeight - h.clientHeight;
  bar.style.width = (max > 0 ? (h.scrollTop / max) * 100 : 0) + '%';
  toTop.classList.toggle('show', h.scrollTop > 600);
}
addEventListener('scroll', onScroll, { passive: true });
onScroll();
toTop.addEventListener('click', () => scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }));

/* reveal on scroll + count-up stats */
function countUp(el) {
  const target = +el.dataset.count, suffix = el.dataset.suffix || '';
  if (reduce) { el.textContent = target + suffix; return; }
  const t0 = performance.now(), dur = 1200;
  (function tick(t) {
    const p = Math.min((t - t0) / dur, 1);
    el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3))) + suffix;
    if (p < 1) requestAnimationFrame(tick);
  })(t0);
}
const io = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('in');
    $$('[data-count]', e.target).forEach(countUp);
    io.unobserve(e.target);
  });
}, { threshold: 0.12 });
$$('.reveal').forEach(el => io.observe(el));

/* active nav link */
const links = $$('#menu a');
const spy = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      const h = document.documentElement;
      if (h.scrollHeight - h.clientHeight - h.scrollTop < 8) return;
      setActive(e.target.id);
    }
  });
}, { rootMargin: '-45% 0px -50% 0px' });
$$('main section[id]').forEach(s => spy.observe(s));

/* near the page bottom, the short last section (Contact) never reaches the observer band: force it active */
function setActive(id) {
  links.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + id));
  const on = links.find(a => a.classList.contains('active'));
  if (on) { const m = on.parentElement; if (m.scrollWidth > m.clientWidth) m.scrollTo({ left: on.offsetLeft - 16, behavior: 'smooth' }); }
}
addEventListener('scroll', () => {
  const h = document.documentElement;
  if (h.scrollHeight - h.clientHeight - h.scrollTop < 8) setActive('contact');
}, { passive: true });

/* skill filters */
$$('.filters button').forEach(btn => btn.addEventListener('click', () => {
  $$('.filters button').forEach(b => b.classList.toggle('on', b === btn));
  const f = btn.dataset.f;
  $$('#skillList li').forEach(li => li.classList.toggle('hide', f !== 'all' && li.dataset.c !== f));
}));

/* hide broken logo images, falling back to a neutral dot */
$$('img.ic').forEach(img => img.addEventListener('error', () => {
  const s = document.createElement('span');
  s.className = 'ic txt';
  s.textContent = (img.parentElement.textContent.trim()[0] || '•').toUpperCase();
  img.replaceWith(s);
}));

/* rotating tagline */
const phrases = ['scalable distributed systems', 'Java and Spring Boot microservices', 'React front ends at scale', 'AI agents and Gen AI tooling', 'cloud-native platforms on AWS'];
const rot = $('#rotate');
if (!reduce) {
  let i = 0;
  setInterval(() => {
    rot.style.opacity = 0;
    setTimeout(() => { i = (i + 1) % phrases.length; rot.textContent = phrases[i]; rot.style.opacity = 1; }, 300);
  }, 3000);
}

/* copy email */
$('#copy').addEventListener('click', async () => {
  const label = $('#copyLabel');
  try {
    await navigator.clipboard.writeText('Pradeep.Kasula@gmail.com');
    label.textContent = 'Copied!';
  } catch (e) {
    label.textContent = 'Press Ctrl+C';
  }
  setTimeout(() => (label.textContent = 'Copy email'), 1800);
});
