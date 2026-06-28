/**
 * FLAPPY BIRD - NEO EDITION
 * Procedural HTML5 Canvas Game with Extensive Customization, Web Audio Sound FX, and Particle Engine.
 */

// Visual error catcher for debugging
window.onerror = function(message, source, lineno, colno, error) {
  const div = document.createElement('div');
  div.style.position = 'fixed';
  div.style.top = '0';
  div.style.left = '0';
  div.style.width = '100%';
  div.style.background = 'rgba(220, 38, 38, 0.95)';
  div.style.color = 'white';
  div.style.padding = '12px';
  div.style.zIndex = '999999';
  div.style.fontFamily = 'monospace';
  div.style.fontSize = '12px';
  div.style.lineHeight = '1.4';
  div.style.whiteSpace = 'pre-wrap';
  div.style.boxShadow = '0 4px 15px rgba(0,0,0,0.5)';
  div.innerHTML = '<strong>JS Runtime Error:</strong> ' + message + '<br>at ' + source + ':' + lineno + ':' + colno + (error ? '<br>' + error.stack : '');
  document.body.appendChild(div);
  return false;
};

// ----------------------------------------------------
// 1. SOUND SYNTHESIZER (WEB AUDIO API)
// ----------------------------------------------------
class SoundEngine {
  constructor() {
    this.ctx = null;
    this.masterVolume = 0.5;
    this.sfxVolume = 0.5;
    this.destination = null;
  }

  init() {
    if (this.ctx) return;
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;

    this.ctx = new AudioContextClass();
    
    // Create master gain node
    this.destination = this.ctx.createGain();
    this.destination.gain.value = this.masterVolume * this.sfxVolume;
    this.destination.connect(this.ctx.destination);
  }

  setVolume(vol) {
    this.sfxVolume = vol;
    if (this.destination && this.ctx) {
      this.destination.gain.setValueAtTime(this.masterVolume * this.sfxVolume, this.ctx.currentTime);
    }
  }

  resume() {
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  playJump() {
    this.init();
    this.resume();
    if (!this.ctx) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    
    osc.connect(gain);
    gain.connect(this.destination);

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(140, this.ctx.currentTime);
    // Smooth upward frequency glide for a retro jump sound
    osc.frequency.exponentialRampToValueAtTime(360, this.ctx.currentTime + 0.12);

    gain.gain.setValueAtTime(0.25, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.12);

    osc.start();
    osc.stop(this.ctx.currentTime + 0.13);
  }

  playScore() {
    this.init();
    this.resume();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    // Rapid double chime (retro success beep)
    const playNote = (freq, start, duration) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.connect(gain);
      gain.connect(this.destination);

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);
      
      gain.gain.setValueAtTime(0.12, start);
      gain.gain.exponentialRampToValueAtTime(0.01, start + duration);

      osc.start(start);
      osc.stop(start + duration + 0.01);
    };

    playNote(523.25, now, 0.08); // C5
    playNote(659.25, now + 0.06, 0.15); // E5
  }

  playCoin() {
    this.init();
    this.resume();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    // Arpeggio sound for collecting stars
    const playNote = (freq, start, duration) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.connect(gain);
      gain.connect(this.destination);

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, start);
      
      gain.gain.setValueAtTime(0.15, start);
      gain.gain.exponentialRampToValueAtTime(0.01, start + duration);

      osc.start(start);
      osc.stop(start + duration + 0.01);
    };

    playNote(523.25, now, 0.06); // C5
    playNote(659.25, now + 0.04, 0.06); // E5
    playNote(783.99, now + 0.08, 0.06); // G5
    playNote(1046.50, now + 0.12, 0.15); // C6
  }

  playHit() {
    this.init();
    this.resume();
    if (!this.ctx) return;

    // Hard downward bass frequency glide + low rumble noise
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    
    osc.connect(gain);
    gain.connect(this.destination);

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(220, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(40, this.ctx.currentTime + 0.25);

    gain.gain.setValueAtTime(0.3, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.25);

    osc.start();
    osc.stop(this.ctx.currentTime + 0.26);

    // Add noise for texture if context supports it
    try {
      const bufferSize = this.ctx.sampleRate * 0.25;
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      
      const noise = this.ctx.createBufferSource();
      noise.buffer = buffer;
      const noiseGain = this.ctx.createGain();
      noiseGain.gain.setValueAtTime(0.15, this.ctx.currentTime);
      noiseGain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.2);
      
      noise.connect(noiseGain);
      noiseGain.connect(this.destination);
      noise.start();
    } catch(e) {}
  }

  playClick() {
    this.init();
    this.resume();
    if (!this.ctx) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.connect(gain);
    gain.connect(this.destination);

    osc.type = 'sine';
    osc.frequency.setValueAtTime(600, this.ctx.currentTime);
    gain.gain.setValueAtTime(0.1, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.04);

    osc.start();
    osc.stop(this.ctx.currentTime + 0.05);
  }
}

const sounds = new SoundEngine();


// ----------------------------------------------------
// 2. SHOP DATABASE AND CUSTOMIZATIONS
// ----------------------------------------------------
const CUSTOM_ITEMS = {
  skins: [
    { id: 'skin_classic', name: 'Classic Yellow', price: 0, unlocked: true, type: 'skin' },
    { id: 'skin_cyber', name: 'Cyber Neon', price: 20, unlocked: false, type: 'skin' },
    { id: 'skin_bat', name: 'Bat Bird', price: 40, unlocked: false, type: 'skin' },
    { id: 'skin_ufo', name: 'Cosmic UFO', price: 60, unlocked: false, type: 'skin' },
    { id: 'skin_cat', name: 'Chubby Cat', price: 80, unlocked: false, type: 'skin' },
    { id: 'skin_dragon', name: 'Fire Dragon', price: 100, unlocked: false, type: 'skin' }
  ],
  themes: [
    { id: 'theme_day', name: 'Sunny Day', price: 0, unlocked: true, type: 'theme' },
    { id: 'theme_synthwave', name: 'Synth City', price: 30, unlocked: false, type: 'theme' },
    { id: 'theme_ocean', name: 'Ocean Abyss', price: 50, unlocked: false, type: 'theme' },
    { id: 'theme_forest', name: 'Mystic Woods', price: 80, unlocked: false, type: 'theme' }
  ],
  pipes: [
    { id: 'pipe_classic', name: 'Retro Pipes', price: 0, unlocked: true, type: 'pipe' },
    { id: 'pipe_laser', name: 'Neon Lasers', price: 25, unlocked: false, type: 'pipe' },
    { id: 'pipe_stone', name: 'Stone Pillars', price: 50, unlocked: false, type: 'pipe' },
    { id: 'pipe_tentacle', name: 'Sea Tentacles', price: 75, unlocked: false, type: 'pipe' }
  ]
};


// ----------------------------------------------------
// 3. GAME CONSTANTS & CONFIGURATIONS
// ----------------------------------------------------
const CANVAS_WIDTH = 450;
const CANVAS_HEIGHT = 800;

const DIFFICULTY_SETTINGS = {
  easy: { gravity: 0.42, jump: -6.8, speed: 2.2, gap: 195, name: 'Easy' },
  normal: { gravity: 0.52, jump: -7.8, speed: 2.8, gap: 165, name: 'Normal' },
  hard: { gravity: 0.58, jump: -8.4, speed: 3.4, gap: 140, name: 'Hard' },
  chaos: { gravity: 0.52, jump: -7.8, speed: 2.9, gap: 155, name: 'Chaos' } // Shifting pipes
};


// ----------------------------------------------------
// 4. PARTICLE ENGINE
// ----------------------------------------------------
class Particle {
  constructor(x, y, vx, vy, color, size, life, type = 'spark') {
    this.x = x;
    this.y = y;
    this.vx = vx;
    this.vy = vy;
    this.color = color;
    this.size = size;
    this.initialLife = life;
    this.life = life; // Remaining lifespan
    this.type = type; // spark, bubble, smoke, fire
  }

  update(dt) {
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    if (this.type === 'fire') {
      this.vy -= 0.05; // Fire particles float upwards
    } else if (this.type === 'bubble') {
      this.vy -= 0.03;
      this.vx += Math.sin(this.life * 0.1) * 0.1; // Bobbing
    } else {
      this.vy += 0.1; // Gravity pull for shards/sparks
    }
    this.life -= 1;
  }

  draw(ctx) {
    const alpha = Math.max(0, this.life / this.initialLife);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = this.color;
    
    if (this.type === 'spark') {
      // Glow shadow
      ctx.shadowBlur = 8;
      ctx.shadowColor = this.color;
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fill();
    } else if (this.type === 'bubble') {
      ctx.strokeStyle = this.color;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.stroke();
      // Bubble highlight
      ctx.fillStyle = 'rgba(255,255,255,0.4)';
      ctx.beginPath();
      ctx.arc(this.x - this.size * 0.3, this.y - this.size * 0.3, this.size * 0.25, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}

class ParticleSystem {
  constructor() {
    this.particles = [];
    this.intensity = 'medium'; // low, medium, high
  }

  getMultiplier() {
    if (this.intensity === 'low') return 0.3;
    if (this.intensity === 'high') return 1.5;
    return 1.0;
  }

  spawnTrail(x, y, skinId, themeId) {
    const mult = this.getMultiplier();
    if (Math.random() > 0.45 * mult) return;

    let color, size, life, type;
    switch(skinId) {
      case 'skin_cyber':
        color = '#00f0ff';
        size = Math.random() * 3 + 2;
        life = Math.random() * 20 + 15;
        type = 'spark';
        break;
      case 'skin_dragon':
        color = Math.random() > 0.5 ? '#f43f5e' : '#fbbf24'; // Red/yellow flames
        size = Math.random() * 4 + 2;
        life = Math.random() * 25 + 15;
        type = 'fire';
        break;
      case 'skin_ufo':
        // Rainbow glowing stars
        const hues = [120, 180, 280, 320];
        color = `hsl(${hues[Math.floor(Math.random() * hues.length)]}, 100%, 70%)`;
        size = Math.random() * 2.5 + 1.5;
        life = Math.random() * 30 + 20;
        type = 'spark';
        break;
      default:
        // Default jump/flap trail depends on theme
        if (themeId === 'theme_ocean') {
          color = 'rgba(255, 255, 255, 0.6)';
          size = Math.random() * 4 + 2;
          life = Math.random() * 40 + 20;
          type = 'bubble';
        } else if (themeId === 'theme_synthwave') {
          color = '#ec4899';
          size = Math.random() * 2.5 + 1;
          life = Math.random() * 25 + 10;
          type = 'smoke';
        } else {
          color = 'rgba(255, 255, 255, 0.4)';
          size = Math.random() * 3 + 1;
          life = Math.random() * 20 + 10;
          type = 'smoke';
        }
    }
    
    const vx = -(Math.random() * 1.5 + 1.0);
    const vy = (Math.random() * 1.0 - 0.5);
    this.particles.push(new Particle(x, y, vx, vy, color, size, life, type));
  }

  spawnJumpPuff(x, y) {
    const count = Math.floor((Math.random() * 6 + 5) * this.getMultiplier());
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 2 + 1;
      const vx = Math.cos(angle) * speed - 1.0;
      const vy = Math.sin(angle) * speed + 0.5;
      const color = 'rgba(240, 240, 250, 0.55)';
      const size = Math.random() * 4 + 3;
      const life = Math.random() * 20 + 15;
      this.particles.push(new Particle(x, y, vx, vy, color, size, life, 'smoke'));
    }
  }

  spawnCrashExplosion(x, y, skinId) {
    const count = Math.floor((Math.random() * 25 + 20) * this.getMultiplier());
    let color;
    if (skinId === 'skin_classic') color = '#fbbf24';
    else if (skinId === 'skin_cyber') color = '#00f0ff';
    else if (skinId === 'skin_bat') color = '#374151';
    else if (skinId === 'skin_ufo') color = '#a78bfa';
    else if (skinId === 'skin_cat') color = '#d1d5db';
    else color = '#f43f5e';

    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 4 + 2;
      const vx = Math.cos(angle) * speed;
      const vy = Math.sin(angle) * speed;
      const size = Math.random() * 5 + 2;
      const life = Math.random() * 40 + 20;
      // Spawn standard shards + glows
      this.particles.push(new Particle(x, y, vx, vy, color, size, life, 'spark'));
      if (Math.random() > 0.6) {
        this.particles.push(new Particle(x, y, vx*0.5, vy*0.5, '#ffffff', size * 0.6, life * 0.8, 'smoke'));
      }
    }
  }

  spawnStarCollect(x, y) {
    const count = Math.floor((Math.random() * 12 + 8) * this.getMultiplier());
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 3 + 1.5;
      const vx = Math.cos(angle) * speed;
      const vy = Math.sin(angle) * speed;
      const color = '#fbbf24'; // Golden sparks
      const size = Math.random() * 3.5 + 1.5;
      const life = Math.random() * 30 + 15;
      this.particles.push(new Particle(x, y, vx, vy, color, size, life, 'spark'));
    }
  }

  update(dt) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      this.particles[i].update(dt);
      if (this.particles[i].life <= 0) {
        this.particles.splice(i, 1);
      }
    }
  }

  draw(ctx) {
    for (const p of this.particles) {
      p.draw(ctx);
    }
  }

  clear() {
    this.particles = [];
  }
}


// ----------------------------------------------------
// 5. THE GAME CLASS
// ----------------------------------------------------
class Game {
  constructor() {
    this.canvas = document.getElementById('gameCanvas');
    this.ctx = this.canvas.getContext('2d');
    
    // Lock logic coordinate system
    this.canvas.width = CANVAS_WIDTH;
    this.canvas.height = CANVAS_HEIGHT;

    // Load Save Data or Initialize
    this.inventory = {
      skins: ['skin_classic'],
      themes: ['theme_day'],
      pipes: ['pipe_classic']
    };
    this.selected = {
      skin: 'skin_classic',
      theme: 'theme_day',
      pipe: 'pipe_classic'
    };
    this.stars = 0;
    this.stats = {
      highScore: 0,
      gamesPlayed: 0,
      totalFlaps: 0,
      starsCollected: 0,
      pipesCleared: 0,
      starsSpent: 0
    };
    this.difficulty = 'normal';
    this.particleSettings = 'medium';

    this.loadGameData();

    // Game Variables
    this.state = 'MENU'; // MENU, PLAYING, GAMEOVER
    this.bird = {
      x: 110,
      y: 350,
      radius: 17,
      velocity: 0,
      angle: 0,
      wingTimer: 0
    };
    this.pipes = [];
    this.starsList = [];
    this.particles = new ParticleSystem();
    this.particles.intensity = this.particleSettings;

    this.score = 0;
    this.starsEarnedThisRun = 0;
    this.bgOffset = 0;
    this.lastTime = 0;
    
    // Visual effects
    this.screenShakeTime = 0;
    this.screenShakeIntensity = 0;
    this.flashAlpha = 0;

    // Initialization details
    this.setupUI();
    this.bindEvents();
    this.resizeCanvas();
    this.renderShopPreviews();
    
    // Start main tick loop
    requestAnimationFrame((t) => this.tick(t));
  }

  // ----------------------------------------------------
  // SAVE DATA MANAGEMENT
  // ----------------------------------------------------
  loadGameData() {
    try {
      const savedInventory = localStorage.getItem('flappy_inventory');
      if (savedInventory) {
        const parsed = JSON.parse(savedInventory);
        if (parsed && typeof parsed === 'object' && Array.isArray(parsed.skins) && Array.isArray(parsed.themes) && Array.isArray(parsed.pipes)) {
          this.inventory = parsed;
        }
      }

      const savedSelected = localStorage.getItem('flappy_selected');
      if (savedSelected) {
        const parsed = JSON.parse(savedSelected);
        if (parsed && typeof parsed === 'object' && typeof parsed.skin === 'string' && typeof parsed.theme === 'string' && typeof parsed.pipe === 'string') {
          this.selected = parsed;
        }
      }

      const savedStars = localStorage.getItem('flappy_stars');
      if (savedStars) {
        const val = parseInt(savedStars, 10);
        if (!isNaN(val)) this.stars = val;
      }

      const savedStats = localStorage.getItem('flappy_stats');
      if (savedStats) {
        const parsed = JSON.parse(savedStats);
        if (parsed && typeof parsed === 'object') {
          for (const key in this.stats) {
            if (typeof parsed[key] === 'number') {
              this.stats[key] = parsed[key];
            }
          }
        }
      }

      const savedSoundVol = localStorage.getItem('flappy_volume');
      if (savedSoundVol !== null) {
        const vol = parseFloat(savedSoundVol);
        if (!isNaN(vol) && vol >= 0 && vol <= 1) {
          sounds.setVolume(vol);
          const slider = document.getElementById('sliderSoundVolume');
          if (slider) slider.value = vol;
          const valLabel = document.getElementById('valSoundVolume');
          if (valLabel) valLabel.innerText = Math.round(vol * 100) + '%';
        }
      }

      const savedDiff = localStorage.getItem('flappy_difficulty');
      if (savedDiff && ['easy', 'normal', 'hard', 'chaos'].includes(savedDiff)) {
        this.difficulty = savedDiff;
      } else {
        this.difficulty = 'normal';
      }
      document.querySelectorAll('.diff-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.diff === this.difficulty);
      });

      const savedParticles = localStorage.getItem('flappy_particles');
      if (savedParticles && ['low', 'medium', 'high'].includes(savedParticles)) {
        this.particleSettings = savedParticles;
      } else {
        this.particleSettings = 'medium';
      }
      document.querySelectorAll('#particlesToggleGroup .toggle-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.val === this.particleSettings);
      });

      // Ensure selected items are valid in database
      const validSkins = CUSTOM_ITEMS.skins.map(s => s.id);
      const validThemes = CUSTOM_ITEMS.themes.map(t => t.id);
      const validPipes = CUSTOM_ITEMS.pipes.map(p => p.id);

      if (!validSkins.includes(this.selected.skin)) this.selected.skin = 'skin_classic';
      if (!validThemes.includes(this.selected.theme)) this.selected.theme = 'theme_day';
      if (!validPipes.includes(this.selected.pipe)) this.selected.pipe = 'pipe_classic';

      // Ensure inventory contains selected items
      if (!this.inventory.skins.includes(this.selected.skin)) this.inventory.skins.push(this.selected.skin);
      if (!this.inventory.themes.includes(this.selected.theme)) this.inventory.themes.push(this.selected.theme);
      if (!this.inventory.pipes.includes(this.selected.pipe)) this.inventory.pipes.push(this.selected.pipe);
    } catch(e) {
      console.warn("Failed to load local storage save: ", e);
      this.inventory = { skins: ['skin_classic'], themes: ['theme_day'], pipes: ['pipe_classic'] };
      this.selected = { skin: 'skin_classic', theme: 'theme_day', pipe: 'pipe_classic' };
      this.stars = 0;
      this.difficulty = 'normal';
      this.particleSettings = 'medium';
    }
  }

  saveGameData() {
    try {
      localStorage.setItem('flappy_inventory', JSON.stringify(this.inventory));
      localStorage.setItem('flappy_selected', JSON.stringify(this.selected));
      localStorage.setItem('flappy_stars', this.stars.toString());
      localStorage.setItem('flappy_stats', JSON.stringify(this.stats));
    } catch(e) {
      console.warn("Failed to save local storage: ", e);
    }
  }

  resetAllSaveData() {
    try {
      localStorage.clear();
      this.inventory = { skins: ['skin_classic'], themes: ['theme_day'], pipes: ['pipe_classic'] };
      this.selected = { skin: 'skin_classic', theme: 'theme_day', pipe: 'pipe_classic' };
      this.stars = 0;
      this.stats = { highScore: 0, gamesPlayed: 0, totalFlaps: 0, starsCollected: 0, pipesCleared: 0, starsSpent: 0 };
      this.difficulty = 'normal';
      this.particleSettings = 'medium';
      
      sounds.setVolume(0.5);
      
      this.saveGameData();
      
      // Update UI elements
      document.getElementById('sliderSoundVolume').value = 0.5;
      document.getElementById('valSoundVolume').innerText = '50%';
      document.getElementById('menuBestScore').innerText = '0';
      document.getElementById('menuTotalStars').innerText = '0';
      
      document.querySelectorAll('.diff-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.diff === 'normal');
      });
      document.querySelectorAll('#particlesToggleGroup .toggle-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.val === 'medium');
      });

      this.populateShop();
      this.updateStatsUI();
      sounds.playClick();
      alert("All game progress has been reset.");
    } catch(e) {}
  }


  // ----------------------------------------------------
  // EVENT LISTENERS & RESIZE
  // ----------------------------------------------------
  setupUI() {
    // Sync HUD and Start Screens
    document.getElementById('menuBestScore').innerText = this.stats.highScore;
    document.getElementById('menuTotalStars').innerText = this.stars;
    
    // Load shop layout
    this.populateShop();
    this.updateStatsUI();
  }

  bindEvents() {
    window.addEventListener('resize', () => this.resizeCanvas());

    // Tap/Click to play/flap logic
    const handleGameAction = (e) => {
      // Prevent flap trigger if clicking UI panel items
      if (this.state === 'PLAYING') {
        this.flapBird();
      } else if (this.state === 'MENU' && e.target === this.canvas) {
        // Fallback context activation
        sounds.init();
      }
    };

    this.canvas.addEventListener('mousedown', handleGameAction);
    this.canvas.addEventListener('touchstart', (e) => {
      e.preventDefault();
      handleGameAction(e);
    }, { passive: false });

    window.addEventListener('keydown', (e) => {
      if (e.code === 'Space' || e.code === 'ArrowUp') {
        e.preventDefault();
        if (this.state === 'PLAYING') {
          this.flapBird();
        } else if (this.state === 'MENU' && document.getElementById('menuPanel').classList.contains('active')) {
          this.startGame();
        } else if (this.state === 'GAMEOVER' && document.getElementById('gameOverPanel').classList.contains('active')) {
          this.startGame();
        }
      }
    });

    // Button Bindings
    document.getElementById('btnPlay').onclick = () => this.startGame();
    document.getElementById('btnRestart').onclick = () => this.startGame();
    
    document.getElementById('btnShop').onclick = () => this.openPanel('shopPanel');
    document.getElementById('btnShopBack').onclick = () => this.closeCurrentPanel();

    document.getElementById('btnStats').onclick = () => {
      this.updateStatsUI();
      this.openPanel('statsPanel');
    };
    document.getElementById('btnStatsBack').onclick = () => this.closeCurrentPanel();
    document.getElementById('btnResetStats').onclick = () => {
      if (confirm("Reset current statistics? High score & inventory will be kept.")) {
        this.stats.gamesPlayed = 0;
        this.stats.totalFlaps = 0;
        this.stats.starsCollected = 0;
        this.stats.pipesCleared = 0;
        this.stats.starsSpent = 0;
        this.saveGameData();
        this.updateStatsUI();
        sounds.playClick();
      }
    };

    document.getElementById('btnSettings').onclick = () => this.openPanel('settingsPanel');
    document.getElementById('btnSettingsBack').onclick = () => this.closeCurrentPanel();
    
    document.getElementById('btnResetAll').onclick = () => {
      if (confirm("WARNING: This will delete ALL progress, including high scores, skins, and star balance! Continue?")) {
        this.resetAllSaveData();
      }
    };

    document.getElementById('btnGoMenu').onclick = () => this.goToMenu();

    // Volume Slider
    document.getElementById('sliderSoundVolume').oninput = (e) => {
      const vol = parseFloat(e.target.value);
      sounds.setVolume(vol);
      document.getElementById('valSoundVolume').innerText = Math.round(vol * 100) + '%';
      localStorage.setItem('flappy_volume', vol.toString());
    };

    // Shop Tabs Switching
    document.querySelectorAll('.tab-btn').forEach(btn => {
      btn.onclick = () => {
        sounds.playClick();
        document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
        document.querySelectorAll('.tab-pane').forEach(p => p.classList.add('hidden'));
        btn.classList.add('active');
        const tab = btn.dataset.tab;
        if (tab === 'skins') document.getElementById('tabContentSkins').classList.remove('hidden');
        if (tab === 'themes') document.getElementById('tabContentThemes').classList.remove('hidden');
        if (tab === 'pipes') document.getElementById('tabContentPipes').classList.remove('hidden');
      };
    });

    // Difficulty Options Switching
    document.querySelectorAll('.diff-btn').forEach(btn => {
      btn.onclick = () => {
        sounds.playClick();
        document.querySelectorAll('.diff-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        this.difficulty = btn.dataset.diff;
        localStorage.setItem('flappy_difficulty', this.difficulty);
      };
    });

    // Particle settings toggle
    document.querySelectorAll('#particlesToggleGroup .toggle-btn').forEach(btn => {
      btn.onclick = () => {
        sounds.playClick();
        document.querySelectorAll('#particlesToggleGroup .toggle-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        this.particleSettings = btn.dataset.val;
        this.particles.intensity = this.particleSettings;
        localStorage.setItem('flappy_particles', this.particleSettings);
      };
    });
  }

  resizeCanvas() {
    const parent = this.canvas.parentElement;
    const ratio = CANVAS_WIDTH / CANVAS_HEIGHT;
    let w = parent.clientWidth;
    let h = parent.clientHeight;
    
    // Fit canvas aspect ratio to center container
    if (w / h > ratio) {
      w = h * ratio;
    } else {
      h = w / ratio;
    }
  }


  // ----------------------------------------------------
  // PANEL UTILITIES
  // ----------------------------------------------------
  openPanel(panelId) {
    sounds.playClick();
    sounds.init(); // Initialize audio context on UI interaction
    document.querySelectorAll('.panel').forEach(p => {
      p.classList.remove('active');
      p.classList.add('hidden');
    });
    const target = document.getElementById(panelId);
    target.classList.remove('hidden');
    target.classList.add('active');
  }

  closeCurrentPanel() {
    sounds.playClick();
    document.querySelectorAll('.panel').forEach(p => {
      p.classList.remove('active');
      p.classList.add('hidden');
    });
    const menu = document.getElementById('menuPanel');
    menu.classList.remove('hidden');
    menu.classList.add('active');
  }

  updateStatsUI() {
    document.getElementById('statHighScore').innerText = this.stats.highScore;
    document.getElementById('statGamesPlayed').innerText = this.stats.gamesPlayed;
    document.getElementById('statTotalFlaps').innerText = this.stats.totalFlaps;
    document.getElementById('statStarsCollected').innerText = this.stats.starsCollected;
    document.getElementById('statPipesCleared').innerText = this.stats.pipesCleared;
    document.getElementById('statStarsSpent').innerText = this.stats.starsSpent;
  }

  // ----------------------------------------------------
  // SHOP POPULATION AND CARD CLICKS
  // ----------------------------------------------------
  populateShop() {
    const skinsGrid = document.getElementById('skinsGrid');
    const themesGrid = document.getElementById('themesGrid');
    const pipesGrid = document.getElementById('pipesGrid');
    
    document.getElementById('shopStars').innerText = this.stars;

    skinsGrid.innerHTML = '';
    themesGrid.innerHTML = '';
    pipesGrid.innerHTML = '';

    // Generate cards for Skins
    CUSTOM_ITEMS.skins.forEach(item => {
      const isUnlocked = this.inventory.skins.includes(item.id);
      const isSelected = this.selected.skin === item.id;
      skinsGrid.appendChild(this.createShopCard(item, isUnlocked, isSelected));
    });

    // Generate cards for Themes
    CUSTOM_ITEMS.themes.forEach(item => {
      const isUnlocked = this.inventory.themes.includes(item.id);
      const isSelected = this.selected.theme === item.id;
      themesGrid.appendChild(this.createShopCard(item, isUnlocked, isSelected));
    });

    // Generate cards for Pipes
    CUSTOM_ITEMS.pipes.forEach(item => {
      const isUnlocked = this.inventory.pipes.includes(item.id);
      const isSelected = this.selected.pipe === item.id;
      pipesGrid.appendChild(this.createShopCard(item, isUnlocked, isSelected));
    });

    // Render previews for newly generated shop cards
    this.renderShopPreviews();
  }

  createShopCard(item, isUnlocked, isSelected) {
    const card = document.createElement('div');
    card.className = `shop-card ${isSelected ? 'selected' : ''} ${isUnlocked ? 'unlocked' : ''}`;
    card.dataset.id = item.id;
    card.dataset.type = item.type;

    let priceTag = `<div class="item-price">⭐ ${item.price}</div>`;
    let statusText = `<div class="item-status">Unlock</div>`;
    
    if (isUnlocked) {
      priceTag = '';
      statusText = `<div class="item-status">${isSelected ? 'Equipped' : 'Equip'}</div>`;
    }

    card.innerHTML = `
      <div class="preview-box">
        <canvas class="preview-canvas" width="80" height="60" data-id="${item.id}" data-type="${item.type}"></canvas>
      </div>
      <div class="item-name">${item.name}</div>
      ${priceTag}
      ${statusText}
    `;

    card.onclick = () => this.handleShopItemClick(item, isUnlocked);
    return card;
  }

  handleShopItemClick(item, isAlreadyUnlocked) {
    sounds.init();
    if (isAlreadyUnlocked) {
      // Equip item
      if (item.type === 'skin') this.selected.skin = item.id;
      if (item.type === 'theme') this.selected.theme = item.id;
      if (item.type === 'pipe') this.selected.pipe = item.id;
      
      sounds.playClick();
      this.saveGameData();
      this.populateShop();
    } else {
      // Try to purchase
      if (this.stars >= item.price) {
        if (confirm(`Buy "${item.name}" for ${item.price} Stars?`)) {
          this.stars -= item.price;
          this.stats.starsSpent += item.price;
          
          if (item.type === 'skin') this.inventory.skins.push(item.id);
          if (item.type === 'theme') this.inventory.themes.push(item.id);
          if (item.type === 'pipe') this.inventory.pipes.push(item.id);
          
          // Auto-equip on purchase
          if (item.type === 'skin') this.selected.skin = item.id;
          if (item.type === 'theme') this.selected.theme = item.id;
          if (item.type === 'pipe') this.selected.pipe = item.id;

          sounds.playCoin();
          this.saveGameData();
          this.populateShop();
          document.getElementById('menuTotalStars').innerText = this.stars;
        }
      } else {
        sounds.playHit();
        alert("Not enough Stars! Play the game to collect more stars.");
      }
    }
  }


  // ----------------------------------------------------
  // MINI-PREVIEWS RENDERING FOR SHOP ITEMS
  // ----------------------------------------------------
  renderShopPreviews() {
    // Delay slightly to let fonts load if needed
    setTimeout(() => {
      const canvases = document.querySelectorAll('.preview-canvas');
      canvases.forEach(canvas => {
        const id = canvas.dataset.id;
        const type = canvas.dataset.type;
        const ctx = canvas.getContext('2d');
        const w = canvas.width;
        const h = canvas.height;

        ctx.clearRect(0,0,w,h);

        // 1. Draw mini themed background
        let themeToDraw = this.selected.theme;
        if (type === 'theme') themeToDraw = id;
        this.drawBackgroundCore(ctx, w, h, themeToDraw, 0);

        // 2. Draw items based on tab category
        if (type === 'skin') {
          // Draw the skin centered
          this.drawBirdCore(ctx, w / 2, h / 2 + 3, 14, 0, id, 0);
        } else if (type === 'theme') {
          // Keep background background only, maybe draw small hills
        } else if (type === 'pipe') {
          // Draw top and bottom mini pipes
          this.drawPipeCore(ctx, 15, -10, 16, 35, 'top', id);
          this.drawPipeCore(ctx, 45, 30, 16, 40, 'bottom', id);
        }
      });
    }, 150);
  }


  // ----------------------------------------------------
  // GAMEPLAY ENGINE FLOW
  // ----------------------------------------------------
  goToMenu() {
    sounds.playClick();
    this.state = 'MENU';
    document.getElementById('gameOverPanel').classList.remove('active');
    document.getElementById('gameHUD').classList.add('hidden');
    
    // Refresh main menu stats
    document.getElementById('menuBestScore').innerText = this.stats.highScore;
    document.getElementById('menuTotalStars').innerText = this.stars;
    
    this.openPanel('menuPanel');
  }

  startGame() {
    sounds.init();
    sounds.resume();
    sounds.playJump();

    this.state = 'PLAYING';
    
    // Hide UI overlays
    document.querySelectorAll('.panel').forEach(p => {
      p.classList.remove('active');
      p.classList.add('hidden');
    });
    document.getElementById('gameHUD').classList.remove('hidden');
    document.getElementById('hudInstructions').classList.remove('hidden');

    // Reset game variables
    const diff = DIFFICULTY_SETTINGS[this.difficulty];
    this.bird.y = 300;
    this.bird.velocity = -2;
    this.bird.angle = 0;
    
    this.score = 0;
    this.starsEarnedThisRun = 0;
    this.pipes = [];
    this.starsList = [];
    this.particles.clear();
    
    document.getElementById('hudScore').innerText = '0';
    document.getElementById('hudStars').innerText = this.stars.toString();

    // Reset camera shakes
    this.screenShakeTime = 0;
    this.screenShakeIntensity = 0;
    this.flashAlpha = 0;

    // Spawn first pipe
    this.spawnPipePair(CANVAS_WIDTH + 150);
  }

  flapBird() {
    const diff = DIFFICULTY_SETTINGS[this.difficulty];
    this.bird.velocity = diff.jump;
    sounds.playJump();
    this.stats.totalFlaps++;
    
    // Spawn jumping dust cloud behind bird
    this.particles.spawnJumpPuff(this.bird.x - 10, this.bird.y);
    
    // Hide startup instruction helper
    document.getElementById('hudInstructions').classList.add('hidden');
  }

  spawnPipePair(startX) {
    const diff = DIFFICULTY_SETTINGS[this.difficulty];
    const pipeWidth = 72;
    const gap = diff.gap;
    
    // Determine heights
    const minHeight = 80;
    const maxHeight = CANVAS_HEIGHT - gap - minHeight - 100; // Floor height is ~100
    const topHeight = Math.floor(Math.random() * (maxHeight - minHeight) + minHeight);
    const bottomHeight = CANVAS_HEIGHT - gap - topHeight;

    const pipeData = {
      x: startX,
      width: pipeWidth,
      topHeight: topHeight,
      bottomHeight: bottomHeight,
      gapY: topHeight, // y coord of top gap edge
      gapHeight: gap,
      passed: false
    };

    // Chaos Mode specifics: Shifting/Moving pipes
    if (this.difficulty === 'chaos') {
      pipeData.dir = Math.random() > 0.5 ? 1 : -1;
      pipeData.speed = Math.random() * 0.9 + 0.4;
      pipeData.minGapY = 60;
      pipeData.maxGapY = CANVAS_HEIGHT - gap - 120;
    }

    this.pipes.push(pipeData);

    // Spawn star in between gap with a 50% probability
    if (Math.random() > 0.45) {
      this.starsList.push({
        x: startX + pipeWidth / 2,
        y: topHeight + gap / 2,
        radius: 12,
        collected: false,
        pulseOffset: Math.random() * Math.PI * 2
      });
    }
  }

  triggerCrash() {
    this.state = 'GAMEOVER';
    sounds.playHit();
    
    // Flash & Camera shake values
    this.flashAlpha = 0.85;
    this.screenShakeTime = 20;
    this.screenShakeIntensity = 12;

    this.particles.spawnCrashExplosion(this.bird.x, this.bird.y, this.selected.skin);

    // Accumulate Stats
    this.stats.gamesPlayed++;
    this.stars += this.starsEarnedThisRun;
    this.stats.starsCollected += this.starsEarnedThisRun;

    if (this.score > this.stats.highScore) {
      this.stats.highScore = this.score;
    }

    this.saveGameData();

    // Populate GameOver Panel
    document.getElementById('goScore').innerText = this.score;
    document.getElementById('goBestScore').innerText = this.stats.highScore;
    document.getElementById('goStarsEarned').innerText = `⭐ +${this.starsEarnedThisRun}`;

    // Show panel
    setTimeout(() => {
      this.openPanel('gameOverPanel');
    }, 900);
  }


  // ----------------------------------------------------
  // UPDATE TICK
  // ----------------------------------------------------
  tick(timestamp) {
    if (!this.lastTime) this.lastTime = timestamp;
    let dt = (timestamp - this.lastTime) / 16.666; // Normalized to 60fps
    if (dt > 4) dt = 4; // Caps maximum lag leaps
    this.lastTime = timestamp;

    this.update(dt);
    this.draw();

    requestAnimationFrame((t) => this.tick(t));
  }

  update(dt) {
    const diff = DIFFICULTY_SETTINGS[this.difficulty];

    // Screen Shake Fade
    if (this.screenShakeTime > 0) {
      this.screenShakeTime -= dt;
    }
    // White crash flash fade
    if (this.flashAlpha > 0) {
      this.flashAlpha = Math.max(0, this.flashAlpha - 0.05 * dt);
    }

    if (this.state === 'PLAYING') {
      // 1. Move background offsets
      this.bgOffset = (this.bgOffset - diff.speed * 0.4 * dt) % CANVAS_WIDTH;

      // 2. Physics on Bird
      this.bird.velocity += diff.gravity * dt;
      this.bird.y += this.bird.velocity * dt;
      this.bird.wingTimer += 0.2 * dt;

      // Angle rotations based on vertical velocity
      if (this.bird.velocity < 3) {
        this.bird.angle = Math.max(-0.4, this.bird.angle - 0.1 * dt);
      } else {
        this.bird.angle = Math.min(Math.PI / 2.2, this.bird.angle + 0.08 * dt);
      }

      // Check boundary limits
      if (this.bird.y - this.bird.radius < 0) {
        this.bird.y = this.bird.radius;
        this.bird.velocity = 0.5;
      }
      
      // Bottom floor collision triggers crash (ground level is CANVAS_HEIGHT - 85)
      const floorLevel = CANVAS_HEIGHT - 85;
      if (this.bird.y + this.bird.radius >= floorLevel) {
        this.bird.y = floorLevel - this.bird.radius;
        this.triggerCrash();
        return;
      }

      // 3. Spawn trailing particles
      this.particles.spawnTrail(this.bird.x - 12, this.bird.y, this.selected.skin, this.selected.theme);

      // 4. Update Pipes
      for (let i = this.pipes.length - 1; i >= 0; i--) {
        const pipe = this.pipes[i];
        pipe.x -= diff.speed * dt;

        // Shift up and down in Chaos mode
        if (this.difficulty === 'chaos' && pipe.dir) {
          pipe.gapY += pipe.dir * pipe.speed * dt;
          if (pipe.gapY < pipe.minGapY || pipe.gapY > pipe.maxGapY) {
            pipe.dir *= -1; // Bounce
          }
          // Recalculate heights
          pipe.topHeight = pipe.gapY;
          pipe.bottomHeight = CANVAS_HEIGHT - pipe.gapHeight - pipe.topHeight;
        }

        // Collision Check
        if (this.checkCollision(this.bird, pipe)) {
          this.triggerCrash();
          return;
        }

        // Passed/Score trigger
        if (!pipe.passed && pipe.x + pipe.width < this.bird.x) {
          pipe.passed = true;
          this.score++;
          this.stats.pipesCleared++;
          sounds.playScore();
          document.getElementById('hudScore').innerText = this.score;
        }

        // Cleanup
        if (pipe.x + pipe.width < -100) {
          this.pipes.splice(i, 1);
        }
      }

      // Spawn next pipe
      if (this.pipes.length > 0) {
        const lastPipe = this.pipes[this.pipes.length - 1];
        if (lastPipe.x < CANVAS_WIDTH - 210) {
          this.spawnPipePair(CANVAS_WIDTH);
        }
      }

      // 5. Update Collectible Stars
      for (let i = this.starsList.length - 1; i >= 0; i--) {
        const star = this.starsList[i];
        star.x -= diff.speed * dt;

        // Bouncing animation height modification
        star.pulseOffset += 0.08 * dt;

        // Check collection collision
        const dist = Math.hypot(this.bird.x - star.x, this.bird.y - (star.y + Math.sin(star.pulseOffset) * 4));
        if (!star.collected && dist < this.bird.radius + star.radius) {
          star.collected = true;
          this.starsEarnedThisRun++;
          sounds.playCoin();
          this.particles.spawnStarCollect(star.x, star.y);
          document.getElementById('hudStars').innerText = (this.stars + this.starsEarnedThisRun).toString();
        }

        // Cleanup
        if (star.x + star.radius < -50 || star.collected) {
          this.starsList.splice(i, 1);
        }
      }
    } else {
      // Idle float for Bird in Menu / Game Over panels (drawn beneath UI overlays)
      this.bgOffset = (this.bgOffset - 0.5 * dt) % CANVAS_WIDTH;
      const now = Date.now();
      this.bird.y = 350 + Math.sin(now * 0.004) * 12;
      this.bird.angle = Math.sin(now * 0.003) * 0.15;
      this.bird.wingTimer += 0.1 * dt;
    }

    // Always update particles
    this.particles.update(dt);
  }

  checkCollision(bird, pipe) {
    const bx = bird.x;
    const by = bird.y;
    const br = bird.radius - 2; // Slight buffer space for fairer gameplay

    // 1. Top pipe rectangle bounds
    const tx1 = pipe.x;
    const tx2 = pipe.x + pipe.width;
    const ty1 = 0;
    const ty2 = pipe.topHeight;

    // 2. Bottom pipe rectangle bounds
    const bx1 = pipe.x;
    const bx2 = pipe.x + pipe.width;
    const by1 = CANVAS_HEIGHT - pipe.bottomHeight;
    const by2 = CANVAS_HEIGHT;

    // Simple circle-to-AABB bounding box calculation
    const collidesWithRect = (x1, y1, x2, y2) => {
      const closestX = Math.max(x1, Math.min(bx, x2));
      const closestY = Math.max(y1, Math.min(by, y2));
      const distance = Math.hypot(bx - closestX, by - closestY);
      return distance < br;
    };

    return collidesWithRect(tx1, ty1, tx2, ty2) || collidesWithRect(bx1, by1, bx2, by2);
  }


  // ----------------------------------------------------
  // DRAW PIPELINE
  // ----------------------------------------------------
  draw() {
    this.ctx.save();
    
    // Camera shake rendering matrix shift
    if (this.screenShakeTime > 0) {
      const dx = (Math.random() * 2 - 1) * this.screenShakeIntensity;
      const dy = (Math.random() * 2 - 1) * this.screenShakeIntensity;
      this.ctx.translate(dx, dy);
    }

    // 1. Background
    this.drawBackgroundCore(this.ctx, CANVAS_WIDTH, CANVAS_HEIGHT, this.selected.theme, this.bgOffset);

    // 2. Obstacle Pipes
    this.pipes.forEach(pipe => {
      this.drawPipeCore(this.ctx, pipe.x, 0, pipe.width, pipe.topHeight, 'top', this.selected.pipe);
      this.drawPipeCore(this.ctx, pipe.x, CANVAS_HEIGHT - pipe.bottomHeight, pipe.width, pipe.bottomHeight, 'bottom', this.selected.pipe);
    });

    // 3. Collectibles (Stars)
    this.starsList.forEach(star => {
      const hoverY = star.y + Math.sin(star.pulseOffset) * 5;
      this.drawStarCore(this.ctx, star.x, hoverY, star.radius);
    });

    // 4. Particle Effects
    this.particles.draw(this.ctx);

    // 5. Player Bird
    if (this.state === 'PLAYING' || this.state === 'MENU') {
      this.drawBirdCore(this.ctx, this.bird.x, this.bird.y, this.bird.radius, this.bird.angle, this.selected.skin, this.bird.wingTimer);
    }

    // 6. Draw Floor Line Ground (always matches theme)
    this.drawGroundCore(this.ctx, CANVAS_WIDTH, CANVAS_HEIGHT, this.selected.theme, this.bgOffset);

    // 7. Full screen white flash on collision impact
    if (this.flashAlpha > 0) {
      this.ctx.fillStyle = `rgba(255, 255, 255, ${this.flashAlpha})`;
      this.ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    }

    this.ctx.restore();
  }

  // ----------------------------------------------------
  // CORE BACKGROUND RENDERERS
  // ----------------------------------------------------
  drawBackgroundCore(ctx, w, h, themeId, bgOffset) {
    if (themeId === 'theme_day') {
      // Sunny Sky Gradient
      const skyGrad = ctx.createLinearGradient(0, 0, 0, h);
      skyGrad.addColorStop(0, '#53bfe8');
      skyGrad.addColorStop(0.7, '#c2f1fc');
      skyGrad.addColorStop(1, '#e3f7fa');
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, w, h);

      // Procedural Clouds
      ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
      const drawCloud = (cx, cy, scale) => {
        ctx.beginPath();
        ctx.arc(cx, cy, 20*scale, 0, Math.PI*2);
        ctx.arc(cx + 15*scale, cy - 10*scale, 25*scale, 0, Math.PI*2);
        ctx.arc(cx + 40*scale, cy, 20*scale, 0, Math.PI*2);
        ctx.arc(cx + 25*scale, cy + 10*scale, 20*scale, 0, Math.PI*2);
        ctx.fill();
      };
      // Scrolling Cloud Layer
      ctx.save();
      ctx.translate(bgOffset * 0.15, 0);
      drawCloud(100, 180, 1.2);
      drawCloud(360, 100, 0.9);
      drawCloud(560, 220, 1.5);
      drawCloud(800, 120, 1.0);
      ctx.restore();

      // Scrolling Hills (Distant)
      ctx.fillStyle = '#8bd048';
      ctx.beginPath();
      ctx.arc(w/2 + bgOffset * 0.3, h - 120, 280, Math.PI, 0);
      ctx.arc(w/2 + 300 + bgOffset * 0.3, h - 90, 240, Math.PI, 0);
      ctx.fill();

    } else if (themeId === 'theme_synthwave') {
      // Dark space sunset grid gradient
      const darkGrad = ctx.createLinearGradient(0, 0, 0, h);
      darkGrad.addColorStop(0, '#0a051d');
      darkGrad.addColorStop(0.55, '#35123d');
      darkGrad.addColorStop(0.85, '#a12361');
      darkGrad.addColorStop(1, '#ec4899');
      ctx.fillStyle = darkGrad;
      ctx.fillRect(0, 0, w, h);

      // Starfield dots
      ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
      ctx.fillRect(80, 50, 2, 2);
      ctx.fillRect(160, 120, 1.5, 1.5);
      ctx.fillRect(280, 70, 2.5, 2.5);
      ctx.fillRect(360, 180, 2, 2);
      ctx.fillRect(40, 220, 1, 1);

      // Cyber Neon Split-Sun
      const sx = w / 2;
      const sy = h - 210;
      const sRadius = 75;
      
      const sunGrad = ctx.createLinearGradient(0, sy - sRadius, 0, sy + sRadius);
      sunGrad.addColorStop(0, '#f43f5e');
      sunGrad.addColorStop(1, '#fbbf24');
      ctx.save();
      ctx.fillStyle = sunGrad;
      // Draw split circle slices
      for (let i = 0; i < 9; i++) {
        const top = sy - sRadius + (i * 17);
        const height = 13 - (i * 0.7); // Slices get thinner at the bottom
        ctx.beginPath();
        ctx.arc(sx, sy, sRadius, 0, Math.PI * 2);
        ctx.clip();
        ctx.fillRect(sx - sRadius, top, sRadius * 2, height);
      }
      ctx.restore();

      // Neon Skyline Silhouettes (distant)
      ctx.save();
      ctx.translate(bgOffset * 0.2, 0);
      ctx.fillStyle = '#220831';
      const drawBuilding = (bx, bWidth, bHeight) => {
        ctx.fillRect(bx, h - 85 - bHeight, bWidth, bHeight);
        // Antennas
        ctx.lineWidth = 1;
        ctx.strokeStyle = '#ec4899';
        ctx.beginPath();
        ctx.moveTo(bx + bWidth/2, h - 85 - bHeight);
        ctx.lineTo(bx + bWidth/2, h - 85 - bHeight - 12);
        ctx.stroke();
      };
      drawBuilding(20, 45, 120);
      drawBuilding(90, 60, 160);
      drawBuilding(170, 40, 95);
      drawBuilding(240, 50, 140);
      drawBuilding(310, 70, 180);
      drawBuilding(410, 40, 110);
      drawBuilding(500, 50, 140);
      ctx.restore();

    } else if (themeId === 'theme_ocean') {
      // Underwater Deep Gradient
      const waterGrad = ctx.createLinearGradient(0, 0, 0, h);
      waterGrad.addColorStop(0, '#001a2d');
      waterGrad.addColorStop(0.65, '#023758');
      waterGrad.addColorStop(1, '#0c5c8f');
      ctx.fillStyle = waterGrad;
      ctx.fillRect(0, 0, w, h);

      // Light shafts from top
      ctx.fillStyle = 'rgba(255, 255, 255, 0.04)';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(120, 0);
      ctx.lineTo(240, h);
      ctx.lineTo(0, h);
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(200, 0);
      ctx.lineTo(340, 0);
      ctx.lineTo(440, h);
      ctx.lineTo(260, h);
      ctx.fill();

      // Deep bubbles rising
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
      ctx.lineWidth = 1;
      const bubbleSeed = Math.floor(Date.now() * 0.001);
      const drawBubbleBg = (bx, by, br) => {
        ctx.beginPath();
        ctx.arc(bx, by, br, 0, Math.PI * 2);
        ctx.stroke();
      };
      drawBubbleBg(60, (h - 100 - (Date.now()*0.02) % 400), 5);
      drawBubbleBg(180, (h - 100 - (Date.now()*0.03 + 120) % 500), 7);
      drawBubbleBg(340, (h - 100 - (Date.now()*0.025 + 240) % 450), 4);
      drawBubbleBg(400, (h - 100 - (Date.now()*0.035) % 600), 6);

    } else if (themeId === 'theme_forest') {
      // Magic Twilight Gradient
      const twilightGrad = ctx.createLinearGradient(0, 0, 0, h);
      twilightGrad.addColorStop(0, '#080512');
      twilightGrad.addColorStop(0.65, '#12142e');
      twilightGrad.addColorStop(1, '#1b3240');
      ctx.fillStyle = twilightGrad;
      ctx.fillRect(0, 0, w, h);

      // Forest Silhouette layer
      ctx.save();
      ctx.translate(bgOffset * 0.18, 0);
      ctx.fillStyle = '#0a0d1c';
      
      const drawTree = (tx, ty, scale) => {
        ctx.beginPath();
        ctx.moveTo(tx, ty);
        ctx.lineTo(tx - 30 * scale, ty + 120 * scale);
        ctx.lineTo(tx - 10 * scale, ty + 120 * scale);
        ctx.lineTo(tx - 45 * scale, ty + 200 * scale);
        ctx.lineTo(tx + 45 * scale, ty + 200 * scale);
        ctx.lineTo(tx + 10 * scale, ty + 120 * scale);
        ctx.lineTo(tx + 30 * scale, ty + 120 * scale);
        ctx.closePath();
        ctx.fill();
      };
      drawTree(60, h - 280, 0.95);
      drawTree(160, h - 330, 1.2);
      drawTree(280, h - 290, 1.0);
      drawTree(380, h - 340, 1.15);
      drawTree(500, h - 280, 0.9);
      ctx.restore();

      // Soft fireflies drifting
      const time = Date.now() * 0.001;
      ctx.fillStyle = '#d9f99d';
      const drawFirefly = (fx, fy) => {
        const glow = Math.abs(Math.sin(time + fx)) * 3;
        ctx.shadowBlur = glow * 2;
        ctx.shadowColor = '#d9f99d';
        ctx.beginPath();
        ctx.arc(fx + Math.cos(time + fy) * 8, fy + Math.sin(time + fx) * 5, 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0; // Reset
      };
      drawFirefly(70, 320);
      drawFirefly(220, 240);
      drawFirefly(330, 380);
    }
  }

  // ----------------------------------------------------
  // CORE BIRD SKINS RENDERERS
  // ----------------------------------------------------
  drawBirdCore(ctx, bx, by, br, angle, skinId, wingTimer) {
    ctx.save();
    ctx.translate(bx, by);
    ctx.rotate(angle);

    const flapState = Math.sin(wingTimer) * 5; // Flapping cycle offset

    if (skinId === 'skin_classic') {
      // 1. CLASSIC YELLOW BIRD
      // Yellow circular body
      ctx.fillStyle = '#facc15';
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, 0, br, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Wing (rotating/flapping)
      ctx.save();
      ctx.translate(-br * 0.4, flapState * 0.3);
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.ellipse(0, 0, 9, 6, -flapState * 0.1, 0, Math.PI*2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      // Beak (Orange)
      ctx.fillStyle = '#f97316';
      ctx.beginPath();
      ctx.moveTo(br - 2, -4);
      ctx.lineTo(br + 10, 1);
      ctx.lineTo(br - 1, 6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Big Eye
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(br * 0.35, -br * 0.3, br * 0.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      
      // Pupil
      ctx.fillStyle = '#000000';
      ctx.beginPath();
      ctx.arc(br * 0.45, -br * 0.3, br * 0.15, 0, Math.PI * 2);
      ctx.fill();

    } else if (skinId === 'skin_cyber') {
      // 2. CYBER NEON GLOW BIRD
      ctx.shadowBlur = 12;
      ctx.shadowColor = '#00ffff';
      ctx.fillStyle = '#0d0d17';
      ctx.strokeStyle = '#00ffff';
      ctx.lineWidth = 3;
      
      ctx.beginPath();
      ctx.arc(0, 0, br, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Cyber wing
      ctx.save();
      ctx.translate(-br * 0.4, flapState * 0.2);
      ctx.strokeStyle = '#ec4899'; // Contrast glowing pink wing
      ctx.shadowColor = '#ec4899';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-5, 0);
      ctx.lineTo(8, -flapState - 4);
      ctx.lineTo(0, 8);
      ctx.closePath();
      ctx.stroke();
      ctx.restore();

      // Cyber visor glow bar instead of eye
      ctx.fillStyle = '#00ffff';
      ctx.shadowBlur = 15;
      ctx.shadowColor = '#00ffff';
      ctx.fillRect(br * 0.1, -br * 0.4, br * 0.7, 5);

    } else if (skinId === 'skin_bat') {
      // 3. BAT BIRD (DARK COWL HERO)
      ctx.fillStyle = '#1f2937';
      ctx.strokeStyle = '#000';
      ctx.lineWidth = 2.5;

      ctx.beginPath();
      ctx.arc(0, 0, br, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Cowl pointed ears
      ctx.fillStyle = '#111827';
      ctx.beginPath();
      ctx.moveTo(-br * 0.6, -br * 0.7);
      ctx.lineTo(-br * 0.3, -br - 5);
      ctx.lineTo(0, -br * 0.7);
      ctx.moveTo(br * 0.1, -br * 0.8);
      ctx.lineTo(br * 0.4, -br - 4);
      ctx.lineTo(br * 0.6, -br * 0.7);
      ctx.fill();
      ctx.stroke();

      // Dark cape wing
      ctx.save();
      ctx.translate(-br * 0.5, flapState * 0.3);
      ctx.fillStyle = '#111827';
      ctx.beginPath();
      ctx.moveTo(-6, -4);
      ctx.lineTo(8, flapState);
      ctx.lineTo(-2, 10);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      // White superhero eye slits
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(br * 0.2, -br * 0.3);
      ctx.lineTo(br * 0.6, -br * 0.4);
      ctx.lineTo(br * 0.5, -br * 0.2);
      ctx.closePath();
      ctx.fill();

      // Golden chest emblem circle
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.arc(-2, br*0.4, 4, 0, Math.PI*2);
      ctx.fill();

    } else if (skinId === 'skin_ufo') {
      // 4. COSMIC FLYING SAUCER
      // Tractor beam underneath
      ctx.save();
      const beamGrad = ctx.createLinearGradient(0, br, 0, br + 35);
      beamGrad.addColorStop(0, 'rgba(0, 240, 255, 0.45)');
      beamGrad.addColorStop(1, 'rgba(0, 240, 255, 0)');
      ctx.fillStyle = beamGrad;
      ctx.beginPath();
      ctx.moveTo(-br * 0.7, br);
      ctx.lineTo(br * 0.7, br);
      ctx.lineTo(br * 1.5, br + 30);
      ctx.lineTo(-br * 1.5, br + 30);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // Saucer Ellipse
      ctx.fillStyle = '#6b7280';
      ctx.strokeStyle = '#111827';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.ellipse(0, 2, br + 3, br * 0.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Cyan cockpit glass dome
      ctx.fillStyle = 'rgba(6, 182, 212, 0.7)';
      ctx.beginPath();
      ctx.arc(0, -br * 0.2, br * 0.6, Math.PI, 0);
      ctx.fill();
      ctx.stroke();

      // Tiny green alien inside
      ctx.fillStyle = '#4ade80';
      ctx.beginPath();
      ctx.arc(0, -br * 0.35, 4, 0, Math.PI * 2);
      ctx.fill();

      // Blinking neon dots on rim
      const isAlt = Math.floor(wingTimer) % 2 === 0;
      ctx.fillStyle = isAlt ? '#ef4444' : '#22c55e';
      ctx.beginPath();
      ctx.arc(-br * 0.6, 2, 2.5, 0, Math.PI * 2);
      ctx.arc(br * 0.6, 2, 2.5, 0, Math.PI * 2);
      ctx.fill();
      
      ctx.fillStyle = isAlt ? '#22c55e' : '#ef4444';
      ctx.beginPath();
      ctx.arc(0, 3, 2.5, 0, Math.PI * 2);
      ctx.fill();

    } else if (skinId === 'skin_cat') {
      // 5. CHUBBY GRAY CAT
      ctx.fillStyle = '#9ca3af';
      ctx.strokeStyle = '#374151';
      ctx.lineWidth = 2.5;

      // Round Cat Body
      ctx.beginPath();
      ctx.arc(0, 0, br, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Ears (pointy grey with pink center)
      ctx.fillStyle = '#9ca3af';
      ctx.beginPath();
      ctx.moveTo(-br * 0.8, -br * 0.5);
      ctx.lineTo(-br * 0.6, -br - 3);
      ctx.lineTo(-br * 0.2, -br * 0.8);
      ctx.moveTo(br * 0.1, -br * 0.9);
      ctx.lineTo(br * 0.5, -br - 4);
      ctx.lineTo(br * 0.7, -br * 0.6);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#f472b6'; // Pink inner ear
      ctx.beginPath();
      ctx.moveTo(-br * 0.7, -br * 0.45);
      ctx.lineTo(-br * 0.6, -br);
      ctx.lineTo(-br * 0.3, -br * 0.7);
      ctx.moveTo(br * 0.2, -br * 0.8);
      ctx.lineTo(br * 0.4, -br - 1);
      ctx.lineTo(br * 0.6, -br * 0.55);
      ctx.fill();

      // Flapping cat tail
      ctx.save();
      ctx.translate(-br + 1, br * 0.4);
      ctx.rotate(Math.sin(wingTimer * 1.5) * 0.4);
      ctx.strokeStyle = '#9ca3af';
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0,0);
      ctx.quadraticCurveTo(-8, -4, -12, -2);
      ctx.stroke();
      // Tail dark stroke outline
      ctx.strokeStyle = '#374151';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();

      // Tiny cat eyes
      ctx.fillStyle = '#111827';
      ctx.beginPath();
      ctx.arc(br * 0.25, -br * 0.2, 2.5, 0, Math.PI * 2);
      ctx.arc(br * 0.6, -br * 0.2, 2.5, 0, Math.PI * 2);
      ctx.fill();

      // Cute mouth and whiskers
      ctx.strokeStyle = '#374151';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      // Whiskers
      ctx.moveTo(br * 0.4, 0); ctx.lineTo(br + 8, -2);
      ctx.moveTo(br * 0.4, 3); ctx.lineTo(br + 7, 3);
      // Muzzle meow
      ctx.moveTo(br * 0.4, 2);
      ctx.quadraticCurveTo(br * 0.35, 6, br * 0.25, 4);
      ctx.moveTo(br * 0.4, 2);
      ctx.quadraticCurveTo(br * 0.45, 6, br * 0.55, 4);
      ctx.stroke();

    } else if (skinId === 'skin_dragon') {
      // 6. RED FIRE DRAGON
      ctx.fillStyle = '#ef4444';
      ctx.strokeStyle = '#7f1d1d';
      ctx.lineWidth = 2.5;

      ctx.beginPath();
      ctx.arc(0, 0, br, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Horns on head
      ctx.fillStyle = '#fbbf24'; // Golden horn
      ctx.beginPath();
      ctx.moveTo(-br*0.3, -br*0.8);
      ctx.quadraticCurveTo(-br*0.7, -br - 9, -br*0.9, -br - 5);
      ctx.quadraticCurveTo(-br*0.4, -br - 3, -br*0.1, -br*0.9);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Green dragon scale wing (flapping)
      ctx.save();
      ctx.translate(-br * 0.4, flapState * 0.2);
      ctx.rotate(-flapState * 0.08);
      ctx.fillStyle = '#10b981';
      ctx.strokeStyle = '#065f46';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0,0);
      ctx.lineTo(-12, -15);
      ctx.lineTo(-4, -6);
      ctx.lineTo(-16, 2);
      ctx.lineTo(-2, 8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      // Dragon yellow slit eye
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.ellipse(br*0.3, -br*0.3, 4, 6, 0, 0, Math.PI*2);
      ctx.fill();
      ctx.fillStyle = '#000000';
      ctx.fillRect(br*0.25, -br*0.4, 1.5, 8); // Slit pupil

      // Spouting smoke/fire particles dynamically if playing
      if (Math.random() > 0.8) {
        this.particles.particles.push(new Particle(bx + Math.cos(angle)*br, by + Math.sin(angle)*br, Math.random()*2 + 1, -Math.random()*1, '#fb923c', Math.random()*2.5+1.5, 12, 'fire'));
      }
    }

    ctx.restore();
  }

  // ----------------------------------------------------
  // CORE OBSTACLE PIPE RENDERERS
  // ----------------------------------------------------
  drawPipeCore(ctx, px, py, pw, ph, type, pipeStyleId) {
    ctx.save();

    if (pipeStyleId === 'pipe_classic') {
      // 1. RETRO GREEN PIPES
      const pGrad = ctx.createLinearGradient(px, py, px + pw, py);
      pGrad.addColorStop(0, '#73bf2e');
      pGrad.addColorStop(0.3, '#9de053');
      pGrad.addColorStop(0.75, '#5ca122');
      pGrad.addColorStop(1, '#447c13');
      
      ctx.fillStyle = pGrad;
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 3;

      // Draw Main Pipe Body
      ctx.fillRect(px + 4, py, pw - 8, ph);
      ctx.strokeRect(px + 4, py, pw - 8, ph);

      // Draw Cap details
      const capHeight = 30;
      let capY = py + ph - capHeight; // for top pipe
      if (type === 'bottom') capY = py;

      ctx.fillRect(px, capY, pw, capHeight);
      ctx.strokeRect(px, capY, pw, capHeight);

      // Highlights
      ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
      ctx.fillRect(px + 10, py, 6, ph);
      ctx.fillRect(px + 6, capY + 4, 6, capHeight - 8);

    } else if (pipeStyleId === 'pipe_laser') {
      // 2. NEON LASER GATE PIPES
      ctx.shadowBlur = 15;
      const isRed = type === 'top';
      const laserColor = isRed ? '#f43f5e' : '#00ffff';
      ctx.shadowColor = laserColor;

      // Draw metallic emitter frame
      ctx.fillStyle = '#1e1b4b';
      ctx.strokeStyle = '#4338ca';
      ctx.lineWidth = 2.5;

      const emitterHeight = 28;
      let emitY = py + ph - emitterHeight;
      if (type === 'bottom') emitY = py;

      // Main thin column
      ctx.fillRect(px + pw/2 - 12, py, 24, ph);
      ctx.strokeRect(px + pw/2 - 12, py, 24, ph);

      // Node emitter head
      ctx.fillStyle = '#312e81';
      ctx.fillRect(px + pw/2 - 25, emitY, 50, emitterHeight);
      ctx.strokeRect(px + pw/2 - 25, emitY, 50, emitterHeight);
      
      // Node bright lens
      ctx.fillStyle = laserColor;
      const lensY = type === 'top' ? emitY + emitterHeight - 4 : emitY;
      ctx.fillRect(px + pw/2 - 14, lensY, 28, 4);

      // Glowing pulsing central energy laser beam
      const alpha = 0.5 + Math.abs(Math.sin(Date.now() * 0.01)) * 0.45;
      ctx.fillStyle = `rgba(${isRed ? '244, 63, 94' : '0, 240, 255'}, ${alpha})`;
      ctx.fillRect(px + pw/2 - 5, py, 10, ph);

      // Bright solid core line
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(px + pw/2 - 1.5, py, 3, ph);

    } else if (pipeStyleId === 'pipe_stone') {
      // 3. ANCIENT STONE PILLARS
      ctx.fillStyle = '#6b7280';
      ctx.strokeStyle = '#1f2937';
      ctx.lineWidth = 3;
      
      // Main pillar
      ctx.fillRect(px + 6, py, pw - 12, ph);
      ctx.strokeRect(px + 6, py, pw - 12, ph);

      // Cap
      const capHeight = 26;
      let capY = py + ph - capHeight;
      if (type === 'bottom') capY = py;
      
      ctx.fillStyle = '#4b5563';
      ctx.fillRect(px + 1, capY, pw - 2, capHeight);
      ctx.strokeRect(px + 1, capY, pw - 2, capHeight);

      // Cracked highlights and vine decoration
      ctx.strokeStyle = '#111827';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      // Draw procedural diagonal crack details
      ctx.moveTo(px + 15, py + ph*0.25);
      ctx.lineTo(px + 28, py + ph*0.3);
      ctx.lineTo(px + 22, py + ph*0.38);

      ctx.moveTo(px + pw - 22, py + ph*0.65);
      ctx.lineTo(px + pw - 34, py + ph*0.75);
      ctx.stroke();

      // Green vines hanging down
      ctx.strokeStyle = '#047857';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      if (type === 'top') {
        // Vines hanging off bottom cap
        ctx.moveTo(px + 18, capY + capHeight);
        ctx.quadraticCurveTo(px + 10, capY + capHeight + 15, px + 22, capY + capHeight + 35);
        ctx.moveTo(px + pw - 20, capY + capHeight);
        ctx.quadraticCurveTo(px + pw - 12, capY + capHeight + 20, px + pw - 28, capY + capHeight + 40);
      } else {
        // Vines hanging down pillar body
        ctx.moveTo(px + 25, py + capHeight);
        ctx.quadraticCurveTo(px + 32, py + capHeight + 30, px + 18, py + capHeight + 55);
      }
      ctx.stroke();

    } else if (pipeStyleId === 'pipe_tentacle') {
      // 4. SEA MONSTER TENTACLES
      ctx.fillStyle = '#d946ef';
      ctx.strokeStyle = '#4a044e';
      ctx.lineWidth = 3;

      // Main tentacle thick base body
      ctx.fillRect(px + 12, py, pw - 24, ph);
      ctx.strokeRect(px + 12, py, pw - 24, ph);

      // Drawing suction cups along the outer sides
      ctx.fillStyle = '#fdf2f8';
      ctx.strokeStyle = '#701a75';
      ctx.lineWidth = 1.5;
      const cupInterval = 40;
      
      for (let ty = 5; ty < ph - 15; ty += cupInterval) {
        // Left side cup
        ctx.beginPath();
        ctx.arc(px + 11, py + ty, 6, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
        // Right side cup
        ctx.beginPath();
        ctx.arc(px + pw - 11, py + ty, 6, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
      }

      // Wavy tip cap at gap opening
      ctx.fillStyle = '#d946ef';
      ctx.strokeStyle = '#4a044e';
      ctx.lineWidth = 3;
      
      const tipH = 34;
      let tipY = py + ph - tipH;
      if (type === 'bottom') tipY = py;

      ctx.save();
      ctx.translate(px + pw/2, tipY + tipH/2);
      if (type === 'bottom') ctx.scale(1, -1); // flip tip vertically for bottom pipe
      
      // Draw curved tentacle tip bulb
      ctx.beginPath();
      ctx.moveTo(-pw/2 + 12, -tipH/2);
      ctx.bezierCurveTo(-pw/2 + 10, tipH/2 + 10, pw/2 - 4, tipH/2 + 15, pw/2 - 1, tipH/2 - 4);
      ctx.bezierCurveTo(pw/2 - 1, -tipH/2, pw/2 - 12, -tipH/2, -pw/2 + 12, -tipH/2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Small details
      ctx.fillStyle = '#fae8ff';
      ctx.beginPath();
      ctx.arc(pw/2 - 8, tipH/2 - 12, 4, 0, Math.PI * 2);
      ctx.fill();
      
      ctx.restore();
    }

    ctx.restore();
  }

  // ----------------------------------------------------
  // CORE STAR COLLECTIBLE RENDERER
  // ----------------------------------------------------
  drawStarCore(ctx, sx, sy, sr) {
    ctx.save();
    
    // Golden Glow
    ctx.shadowBlur = 12;
    ctx.shadowColor = '#fbbf24';
    ctx.fillStyle = '#fbbf24';
    ctx.strokeStyle = '#b45309';
    ctx.lineWidth = 1.5;

    // Draw five-pointed star
    ctx.beginPath();
    ctx.moveTo(sx, sy - sr);
    for (let i = 0; i < 5; i++) {
      ctx.lineTo(
        sx + Math.cos((18 + i * 72 - 90) * Math.PI / 180) * sr,
        sy + Math.sin((18 + i * 72 - 90) * Math.PI / 180) * sr
      );
      ctx.lineTo(
        sx + Math.cos((54 + i * 72 - 90) * Math.PI / 180) * (sr * 0.4),
        sy + Math.sin((54 + i * 72 - 90) * Math.PI / 180) * (sr * 0.4)
      );
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.restore();
  }

  // ----------------------------------------------------
  // CORE GROUND LINE RENDERERS
  // ----------------------------------------------------
  drawGroundCore(ctx, w, h, themeId, bgOffset) {
    ctx.save();
    
    const groundHeight = 85;
    const gy = h - groundHeight;

    if (themeId === 'theme_day') {
      // 1. CLASSIC GREEN HILLS GRASS GROUND
      // Soil base
      ctx.fillStyle = '#ddc58f';
      ctx.fillRect(0, gy, w, groundHeight);
      
      // Grass bar
      ctx.fillStyle = '#5ca122';
      ctx.fillRect(0, gy, w, 15);
      ctx.fillStyle = '#73bf2e';
      ctx.fillRect(0, gy, w, 8);

      // Checkered stripes on floor
      ctx.fillStyle = '#c5b17f';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      // Draw scrolling diagonal cuts on soil
      for (let x = (bgOffset % 25) - 25; x < w + 25; x += 25) {
        ctx.moveTo(x, gy + 15);
        ctx.lineTo(x - 12, gy + groundHeight);
      }
      ctx.stroke();
      
      // Border outline
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, gy);
      ctx.lineTo(w, gy);
      ctx.stroke();

    } else if (themeId === 'theme_synthwave') {
      // 2. SYNTHWAVE PERSPECTIVE NEON GRID
      ctx.fillStyle = '#090514';
      ctx.fillRect(0, gy, w, groundHeight);

      // Top glowing horizon line
      ctx.shadowBlur = 10;
      ctx.shadowColor = '#00ffff';
      ctx.strokeStyle = '#00ffff';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, gy);
      ctx.lineTo(w, gy);
      ctx.stroke();
      ctx.shadowBlur = 0; // Reset

      // Drawing scrolling vertical perspective grid lines
      ctx.strokeStyle = '#ec4899';
      ctx.lineWidth = 1.5;
      const midX = w / 2;
      const vpY = gy - 120; // Vanishing point height
      
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, gy, w, groundHeight);
      ctx.clip();
      
      // Render radial rays extending from center vanishing point
      for (let angle = -1.2; angle <= 1.2; angle += 0.25) {
        ctx.beginPath();
        ctx.moveTo(midX, vpY);
        // Extend line down through the clip region
        ctx.lineTo(midX + Math.sin(angle) * 300, gy + groundHeight);
        ctx.stroke();
      }

      // Scrolling horizontal grid lines
      const speed = 1.6;
      let offset = (Date.now() * 0.05 * speed) % 25;
      for (let y = gy + offset; y < h; y += 18) {
        // Lines get thicker and farther apart closer to bottom (fake 3D)
        const progress = (y - gy) / groundHeight;
        ctx.lineWidth = 1.0 + progress * 2.0;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }
      ctx.restore();

    } else if (themeId === 'theme_ocean') {
      // 3. OCEAN FLOOR SAND AND CORAL
      ctx.fillStyle = '#d97706'; // Golden sand
      ctx.fillRect(0, gy, w, groundHeight);
      
      // Sandy top border
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath();
      ctx.rect(0, gy, w, 10);
      ctx.fill();

      // Tiny stones/coral silhouettes scrolling
      ctx.fillStyle = '#b45309';
      ctx.beginPath();
      ctx.arc(40 + bgOffset, gy + 30, 8, 0, Math.PI, true);
      ctx.arc(180 + bgOffset, gy + 45, 12, 0, Math.PI, true);
      ctx.arc(360 + bgOffset, gy + 25, 6, 0, Math.PI, true);
      ctx.fill();

      ctx.strokeStyle = '#075985';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, gy);
      ctx.lineTo(w, gy);
      ctx.stroke();

    } else if (themeId === 'theme_forest') {
      // 4. MYSTIC FOREST MUDDY GROUND WITH GRASS
      ctx.fillStyle = '#27251f';
      ctx.fillRect(0, gy, w, groundHeight);

      // Dark teal mossy top border
      ctx.fillStyle = '#064e3b';
      ctx.fillRect(0, gy, w, 12);
      ctx.fillStyle = '#10b981';
      ctx.fillRect(0, gy, w, 5);

      // Small mushrooms on ground
      ctx.fillStyle = '#ec4899'; // Glowing pink mushroom caps
      const drawShroom = (sx) => {
        // stem
        ctx.fillStyle = '#e2e8f0';
        ctx.fillRect(sx - 2, gy + 5, 4, 12);
        // cap
        ctx.fillStyle = '#ec4899';
        ctx.beginPath();
        ctx.arc(sx, gy + 6, 6, Math.PI, 0);
        ctx.fill();
      };
      ctx.save();
      ctx.translate(bgOffset * 0.4, 0);
      drawShroom(80);
      drawShroom(280);
      drawShroom(480);
      ctx.restore();

      ctx.strokeStyle = '#111827';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, gy);
      ctx.lineTo(w, gy);
      ctx.stroke();
    }

    ctx.restore();
  }
}


// Initialize Game on page load
window.onload = () => {
  window.gameEngine = new Game();
};
