/* Anatolia Media Network — Interactive Cinema Engine */
document.addEventListener('DOMContentLoaded', () => {
  /* 1. Mobile Navigation Drawer */
  const toggle = document.querySelector('.nav-toggle');
  const navLinks = document.querySelector('.nav-links');
  if (toggle && navLinks) {
    toggle.addEventListener('click', () => {
      const open = navLinks.classList.toggle('open');
      toggle.setAttribute('aria-expanded', String(open));
    });
  }

  /* 2. Reading Progress Bar */
  const progressBar = document.querySelector('.read-progress');
  if (progressBar) {
    const updateProgress = () => {
      const docH = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docH > 0 ? Math.min(100, Math.max(0, (window.scrollY / docH) * 100)) : 0;
      progressBar.style.width = pct + '%';
    };
    window.addEventListener('scroll', updateProgress, { passive: true });
    updateProgress();
  }

  /* 3. Scroll Reveal Animations */
  const reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && reveals.length) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add('in');
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -30px 0px' });
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('in'));
  }

  /* 4. Full-Bleed Cinema Hero Showcase Switcher */
  const hero = document.querySelector('[data-hero-showcase]');
  if (hero) {
    const bgs = hero.querySelectorAll('.hero-slide-bg');
    const rails = hero.querySelectorAll('.rail-item');
    const eyebrow = hero.querySelector('[data-hero-eyebrow]');
    const title = hero.querySelector('[data-hero-title]');
    const desc = hero.querySelector('[data-hero-desc]');
    const meta = hero.querySelector('[data-hero-meta]');
    const watchBtn = hero.querySelector('[data-hero-watch]');
    const hubBtn = hero.querySelector('[data-hero-hub]');
    let current = 0;
    let timer = null;

    const activate = (idx) => {
      const item = rails[idx];
      if (!item) return;
      current = idx;
      bgs.forEach((b, i) => b.classList.toggle('active', i === idx));
      rails.forEach((r, i) => r.classList.toggle('active', i === idx));
      const theme = item.dataset.theme || 'gold';
      if (eyebrow) {
        eyebrow.className = 'eyebrow' + (theme === 'gold' ? '' : ' ' + theme);
        eyebrow.innerHTML = '<span class="live-dot"></span>' + (item.dataset.eyebrow || '');
      }
      if (title) title.textContent = item.dataset.title || '';
      if (desc) desc.textContent = item.dataset.desc || '';
      if (meta) meta.textContent = item.dataset.meta || '';
      if (watchBtn) {
        watchBtn.dataset.ytId = item.dataset.slideYt || '';
        watchBtn.dataset.ytTitle = item.dataset.title || '';
        watchBtn.className = 'btn ' + (theme === 'crimson' ? 'btn-crimson' : theme === 'emerald' ? 'btn-emerald' : 'btn-gold');
      }
      if (hubBtn) {
        hubBtn.href = item.dataset.hub || '#';
        hubBtn.textContent = item.dataset.hubLabel || 'Kanala Git';
      }
    };

    rails.forEach((r, idx) => {
      r.addEventListener('click', () => {
        activate(idx);
        if (timer) clearInterval(timer);
        timer = setInterval(() => activate((current + 1) % rails.length), 8500);
      });
    });
    timer = setInterval(() => activate((current + 1) % rails.length), 8500);
  }

  /* 5. Category Filter Tabs (Watch Catalog) */
  document.querySelectorAll('[data-filter-group]').forEach((group) => {
    const targetId = group.dataset.filterGroup;
    const grid = document.getElementById(targetId);
    if (!grid) return;
    const tabs = group.querySelectorAll('.filter-tab');
    const cards = grid.querySelectorAll('[data-channel]');
    tabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        const f = tab.dataset.filter;
        tabs.forEach((t) => t.classList.toggle('active', t === tab));
        cards.forEach((c) => {
          c.style.display = (f === 'all' || c.dataset.channel === f) ? '' : 'none';
        });
      });
    });
  });

  /* 6. Instant Cinema Video Modal & Wallpaper Lightbox */
  const videoModal = document.getElementById('videoModal');
  const videoFrame = document.getElementById('videoModalFrame');
  const videoTitle = document.getElementById('videoModalTitle');
  const closeVideo = () => {
    if (!videoModal) return;
    videoModal.classList.remove('open');
    if (videoFrame) videoFrame.src = '';
  };
  document.querySelectorAll('[data-yt-id]').forEach((el) => {
    el.addEventListener('click', (ev) => {
      const ytId = el.dataset.ytId;
      if (!ytId || !videoModal || !videoFrame) return;
      ev.preventDefault();
      if (videoTitle) videoTitle.textContent = el.dataset.ytTitle || 'Video Player';
      videoFrame.src = 'https://www.youtube.com/embed/' + encodeURIComponent(ytId) + '?autoplay=1&rel=0';
      videoModal.classList.add('open');
    });
  });
  if (videoModal) {
    videoModal.addEventListener('click', (e) => {
      if (e.target === videoModal || e.target.closest('.modal-close')) closeVideo();
    });
  }

  const imgModal = document.getElementById('imgModal');
  const imgEl = document.getElementById('imgModalSrc');
  const imgTitle = document.getElementById('imgModalTitle');
  const imgDl = document.getElementById('imgModalDownload');
  document.querySelectorAll('[data-lightbox-src]').forEach((el) => {
    el.addEventListener('click', () => {
      if (!imgModal || !imgEl) return;
      imgEl.src = el.dataset.lightboxSrc;
      if (imgTitle) imgTitle.textContent = el.dataset.lightboxTitle || 'HD Wallpaper';
      if (imgDl) {
        imgDl.href = el.dataset.lightboxSrc;
        imgDl.download = el.dataset.lightboxFile || 'wallpaper.jpg';
      }
      imgModal.classList.add('open');
    });
  });
  if (imgModal) {
    imgModal.addEventListener('click', (e) => {
      if (e.target === imgModal || e.target.closest('.modal-close')) imgModal.classList.remove('open');
    });
  }
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeVideo();
      if (imgModal) imgModal.classList.remove('open');
    }
  });

  /* 6b. Inline Click-to-Play YouTube Facades (Instant 16:9 Paint + Zero Flaky Iframes) */
  document.querySelectorAll('.yt-facade[data-embed-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.embedId;
      const title = btn.dataset.embedTitle || 'YouTube Video';
      if (!id) return;
      const iframe = document.createElement('iframe');
      iframe.src = 'https://www.youtube.com/embed/' + encodeURIComponent(id) + '?autoplay=1&rel=0';
      iframe.title = title;
      iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture';
      iframe.allowFullscreen = true;
      btn.replaceWith(iframe);
    });
  });

  /* 7. Multi-Question Scored Quizzes */
  document.querySelectorAll('[data-quiz]').forEach((box) => {
    const res = box.querySelector('.quiz-result');
    box.querySelectorAll('.quiz-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (box.dataset.answered === '1') return;
        box.dataset.answered = '1';
        const ok = btn.dataset.correct === '1';
        box.querySelectorAll('.quiz-btn').forEach((b) => {
          b.disabled = true;
          if (b.dataset.correct === '1') b.classList.add('correct');
        });
        if (!ok) btn.classList.add('wrong');
        if (res) res.textContent = btn.dataset.msg || (ok ? 'Doğru!' : 'Yanlış cevap.');
      });
    });
  });

  /* 8. Polls with Dynamic Percentage Feedback */
  document.querySelectorAll('[data-poll]').forEach((box) => {
    const key = 'amn_poll_' + box.dataset.poll;
    const res = box.querySelector('.quiz-result');
    const applyVote = (choice) => {
      box.classList.add('voted');
      box.querySelectorAll('.quiz-btn').forEach((b) => {
        b.classList.toggle('correct', (b.dataset.choice || '') === choice);
      });
      if (res) res.textContent = 'Oyun kaydedildi: ' + choice + ' — YouTube yorumlarında tartışmaya katıl!';
    };
    const saved = localStorage.getItem(key);
    if (saved) applyVote(saved);
    box.querySelectorAll('.quiz-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const choice = btn.dataset.choice || btn.textContent.trim();
        localStorage.setItem(key, choice);
        applyVote(choice);
      });
    });
  });

  /* 9. Gol Kutusu Interactive IFAB VAR Simulator */
  const varSim = document.querySelector('[data-var-sim]');
  if (varSim) {
    const tabs = varSim.querySelectorAll('.var-tab');
    const cases = varSim.querySelectorAll('.var-case');
    tabs.forEach((tab, idx) => {
      tab.addEventListener('click', () => {
        tabs.forEach((t, i) => t.classList.toggle('active', i === idx));
        cases.forEach((c, i) => c.classList.toggle('active', i === idx));
      });
    });
    cases.forEach((c) => {
      const verdict = c.querySelector('.var-verdict');
      c.querySelectorAll('.quiz-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          c.querySelectorAll('.quiz-btn').forEach((b) => {
            b.classList.remove('correct', 'wrong');
            if (b.dataset.correct === '1') b.classList.add('correct');
          });
          if (btn.dataset.correct !== '1') btn.classList.add('wrong');
          if (verdict) verdict.classList.add('show');
        });
      });
    });
  }
});
