/* Polished interactions:
 - header scroll style + active links
 - mobile menu open/close
 - typewriter subtitle
 - reveal animations (IntersectionObserver)
 - mouse parallax for mockup + blob morph (simple)
*/

// DOM refs
const header = document.getElementById('siteHeader');
const navLinks = document.querySelectorAll('.nav-link');
const sections = document.querySelectorAll('section[id]');
const burger = document.getElementById('burger');
const mobileMenu = document.getElementById('mobileMenu');
const mobileLinks = document.querySelectorAll('.mobile-link');
const year = document.getElementById('year');

year && (year.textContent = new Date().getFullYear());

// 1) Header scroll effect
const SCROLL = 56;
window.addEventListener('scroll', () => {
  if (window.scrollY > SCROLL) header.classList.add('scrolled');
  else header.classList.remove('scrolled');
}, {passive:true});

// 2) Mobile menu toggle
burger.addEventListener('click', () => {
  const open = burger.getAttribute('aria-expanded') === 'true';
  burger.setAttribute('aria-expanded', String(!open));
  mobileMenu.setAttribute('aria-hidden', String(open));
  mobileMenu.classList.toggle('hidden');
  // simple body lock
  document.body.style.overflow = open ? '' : 'hidden';
});

// close mobile on link click
mobileLinks.forEach(a => a.addEventListener('click', () => {
  burger.setAttribute('aria-expanded','false');
  mobileMenu.setAttribute('aria-hidden','true');
  mobileMenu.classList.add('hidden');
  document.body.style.overflow = '';
}));

// close mobile on ESC
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    burger.setAttribute('aria-expanded','false');
    mobileMenu.setAttribute('aria-hidden','true');
    mobileMenu.classList.add('hidden');
    document.body.style.overflow = '';
  }
});

// 3) Smooth scroll with offset
function headerOffset(){ return header.getBoundingClientRect().height + 8; }
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', (e) => {
    const href = a.getAttribute('href');
    if (!href || href === '#') return;
    const target = document.querySelector(href);
    if (!target) return;
    e.preventDefault();
    const top = target.getBoundingClientRect().top + window.scrollY - headerOffset();
    window.scrollTo({top, behavior:'smooth'});
  });
});

// 4) Active nav link on section intersect
const secObserver = new IntersectionObserver((entries) => {
  entries.forEach(en => {
    if (en.isIntersecting) {
      const id = en.target.id;
      document.querySelectorAll('.nav-link').forEach(a => a.classList.toggle('active', a.getAttribute('href') === `#${id}`));
      document.querySelectorAll('.mobile-link').forEach(a => a.classList.toggle('active', a.getAttribute('href') === `#${id}`));
    }
  });
}, {root:null, rootMargin: '-40% 0px -40% 0px', threshold: 0});
sections.forEach(s => secObserver.observe(s));

// 5) Reveal animations (staggered)
const revealElems = document.querySelectorAll('.reveal');
const revealObs = new IntersectionObserver((entries,obs) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      obs.unobserve(entry.target);
    }
  });
}, {root:null, rootMargin:'0px 0px -10% 0px', threshold: 0.12});
revealElems.forEach(el => revealObs.observe(el));

// 6) Typewriter subtitle (cycles phrases)
const typeEl = document.getElementById('typewriter');
const phrases = ['Fast. Lightweight. Beautiful.', 'Animations that feel natural.', 'Accessible by design.'];
let ti = 0, ci = 0, typing = true;
function tick(){
  const phrase = phrases[ti];
  if (typing) {
    ci++;
    typeEl.textContent = phrase.slice(0,ci);
    if (ci === phrase.length) { typing = false; setTimeout(tick,1200); return; }
  } else {
    ci--;
    typeEl.textContent = phrase.slice(0,ci);
    if (ci === 0) { typing = true; ti = (ti+1) % phrases.length; setTimeout(tick,240); return; }
  }
  setTimeout(tick, typing ? 60 : 30);
}
if (typeEl) tick();

// 7) Simple mouse-parallax for mockup
const mock = document.getElementById('mockup');
if (mock) {
  mock.addEventListener('mousemove', (e) => {
    const r = mock.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    mock.style.transform = `perspective(900px) rotateX(${ -py * 6 }deg) rotateY(${ px * 10 }deg) translateZ(0)`;
    mock.classList.add('tilt');
  });
  mock.addEventListener('mouseleave', () => {
    mock.style.transform = '';
    mock.classList.remove('tilt');
  });
}

// 8) gentle blob morph (subtle)
const blob = document.getElementById('blobPath');
if (blob) {
  let t = 0;
  function morph(){
    t += 0.008;
    const scale = 1 + Math.sin(t) * 0.06;
    blob.setAttribute('transform', `scale(${scale}) translate(${Math.sin(t*1.2)*6}, ${Math.cos(t*1.3)*8})`);
    requestAnimationFrame(morph);
  }
  requestAnimationFrame(morph);
}

// reduce motion respect — stop animations if user prefers reduced
const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
if (mq.matches) {
  // disable long-running effects
  document.querySelectorAll('.mockup, .blob').forEach(n => n && (n.style.transition = 'none'));
}
