// ==========================================================
// Mariakani Municipality — shared site behaviour
// ==========================================================
document.addEventListener('DOMContentLoaded', () => {

  /* ---- Sticky header shadow ---- */
  const header = document.querySelector('.site-header');
  const onScroll = () => {
    if (header) header.classList.toggle('scrolled', window.scrollY > 8);
    const fabTop = document.querySelector('.fab-top');
    if (fabTop) fabTop.classList.toggle('show', window.scrollY > 500);
  };
  document.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---- Mobile drawer ---- */
  const drawer = document.querySelector('.mobile-drawer');
  document.querySelectorAll('[data-drawer-open]').forEach(btn =>
    btn.addEventListener('click', () => drawer && drawer.classList.add('open')));
  document.querySelectorAll('[data-drawer-close]').forEach(btn =>
    btn.addEventListener('click', () => drawer && drawer.classList.remove('open')));

  /* ---- Back to top ---- */
  const topBtn = document.querySelector('.fab-top');
  if (topBtn) topBtn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

  /* ---- Dark mode ---- */
  const darkToggle = document.querySelectorAll('[data-dark-toggle]');
  const applyDark = (on) => {
    document.documentElement.classList.toggle('dark', on);
    localStorage.setItem('mkn-dark', on ? '1' : '0');
  };
  if (localStorage.getItem('mkn-dark') === '1') applyDark(true);
  darkToggle.forEach(btn => btn.addEventListener('click', () => {
    applyDark(!document.documentElement.classList.contains('dark'));
  }));

  /* ---- Accessibility: text size ---- */
  const textToggle = document.querySelectorAll('[data-text-toggle]');
  if (localStorage.getItem('mkn-largetext') === '1') document.body.classList.add('large-text');
  textToggle.forEach(btn => btn.addEventListener('click', () => {
    document.body.classList.toggle('large-text');
    localStorage.setItem('mkn-largetext', document.body.classList.contains('large-text') ? '1' : '0');
  }));

  /* ---- Scroll reveal ---- */
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && revealEls.length) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.15 });
    revealEls.forEach(el => io.observe(el));
  } else {
    revealEls.forEach(el => el.classList.add('in'));
  }

  /* ---- Animated counters ---- */
  const counters = document.querySelectorAll('[data-count]');
  if (counters.length) {
    const animateCounter = (el) => {
      const target = parseFloat(el.getAttribute('data-count'));
      const decimals = (el.getAttribute('data-count').split('.')[1] || '').length;
      const duration = 1600;
      const start = performance.now();
      const step = (now) => {
        const p = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - p, 3);
        el.textContent = (target * eased).toFixed(decimals).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };
    if ('IntersectionObserver' in window) {
      const co = new IntersectionObserver((entries) => {
        entries.forEach(e => { if (e.isIntersecting) { animateCounter(e.target); co.unobserve(e.target); } });
      }, { threshold: 0.4 });
      counters.forEach(el => co.observe(el));
    } else {
      counters.forEach(animateCounter);
    }
  }

  /* ---- Accordion ---- */
  document.querySelectorAll('.accordion-head').forEach(head => {
    head.addEventListener('click', () => {
      const item = head.closest('.accordion-item');
      const body = item.querySelector('.accordion-body');
      const wasOpen = item.classList.contains('open');
      item.parentElement.querySelectorAll('.accordion-item.open').forEach(other => {
        if (other !== item && other.dataset.exclusive !== 'false') {
          other.classList.remove('open');
          other.querySelector('.accordion-body').style.maxHeight = null;
        }
      });
      item.classList.toggle('open', !wasOpen);
      body.style.maxHeight = !wasOpen ? body.scrollHeight + 'px' : null;
    });
  });

  /* ---- Filter tabs (projects / news / services) ---- */
  document.querySelectorAll('[data-filter-group]').forEach(group => {
    const targetSelector = group.getAttribute('data-filter-group');
    const items = document.querySelectorAll(targetSelector);
    group.querySelectorAll('.filter-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        group.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const val = btn.getAttribute('data-filter');
        items.forEach(item => {
          const show = val === 'all' || item.getAttribute('data-category') === val;
          item.style.display = show ? '' : 'none';
        });
      });
    });
  });

  /* ---- Simple client-side search (news page) ---- */
  const searchInput = document.querySelector('[data-search-input]');
  if (searchInput) {
    const targetSelector = searchInput.getAttribute('data-search-input');
    searchInput.addEventListener('input', () => {
      const q = searchInput.value.trim().toLowerCase();
      document.querySelectorAll(targetSelector).forEach(card => {
        const text = card.textContent.toLowerCase();
        card.style.display = text.includes(q) ? '' : 'none';
      });
    });
  }

  /* ---- Newsletter / contact form stub ---- */
  document.querySelectorAll('[data-stub-form]').forEach(form => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const note = form.querySelector('[data-form-note]');
      if (note) { note.textContent = 'Thank you — this demo form is not yet connected to a backend.'; note.style.display = 'block'; }
      form.reset();
    });
  });

  /* ---- Project detail expand ---- */
  document.querySelectorAll('[data-project-toggle]').forEach(btn => {
    btn.addEventListener('click', () => {
      const card = btn.closest('.project-card');
      card.classList.toggle('expanded');
      const detail = card.querySelector('.project-detail');
      detail.style.maxHeight = card.classList.contains('expanded') ? detail.scrollHeight + 'px' : null;
      btn.textContent = card.classList.contains('expanded') ? 'Show less' : 'View details';
    });
  });

  /* ---- Slideshow ---- */
  document.querySelectorAll('.slideshow').forEach(ss => {
    const slides = Array.from(ss.querySelectorAll('.slide'));
    const dotsWrap = ss.querySelector('.slide-dots');
    if (!slides.length) return;
    let idx = slides.findIndex(s => s.classList.contains('active'));
    if (idx < 0) idx = 0;
    let timer;

    slides.forEach((s, i) => {
      if (dotsWrap) {
        const dot = document.createElement('button');
        dot.className = 'slide-dot' + (i === idx ? ' active' : '');
        dot.setAttribute('aria-label', 'Go to slide ' + (i + 1));
        dot.addEventListener('click', () => go(i));
        dotsWrap.appendChild(dot);
      }
    });
    const dots = dotsWrap ? Array.from(dotsWrap.children) : [];

    function show(i) {
      slides.forEach((s, n) => s.classList.toggle('active', n === i));
      dots.forEach((d, n) => d.classList.toggle('active', n === i));
      idx = i;
    }
    function go(i) { show((i + slides.length) % slides.length); restart(); }
    function next() { go(idx + 1); }
    function prev() { go(idx - 1); }
    function restart() { clearInterval(timer); timer = setInterval(next, 5000); }

    const nextBtn = ss.querySelector('.slide-next');
    const prevBtn = ss.querySelector('.slide-prev');
    if (nextBtn) nextBtn.addEventListener('click', next);
    if (prevBtn) prevBtn.addEventListener('click', prev);
    ss.addEventListener('mouseenter', () => clearInterval(timer));
    ss.addEventListener('mouseleave', restart);

    restart();
  });

});
