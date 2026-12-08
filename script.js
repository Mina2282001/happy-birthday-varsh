'use strict';

document.addEventListener('DOMContentLoaded', () => {

  // =========================
  // REVEAL ANIMATIONS (runs first, so content never stays hidden)
  // =========================
  const revealAll = () =>
    document.querySelectorAll('[data-aos]').forEach(el => el.classList.add('aos-init', 'aos-animate'));

  try {
    if (typeof AOS !== 'undefined') AOS.init({ duration: 600, once: true, disable: 'phone' });
    else revealAll();
  } catch (err) {
    revealAll();
  }

  // =========================
  // DIYA GATE (tap to light, then the page opens)
  // =========================
  const gate = document.getElementById('diya-gate');
  const diyaBtn = document.getElementById('diyaBtn');
  const cake = document.getElementById('cake');

  if (gate && diyaBtn) {
    gate.style.animation = 'none'; // script is running, cancel the CSS failsafe
    document.body.style.overflow = 'hidden';
    if (cake && cake.pauseAnimations) { cake.pauseAnimations(); cake.setCurrentTime(0); }

    diyaBtn.addEventListener('click', () => {
      if (gate.classList.contains('lit')) return;
      gate.classList.add('lit');

      const song = document.getElementById('loveSong');
      if (song) song.play().catch(() => {});

      setTimeout(() => {
        gate.classList.add('open');
        document.body.classList.remove('gated');
        document.body.style.overflow = '';
        window.scrollTo(0, 0);
        if (cake && cake.unpauseAnimations) { cake.setCurrentTime(0); cake.unpauseAnimations(); }
        setTimeout(() => gate.remove(), 1000);
      }, 1800);
    });
  } else {
    document.body.classList.remove('gated');
  }

  // Safety net: if something on screen is still hidden after 2.5s, show everything
  setTimeout(() => {
    const stuck = [...document.querySelectorAll('[data-aos]:not(.aos-animate)')]
      .some(el => el.getBoundingClientRect().top < window.innerHeight);
    if (stuck) revealAll();
  }, 2500);

  // =========================
  // CONSTANTS
  // =========================
  const GIFT_MESSAGE = `I wanted to give you something that money can't buy, Varsha…

So I wrote you this.

I know your body hurts more than you ever say.
I know how heavy May feels, and how much that exam means to you.

I can't take the pain away. I wish I could.
But I can promise you this:

On the tired days, I'll be right here.
On the days you doubt yourself, I'll remember for you
how strong you are, and how much you've already carried.

Your name means rain.
And you came into my life like the first rain after a long summer.

Whatever May brings, you are already enough.
You are already so deeply loved. 💖

तुम कर सकती हो, मेरी जान।

Happy Birthday, my love 🪔
I love you.`;

  const CONFIG = {
    TYPING_SPEED: 40,
    LINE_PAUSE: 180,
    BIRTH: { year: 2003, month: 12, day: 8 },
    TZ_OFFSET_MINUTES: 330, // India (IST)
    CONFETTI_COLORS: ['#f472a0', '#c2255c', '#f6c453', '#ffe8b0'],
    CONFETTI_DURATION: 8000,
    PARTICLE_CONFIGS: {
      GIFT_BURST: { particleCount: 40, spread: 130, origin: { y: 0.15 } },
      CELEBRATION: { spread: 360, ticks: 50, gravity: 0, decay: 0.94 }
    }
  };

  // =========================
  // DOM CACHE
  // =========================
  const DOM = {
    giftBtn: document.getElementById('giftBtn'),
    giftModal: document.getElementById('giftModal'),
    giftText: document.getElementById('giftText'),
    countdownElement: document.getElementById('countdown'),
    sakuraCanvas: document.getElementById('sakura-canvas'),
    runConfetti: document.querySelector('#hs-run-on-click-run-confetti'),
    loveSong: document.getElementById('loveSong')
  };

  // =========================
  // STATE
  // =========================
  const state = {
    typingTimer: null,
    heartsRunning: true,
    isRunning: false
  };

  // =========================
  // GIFT MODAL
  // =========================
  const GiftModal = {
    open() {
      document.body.style.overflow = 'hidden';
      DOM.giftModal.classList.add('show');
      confetti({ ...CONFIG.PARTICLE_CONFIGS.GIFT_BURST, colors: CONFIG.CONFETTI_COLORS });
      this.typeEffect();
    },

    close() {
      if (state.typingTimer) {
        clearTimeout(state.typingTimer);
        state.typingTimer = null;
      }
      DOM.giftModal.classList.remove('show');
      document.body.style.overflow = '';
      DOM.giftText.innerHTML = '';
    },

    typeEffect() {
      if (!DOM.giftText) return;
      DOM.giftText.innerHTML = '';

      const lines = GIFT_MESSAGE.split('\n');
      let lineIndex = 0;
      let html = '';

      const typeLine = () => {
        if (lineIndex >= lines.length) {
          state.typingTimer = null;
          return;
        }

        // Array.from keeps emoji and Devanagari characters intact
        const chars = Array.from(lines[lineIndex]);
        let charIndex = 0;
        let currentLine = '';

        const typeChar = () => {
          if (charIndex < chars.length) {
            currentLine += chars[charIndex];
            DOM.giftText.innerHTML = html + currentLine + "<span class='typing-cursor'>|</span>";
            DOM.giftText.scrollTop = DOM.giftText.scrollHeight;
            charIndex++;
            state.typingTimer = setTimeout(typeChar, CONFIG.TYPING_SPEED);
            return;
          }

          html += currentLine + '<br>';
          lineIndex++;
          DOM.giftText.scrollTop = DOM.giftText.scrollHeight;
          state.typingTimer = setTimeout(typeLine, CONFIG.LINE_PAUSE);
        };

        typeChar();
      };

      typeLine();
    }
  };

  if (DOM.giftBtn) DOM.giftBtn.onclick = () => GiftModal.open();

  if (DOM.giftModal) {
    DOM.giftModal.addEventListener('click', (e) => {
      if (e.target === DOM.giftModal) GiftModal.close();
    });
  }

  window.closeGift = () => GiftModal.close();

  // =========================
  // AGE COUNTER (India time)
  // =========================
  // Wall-clock time in India, read through the UTC getters
  const getIndiaTime = () => new Date(Date.now() + CONFIG.TZ_OFFSET_MINUTES * 60000);

  const calculateTimeElapsed = (now) => {
    const b = CONFIG.BIRTH;
    let years = now.getUTCFullYear() - b.year;
    let months = now.getUTCMonth() + 1 - b.month;
    let days = now.getUTCDate() - b.day;

    if (days < 0) {
      days += new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 0)).getUTCDate();
      months--;
    }
    if (months < 0) { months += 12; years--; }

    return {
      years, months, days,
      hours: now.getUTCHours(),
      minutes: now.getUTCMinutes(),
      seconds: now.getUTCSeconds()
    };
  };

  const updateCountdown = () => {
    const { years, months, days, hours, minutes, seconds } = calculateTimeElapsed(getIndiaTime());
    if (DOM.countdownElement) {
      DOM.countdownElement.innerHTML = `${years}y ${months}m ${days}d <br> ${hours}h ${minutes}m ${seconds}s`;
    }
  };

  updateCountdown();
  setInterval(updateCountdown, 1000);

  // =========================
  // FLOATING HEARTS
  // =========================
  const heartShape = (typeof confetti !== 'undefined' && typeof confetti.shapeFromPath === 'function')
    ? confetti.shapeFromPath({
        path: 'M167 72c19,-38 37,-56 75,-56 42,0 76,33 76,75 0,76 -76,151 -151,227 -76,-76 -151,-151 -151,-227 0,-42 33,-75 75,-75 38,0 57,18 76,56z'
      })
    : 'circle';

  const initHearts = () => {
    let skew = 1;
    const randomInRange = (min, max) => Math.random() * (max - min) + min;

    const heartFrame = () => {
      if (!state.heartsRunning) return;

      skew = Math.max(0.8, skew - 0.001);

      confetti({
        particleCount: 1, startVelocity: 0, ticks: 300,
        origin: { x: Math.random(), y: (Math.random() * skew) - 0.2 },
        colors: ['#f472a0', '#f6c453', '#ffd1dc'], shapes: [heartShape],
        gravity: randomInRange(0.4, 0.6),
        scalar: randomInRange(0.4, 1),
        drift: randomInRange(-0.4, 0.4)
      });

      setTimeout(heartFrame, 50);
    };

    heartFrame();
  };

  initHearts();

  // =========================
  // CELEBRATION EFFECTS
  // =========================
  if (DOM.runConfetti) {
    DOM.runConfetti.addEventListener('click', () => {
      if (state.isRunning) return;
      state.isRunning = true;
      state.heartsRunning = false;

      const duration = CONFIG.CONFETTI_DURATION;
      const animationEnd = Date.now() + duration;
      const randomInRange = (min, max) => Math.random() * (max - min) + min;

      const shootStars = () => {
        confetti({
          ...CONFIG.PARTICLE_CONFIGS.CELEBRATION,
          startVelocity: 30,
          colors: ['#FFE400', '#FFBD00', '#E89400', '#FFCA6C', '#FDFFB8'],
          particleCount: 20,
          scalar: 1.2,
          shapes: ['star']
        });

        confetti({
          ...CONFIG.PARTICLE_CONFIGS.CELEBRATION,
          startVelocity: 25,
          particleCount: 15,
          colors: ['#f472a0', '#c2255c', '#ff9f1c'],
          shapes: [heartShape],
          scalar: 1.4
        });
      };

      const mainFrame = () => {
        confetti({ particleCount: 2, angle: 60, spread: 55, origin: { x: 0 }, colors: ['#c2255c', '#f6c453'] });
        confetti({ particleCount: 2, angle: 120, spread: 55, origin: { x: 1 }, colors: ['#c2255c', '#f6c453'] });
        if (Date.now() < animationEnd) requestAnimationFrame(mainFrame);
      };
      mainFrame();

      const interval = setInterval(() => {
        const timeLeft = animationEnd - Date.now();
        if (timeLeft <= 0) { clearInterval(interval); return; }

        const particleCount = 20 * (timeLeft / duration);
        const colors = ['#f472a0', '#f6c453', '#ff9f1c', '#ffffff'];

        confetti({
          startVelocity: 30, spread: 360, ticks: 60, zIndex: 999, colors,
          particleCount, origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 }
        });
        confetti({
          startVelocity: 30, spread: 360, ticks: 60, zIndex: 999, colors,
          particleCount, origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 }
        });
        confetti({
          particleCount: 6, spread: 70, origin: { y: 0.6 },
          shapes: [heartShape], colors: ['#ff4d6d', '#ff758f', '#ff8fa3']
        });
      }, 400);

      const starInterval = setInterval(shootStars, 500);
      setTimeout(() => clearInterval(starInterval), duration);

      setTimeout(() => {
        state.heartsRunning = true;
        initHearts();
        state.isRunning = false;
      }, duration);
    });
  }

  // =========================
  // FALLING PETALS (rose + marigold)
  // =========================
  if (DOM.sakuraCanvas) {
    const ctx = DOM.sakuraCanvas.getContext('2d');
    const PETAL_COLORS = ['#f472a0', '#e0457b', '#ff9f1c', '#f6c453'];
    const numParticles = window.innerWidth < 768 ? 60 : 80;
    let particles = [];

    const resizeCanvas = () => {
      DOM.sakuraCanvas.width = window.innerWidth;
      DOM.sakuraCanvas.height = window.innerHeight;
    };

    class Particle {
      constructor(initial = false) {
        this.reset(initial);
      }

      reset(initial = false) {
        this.w = 18 + Math.random() * 24;
        this.h = 16 + Math.random() * 14;
        this.x = Math.random() * DOM.sakuraCanvas.width;
        this.y = initial ? Math.random() * DOM.sakuraCanvas.height : -this.h;
        this.opacity = 0.3 + Math.random() * 0.55;
        this.color = PETAL_COLORS[Math.floor(Math.random() * PETAL_COLORS.length)];
        this.xSpeed = (Math.random() - 0.5) * 1.4;
        this.ySpeed = 0.8 + Math.random() * 1.2;
        this.swayPhase = Math.random() * Math.PI * 2;
        this.swayAmplitude = 8 + Math.random() * 12;
        this.swaySpeed = 0.005 + Math.random() * 0.02;
      }

      draw() {
        const drawX = this.x + Math.sin(this.swayPhase) * this.swayAmplitude;
        const drawY = this.y;

        ctx.globalAlpha = this.opacity;
        ctx.beginPath();
        ctx.moveTo(drawX, drawY);
        ctx.bezierCurveTo(drawX + this.w / 2, drawY - this.h / 2, drawX + this.w, drawY, drawX + this.w / 2, drawY + this.h / 2);
        ctx.bezierCurveTo(drawX, drawY + this.h, drawX - this.w / 2, drawY, drawX, drawY);
        ctx.closePath();
        ctx.fillStyle = this.color;
        ctx.fill();
      }

      update() {
        this.swayPhase += this.swaySpeed;
        this.x += this.xSpeed;
        this.y += this.ySpeed;
        if (this.y > DOM.sakuraCanvas.height + 60) this.reset();
        this.draw();
      }
    }

    const animate = () => {
      ctx.clearRect(0, 0, DOM.sakuraCanvas.width, DOM.sakuraCanvas.height);
      particles.forEach(p => p.update());
      requestAnimationFrame(animate);
    };

    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();
    for (let i = 0; i < numParticles; i++) particles.push(new Particle(true));
    animate();
  }

});