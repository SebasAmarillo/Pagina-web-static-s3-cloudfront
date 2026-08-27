/**
 * =============================================================================
 * PÁGINA WEB ÁNGEL EXITOSA - CLIENT-SIDE RENDERING (CSR) ENGINE
 * Arquitectura modular reactiva SPA en Vanilla JavaScript
 * =============================================================================
 */

// =============================================================================
// 1. ESTADO DE LA APLICACIÓN (Client-Side State Store)
// =============================================================================
class AppState {
  constructor() {
    this.state = {
      cheersCount: parseInt(localStorage.getItem('angel_cheers_count') || '42', 10),
      soundEnabled: true,
      partyMode: false,
      currentYear: new Date().getFullYear(),
      stats: [
      ]
    };
    this.listeners = [];
  }

  getState() {
    return this.state;
  }

  setState(newState) {
    this.state = { ...this.state, ...newState };
    this.listeners.forEach(fn => fn(this.state));
  }

  subscribe(listener) {
    this.listeners.push(listener);
  }

  incrementCheers() {
    const newCount = this.state.cheersCount + 1;
    localStorage.setItem('angel_cheers_count', newCount);
    this.setState({ cheersCount: newCount });
  }

  toggleSound() {
    this.setState({ soundEnabled: !this.state.soundEnabled });
    return this.state.soundEnabled;
  }

  togglePartyMode() {
    this.setState({ partyMode: !this.state.partyMode });
    return this.state.partyMode;
  }
}

// =============================================================================
// 2. MOTOR DE AUDIO SINTETIZADO (Web Audio API)
// =============================================================================
class SoundEngine {
  constructor() {
    this.ctx = null;
  }

  init() {
    if (!this.ctx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (AudioContext) {
        this.ctx = new AudioContext();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  playTone(freq, type = 'sine', duration = 0.3, gainVal = 0.15, delay = 0, enabled = true) {
    if (!enabled) return;
    this.init();
    if (!this.ctx) return;

    setTimeout(() => {
      try {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = type;
        osc.frequency.setValueAtTime(freq, this.ctx.currentTime);

        gain.gain.setValueAtTime(0.001, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(gainVal, this.ctx.currentTime + 0.05);
        gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + duration);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start();
        osc.stop(this.ctx.currentTime + duration);
      } catch (e) {
        console.warn('Audio playback error:', e);
      }
    }, delay * 1000);
  }

  playFanfare(enabled = true) {
    if (!enabled) return;
    const notes = [
      { f: 523.25, d: 0.2, t: 0 },       // C5
      { f: 659.25, d: 0.2, t: 0.12 },    // E5
      { f: 783.99, d: 0.2, t: 0.24 },    // G5
      { f: 1046.50, d: 0.6, t: 0.36 }    // C6
    ];
    notes.forEach(n => this.playTone(n.f, 'triangle', n.d, 0.2, n.t, enabled));
  }

  playChime(enabled = true) {
    if (!enabled) return;
    const notes = [1318.51, 1567.98, 2093.00, 2637.02];
    notes.forEach((f, i) => this.playTone(f, 'sine', 0.4, 0.1, i * 0.08, enabled));
  }

  playFirework(enabled = true) {
    if (!enabled) return;
    this.playTone(220, 'triangle', 0.35, 0.2, 0, enabled);
    this.playTone(880, 'sine', 0.5, 0.15, 0.1, enabled);
  }
}

// =============================================================================
// 3. MOTOR DE PARTÍCULAS CANVAS (Confeti & Fuegos Artificiales 60 FPS)
// =============================================================================
class CelebrationFX {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.particles = [];
    this.fireworks = [];
    this.colors = [
      '#FFD700', '#FF9D00', '#FF2E93', '#00F5D4',
      '#7B2CBF', '#3A86FF', '#FF006E', '#FB5607', '#FFFFFF'
    ];
    this.emojis = ['🎉', '✨', '⭐', '🏆', '💎', '🚀', '🔥', '👏'];

    this.resize();
    window.addEventListener('resize', () => this.resize());
    this.loop = this.loop.bind(this);
    requestAnimationFrame(this.loop);
  }

  resize() {
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
  }

  burstConfetti(x = window.innerWidth / 2, y = window.innerHeight / 2, count = 120) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 14 + 6;
      const isEmoji = Math.random() < 0.12;

      this.particles.push({
        x: x,
        y: y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - Math.random() * 4,
        size: Math.random() * 10 + 6,
        color: this.colors[Math.floor(Math.random() * this.colors.length)],
        rotation: Math.random() * 360,
        rotationSpeed: (Math.random() - 0.5) * 12,
        gravity: 0.25,
        drag: 0.96,
        alpha: 1,
        decay: Math.random() * 0.008 + 0.006,
        type: isEmoji ? 'emoji' : (Math.random() > 0.4 ? 'ribbon' : 'circle'),
        emoji: this.emojis[Math.floor(Math.random() * this.emojis.length)]
      });
    }
  }

  launchRocket(targetX = Math.random() * window.innerWidth, targetY = Math.random() * (window.innerHeight * 0.5)) {
    this.fireworks.push({
      x: targetX,
      y: window.innerHeight,
      targetY: targetY,
      speed: Math.random() * 5 + 12,
      color: this.colors[Math.floor(Math.random() * this.colors.length)]
    });
  }

  explodeRocket(x, y, color) {
    const count = 70;
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 / count) * i + (Math.random() - 0.5) * 0.2;
      const speed = Math.random() * 8 + 3;
      this.particles.push({
        x: x,
        y: y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: Math.random() * 4 + 2,
        color: color,
        rotation: 0,
        rotationSpeed: 0,
        gravity: 0.12,
        drag: 0.95,
        alpha: 1,
        decay: Math.random() * 0.015 + 0.01,
        type: 'spark'
      });
    }
  }

  loop() {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    // Render Cohetes
    for (let i = this.fireworks.length - 1; i >= 0; i--) {
      const rocket = this.fireworks[i];
      rocket.y -= rocket.speed;

      this.ctx.save();
      this.ctx.fillStyle = rocket.color;
      this.ctx.beginPath();
      this.ctx.arc(rocket.x, rocket.y, 4, 0, Math.PI * 2);
      this.ctx.fill();
      this.ctx.restore();

      if (rocket.y <= rocket.targetY) {
        this.explodeRocket(rocket.x, rocket.y, rocket.color);
        this.fireworks.splice(i, 1);
      }
    }

    // Render Partículas
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vx *= p.drag;
      p.vy = p.vy * p.drag + p.gravity;
      p.rotation += p.rotationSpeed;
      p.alpha -= p.decay;

      if (p.alpha <= 0 || p.y > this.canvas.height + 50) {
        this.particles.splice(i, 1);
        continue;
      }

      this.ctx.save();
      this.ctx.globalAlpha = Math.max(0, p.alpha);
      this.ctx.translate(p.x, p.y);
      this.ctx.rotate((p.rotation * Math.PI) / 180);

      if (p.type === 'ribbon') {
        this.ctx.fillStyle = p.color;
        this.ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
      } else if (p.type === 'circle') {
        this.ctx.fillStyle = p.color;
        this.ctx.beginPath();
        this.ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2);
        this.ctx.fill();
      } else if (p.type === 'spark') {
        this.ctx.fillStyle = p.color;
        this.ctx.shadowBlur = 8;
        this.ctx.shadowColor = p.color;
        this.ctx.beginPath();
        this.ctx.arc(0, 0, p.size, 0, Math.PI * 2);
        this.ctx.fill();
      } else if (p.type === 'emoji') {
        this.ctx.font = `${p.size * 1.8}px serif`;
        this.ctx.textAlign = 'center';
        this.ctx.textBaseline = 'middle';
        this.ctx.fillText(p.emoji, 0, 0);
      }

      this.ctx.restore();
    }

    requestAnimationFrame(this.loop);
  }
}

// =============================================================================
// 4. COMPONENTES RENDERIZADOS EN EL CLIENTE (CSR Templates)
// =============================================================================
const Components = {
  FloatingDecorations() {
    return `
      <div class="floating-decorations" aria-hidden="true">
        <div class="floating-item star s1">✨</div>
        <div class="floating-item star s2">⭐</div>
        <div class="floating-item star s3">🌟</div>
        <div class="floating-item balloon b1">🎈</div>
        <div class="floating-item balloon b2">🎈</div>
        <div class="floating-item balloon b3">🎉</div>
        <div class="floating-item trophy t1">🏆</div>
        <div class="floating-item rocket r1">🚀</div>
      </div>
    `;
  },

  Header(state) {
    return `
      <header class="header">
        <div class="brand">
          <span class="brand-icon">🌟</span>
          <span class="brand-text">Éxito & Victoria</span>
        </div>
        <div class="header-controls">
          <button id="sound-toggle" class="btn-icon" title="Activar/Desactivar Sonido" aria-label="Control de sonido">
            <span id="sound-icon">${state.soundEnabled ? '🔊' : '🔇'}</span>
            <span class="btn-text">Sonido</span>
          </button>
        </div>
      </header>
    `;
  },

  Hero(state) {
    return `
      <section class="hero-section">
       
        <h1 class="main-title">
          <span class="title-sub">Bienvenidos a la</span>
          <span class="title-highlight">Pagina Web Angel Exitosa</span>
        </h1>

        <div class="action-panel">
          <button id="btn-celebrate" class="btn-primary">
            <span class="btn-icon-inner">🎊</span>
            <span class="btn-label">¡Lanzar Celebración!</span>
            <span class="btn-sparkle-layer"></span>
          </button>
          
          <button id="btn-fireworks" class="btn-secondary">
            <span class="btn-icon-inner">🎆</span>
            <span>Fuegos Artificiales</span>
          </button>

          <button id="btn-cheers" class="btn-secondary">
            <span class="btn-icon-inner">🥂</span>
            <span>Brindar (<span id="cheers-count">${state.cheersCount}</span>)</span>
          </button>
        </div>
      </section>
    `;
  },

  Stats(state) {
    return `
      <section class="stats-section">
        <div class="stats-grid">
          ${state.stats.map(stat => `
            <div class="stat-card ${stat.highlight ? 'highlighted' : ''}">
              <div class="stat-icon">${stat.icon}</div>
              <div class="stat-number">${stat.number}</div>
              <div class="stat-label">${stat.label}</div>
              <p class="stat-desc">${stat.desc}</p>
              ${stat.highlight ? '<div class="card-glow"></div>' : ''}
            </div>
          `).join('')}
        </div>
      </section>
    `;
  },

  Footer(state) {
    return `
      <footer class="footer">
        <p>Diseñado para celebrar en grande | ✨ <strong>Pagina Web Angel Exitosa</strong> &copy; ${state.currentYear}</p>
        <div class="footer-tags">
          <span>🎉 Éxito Total</span>
          <span>🏆 Dedicación</span>
          <span>🚀 Sin Límites</span>
        </div>
      </footer>
    `;
  }
};

// =============================================================================
// 5. CLIENT-SIDE APP CONTROLLER (CSR Lifecycle & Mount)
// =============================================================================
class App {
  constructor() {
    this.root = document.getElementById('app');
    this.canvas = document.getElementById('celebration-canvas');
    this.toastContainer = document.getElementById('toast-container');

    this.stateStore = new AppState();
    this.sound = new SoundEngine();
    this.fx = new CelebrationFX(this.canvas);
    this.partyInterval = null;

    this.init();
  }

  init() {
    // 1. Renderizar la aplicación en el DOM del cliente
    this.render();

    // 2. Suscribirse a cambios de estado para actualizaciones dirigidas
    this.stateStore.subscribe((state) => {
      this.updateStateView(state);
    });

    // 3. Registrar Listeners de Eventos
    this.bindEvents();

    // 4. Iniciar efectos del cursor
    this.bindSparkleCursor();

    // 5. Celebración inicial en el cliente
    setTimeout(() => {
      this.fx.burstConfetti(window.innerWidth / 2, window.innerHeight * 0.3, 140);
      this.fx.launchRocket(window.innerWidth * 0.3, window.innerHeight * 0.25);
      this.fx.launchRocket(window.innerWidth * 0.7, window.innerHeight * 0.25);
    }, 350);
  }

  // Render principal del árbol DOM en el cliente
  render() {
    const state = this.stateStore.getState();
    this.root.innerHTML = `
      ${Components.FloatingDecorations()}
      <div class="page-wrapper">
        ${Components.Header(state)}
        <main class="main-content">
          ${Components.Hero(state)}
          ${Components.Stats(state)}
        </main>
        ${Components.Footer(state)}
      </div>
    `;
  }

  // Actualizaciones de UI reactivas sin re-renderizar toda la página
  updateStateView(state) {
    const cheersEl = document.getElementById('cheers-count');
    if (cheersEl) cheersEl.textContent = state.cheersCount;

    const soundIcon = document.getElementById('sound-icon');
    if (soundIcon) soundIcon.textContent = state.soundEnabled ? '🔊' : '🔇';

    const partyBtn = document.getElementById('party-mode-toggle');
    if (partyBtn) {
      partyBtn.classList.toggle('active', state.partyMode);
    }
  }

  showToast(message, icon = '🎉') {
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = `<span>${icon}</span> <span>${message}</span>`;
    this.toastContainer.appendChild(toast);

    setTimeout(() => {
      if (toast.parentNode) {
        toast.parentNode.removeChild(toast);
      }
    }, 3000);
  }

  bindEvents() {
    // Delegación de eventos en el contenedor raíz
    this.root.addEventListener('click', (e) => {
      const state = this.stateStore.getState();

      // Botón Celebrar
      const btnCelebrate = e.target.closest('#btn-celebrate');
      if (btnCelebrate) {
        this.sound.playFanfare(state.soundEnabled);
        const rect = btnCelebrate.getBoundingClientRect();
        this.fx.burstConfetti(rect.left + rect.width / 2, rect.top + rect.height / 2, 160);
        setTimeout(() => this.fx.burstConfetti(window.innerWidth * 0.2, window.innerHeight * 0.4, 80), 200);
        setTimeout(() => this.fx.burstConfetti(window.innerWidth * 0.8, window.innerHeight * 0.4, 80), 400);
        this.showToast('¡Celebración en grande para Ángel! 🚀', '🎊');
        return;
      }

      // Botón Fuegos Artificiales
      const btnFireworks = e.target.closest('#btn-fireworks');
      if (btnFireworks) {
        this.sound.playFirework(state.soundEnabled);
        for (let i = 0; i < 4; i++) {
          setTimeout(() => {
            this.fx.launchRocket(
              Math.random() * (window.innerWidth * 0.8) + window.innerWidth * 0.1,
              Math.random() * (window.innerHeight * 0.4) + 100
            );
          }, i * 250);
        }
        this.showToast('¡Fuegos artificiales de la victoria!', '🎆');
        return;
      }

      // Botón Brindar (Cheers)
      const btnCheers = e.target.closest('#btn-cheers');
      if (btnCheers) {
        this.stateStore.incrementCheers();
        this.sound.playChime(state.soundEnabled);
        this.fx.burstConfetti(window.innerWidth / 2, window.innerHeight * 0.6, 60);
        this.showToast(`¡Brindis por el éxito de Ángel! (#${this.stateStore.getState().cheersCount})`, '🥂');
        return;
      }

      // Toggle Sonido
      const soundToggle = e.target.closest('#sound-toggle');
      if (soundToggle) {
        const isEnabled = this.stateStore.toggleSound();
        this.showToast(isEnabled ? 'Efectos de sonido activados' : 'Sonido silenciado', isEnabled ? '🔊' : '🔇');
        return;
      }

      // Toggle Modo Fiesta
      const partyToggle = e.target.closest('#party-mode-toggle');
      if (partyToggle) {
        const isParty = this.stateStore.togglePartyMode();
        if (isParty) {
          this.sound.playFanfare(this.stateStore.getState().soundEnabled);
          this.showToast('¡Modo Fiesta continuo activado! 🎉🥳', '🎈');
          this.partyInterval = setInterval(() => {
            this.fx.burstConfetti(Math.random() * window.innerWidth, Math.random() * window.innerHeight * 0.5, 45);
            if (Math.random() > 0.5) {
              this.fx.launchRocket(Math.random() * window.innerWidth, Math.random() * (window.innerHeight * 0.4) + 80);
            }
          }, 700);
        } else {
          clearInterval(this.partyInterval);
          this.showToast('Modo Fiesta pausado', '⏸️');
        }
        return;
      }
    });
  }

  bindSparkleCursor() {
    let lastSparkleTime = 0;
    window.addEventListener('pointermove', (e) => {
      const now = performance.now();
      if (now - lastSparkleTime < 50) return;
      lastSparkleTime = now;

      const sparkle = document.createElement('div');
      sparkle.className = 'sparkle-trail';
      const size = Math.random() * 12 + 6;
      const colors = ['#FFD700', '#FF2E93', '#00F5D4', '#ffffff'];
      const color = colors[Math.floor(Math.random() * colors.length)];

      sparkle.style.left = `${e.clientX}px`;
      sparkle.style.top = `${e.clientY}px`;
      sparkle.style.width = `${size}px`;
      sparkle.style.height = `${size}px`;
      sparkle.style.backgroundColor = color;
      sparkle.style.boxShadow = `0 0 10px ${color}`;

      document.body.appendChild(sparkle);
      setTimeout(() => sparkle.remove(), 700);
    });
  }
}

// =============================================================================
// 6. INICIALIZACIÓN AL CARGAR EL DOM
// =============================================================================
document.addEventListener('DOMContentLoaded', () => {
  window.__angelApp = new App();
});
