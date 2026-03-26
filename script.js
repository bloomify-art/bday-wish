/* =========================================================
   Birthday Page — script.js
   Handles: particles, surprise button, music toggle
   ========================================================= */

/* ── PARTICLE SYSTEM ── */
(function () {
  const canvas = document.getElementById('particles');
  const ctx    = canvas.getContext('2d');

  const COLORS = ['#e8a0a0', '#f0d89a', '#c9b8e8', '#f5c6a0', '#d4a8c7'];

  let W, H, particles = [];

  function resize() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }

  function random(min, max) {
    return min + Math.random() * (max - min);
  }

  function createParticle() {
    return {
      x:     random(0, W),
      y:     random(H + 20, H + 80),        // start below screen
      r:     random(2, 5),
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      vx:    random(-0.4, 0.4),
      vy:    random(-0.5, -1.2),
      alpha: random(0.3, 0.75),
      life:  0,
      maxLife: random(200, 380),
    };
  }

  function initParticles() {
    particles = Array.from({ length: 55 }, () => {
      const p = createParticle();
      p.y = random(0, H);   // scatter initial positions across full screen
      p.life = random(0, p.maxLife);
      return p;
    });
  }

  function tick() {
    ctx.clearRect(0, 0, W, H);

    particles.forEach((p, i) => {
      p.x   += p.vx;
      p.y   += p.vy;
      p.life++;

      // Fade in / fade out
      const progress = p.life / p.maxLife;
      const alpha = progress < 0.2
        ? (progress / 0.2) * p.alpha
        : progress > 0.8
          ? ((1 - progress) / 0.2) * p.alpha
          : p.alpha;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = hexToRgba(p.color, alpha);
      ctx.fill();

      // Reset when life ends or flies off screen
      if (p.life >= p.maxLife || p.y < -20 || p.x < -20 || p.x > W + 20) {
        particles[i] = createParticle();
      }
    });

    requestAnimationFrame(tick);
  }

  function hexToRgba(hex, alpha) {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return `rgba(${r},${g},${b},${alpha})`;
  }

  window.addEventListener('resize', () => { resize(); initParticles(); });
  resize();
  initParticles();
  tick();
})();


/* ── SURPRISE BUTTON ── */
(function () {
  const btn = document.getElementById('surpriseBtn');
  const box = document.getElementById('surpriseBox');

  let open = false;

  btn.addEventListener('click', () => {
    open = !open;
    box.classList.toggle('open', open);
    box.setAttribute('aria-hidden', String(!open));
    btn.setAttribute('aria-expanded', String(open));
    btn.querySelector('span.btn-icon').textContent = open ? '🎉' : '🎁';
    btn.childNodes[1].textContent = open ? ' Hide Surprise' : ' Click for a Surprise';
  });
})();


/* ── MUSIC TOGGLE ── */
(function () {
  const btn   = document.getElementById('musicBtn');
  const icon  = document.getElementById('musicIcon');
  const audio = document.getElementById('bgMusic');

  let playing = false;

  btn.addEventListener('click', async () => {
    if (!audio.src || audio.src === window.location.href) {
      // No audio source — show a gentle toast instead
      showToast('🎵 Add an .mp3 to <audio id="bgMusic"> to enable music!');
      return;
    }

    if (playing) {
      audio.pause();
      playing = false;
      btn.classList.remove('playing');
      icon.textContent = '♪';
    } else {
      try {
        await audio.play();
        playing = true;
        btn.classList.add('playing');
        icon.textContent = '■';
      } catch {
        showToast('🎵 Could not play audio. Add a valid .mp3 source.');
      }
    }
  });

  function showToast(msg) {
    // Remove existing toast
    document.querySelectorAll('.toast').forEach(t => t.remove());

    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = msg;
    toast.style.cssText = `
      position: fixed;
      bottom: 32px;
      left: 50%;
      transform: translateX(-50%) translateY(16px);
      background: rgba(60, 40, 25, 0.88);
      color: #fdf6ee;
      font-family: 'Poppins', sans-serif;
      font-size: 0.82rem;
      padding: 12px 22px;
      border-radius: 100px;
      backdrop-filter: blur(10px);
      white-space: nowrap;
      z-index: 9999;
      opacity: 0;
      transition: opacity 0.3s ease, transform 0.3s ease;
      pointer-events: none;
    `;
    document.body.appendChild(toast);

    // Animate in
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        toast.style.opacity = '1';
        toast.style.transform = 'translateX(-50%) translateY(0)';
      });
    });

    // Animate out
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateX(-50%) translateY(10px)';
      setTimeout(() => toast.remove(), 350);
    }, 3200);
  }
})();