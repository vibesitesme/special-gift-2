// Game/Sequence State
let step = 0;

// DOM Elements
const welcomeScreen = document.getElementById('welcome-screen');
const startBtn = document.getElementById('startBtn');
const bgMusic = document.getElementById('bgMusic');
const musicDisc = document.getElementById('musicDisc');
const ambientGlow = document.getElementById('ambientGlow');
const topHeading = document.getElementById('topHeading');
const instructionText = document.getElementById('instructionText');
const candles = document.getElementById('candles');
const cakeHalves = document.getElementById('cakeHalves');
const lightBtn = document.getElementById('lightBtn');
const cutBtn = document.getElementById('cutBtn');
const knife = document.getElementById('knife');
const sliderWrapper = document.getElementById('sliderWrapper');
const sliderTrack = document.getElementById('sliderTrack');
const messageBox = document.getElementById('messageBox');

// Canvas Setup for Smooth Floating Hearts
const canvas = document.getElementById('hearts-canvas');
const ctx = canvas.getContext('2d');
let hearts = [];
let animationFrameId = null;
let spawnHeartInterval = null;

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

// Event Listeners
startBtn.addEventListener('click', startExperience);
lightBtn.addEventListener('click', lightCandles);
cutBtn.addEventListener('click', cutCake);
musicDisc.addEventListener('click', toggleMusic);

// Tap on cake stage to blow candle
document.getElementById('cakeStage').addEventListener('click', () => {
  if (step === 2) {
    blowOutCandles();
  }
});

// Touch & Hold to Pause Gallery Auto-Slide
sliderWrapper.addEventListener('touchstart', () => {
  sliderTrack.classList.add('paused');
}, { passive: true });

sliderWrapper.addEventListener('touchend', () => {
  sliderTrack.classList.remove('paused');
}, { passive: true });

sliderWrapper.addEventListener('touchcancel', () => {
  sliderTrack.classList.remove('paused');
}, { passive: true });

// Start Experience
function startExperience() {
  welcomeScreen.classList.add('hidden');
  musicDisc.classList.add('visible');
  bgMusic.play().then(() => {
    musicDisc.classList.add('playing');
  }).catch(() => {});
  step = 1;
}

// Play/Pause Music Toggle
function toggleMusic() {
  if (bgMusic.paused) {
    bgMusic.play().catch(() => {});
    musicDisc.classList.add('playing');
  } else {
    bgMusic.pause();
    musicDisc.classList.remove('playing');
  }
}

// Step 1 -> Step 2: Light Candles
function lightCandles() {
  if (step !== 1) return;
  candles.classList.add('lit');
  ambientGlow.classList.add('lit');
  cakeHalves.classList.add('lit-glow');
  lightBtn.classList.add('hidden');
  instructionText.innerHTML = "एक प्यारी सी विश मांगो... और मोमबत्ती बुझाने के लिए <strong>केक पर टैप करो!</strong> 🎂";
  step = 2;
}

// Step 2 -> Step 3: Blow Out Candles
function blowOutCandles() {
  step = 3;
  candles.classList.add('blowing');
  ambientGlow.classList.add('flare');

  setTimeout(() => {
    candles.classList.remove('lit', 'blowing');
    candles.classList.add('blown');
    ambientGlow.classList.remove('flare', 'lit');
    cakeHalves.classList.remove('lit-glow');
    instructionText.innerHTML = "वाह! विश पूरी होगी ✨ अब नीचे बटन दबाकर केक के दो पीस (You & Me) काटें!";
    cutBtn.classList.remove('hidden');
  }, 320);
}

// Step 3 -> Step 4: Cut Cake & Reveal
function cutCake() {
  if (step !== 3) return;
  step = 4;
  cutBtn.classList.add('hidden');
  instructionText.innerHTML = "Yayy! Happy Birthday Someone Special 🎉💖";

  knife.classList.add('cutting');

  setTimeout(() => {
    candles.style.opacity = '0';
    cakeHalves.classList.add('cut');

    topHeading.classList.add('glow-beat');
    ambientGlow.classList.add('celebrate');

    // Start 60 FPS Heart Particle System
    startHeartsAnimation();

    setTimeout(() => {
      sliderWrapper.classList.add('show');
      messageBox.classList.add('show');
    }, 550);
  }, 550);
}

// High Performance Canvas Hearts Particle Class
class FloatingHeart {
  constructor() {
    this.x = Math.random() * canvas.width;
    this.y = canvas.height + 20;
    this.size = Math.random() * 12 + 14;
    this.speed = Math.random() * 1.5 + 1.2;
    this.angle = Math.random() * Math.PI * 2;
    this.wobbleSpeed = Math.random() * 0.02 + 0.015;
    this.opacity = 1;
    this.fadeSpeed = Math.random() * 0.003 + 0.002;
    this.color = ['#ff4b72', '#ff6b8b', '#ff2a55', '#ff8fa3'][Math.floor(Math.random() * 4)];
  }

  update() {
    this.y -= this.speed;
    this.angle += this.wobbleSpeed;
    this.x += Math.sin(this.angle) * 0.6;
    if (this.y < canvas.height * 0.65) {
      this.opacity -= this.fadeSpeed;
    }
  }

  draw() {
    ctx.save();
    ctx.globalAlpha = Math.max(0, this.opacity);
    ctx.shadowBlur = 12;
    ctx.shadowColor = this.color;
    ctx.fillStyle = this.color;

    // Draw Heart Shape
    ctx.beginPath();
    const d = this.size;
    ctx.moveTo(this.x, this.y);
    ctx.bezierCurveTo(this.x - d / 2, this.y - d / 2, this.x - d, this.y + d / 3, this.x, this.y + d);
    ctx.bezierCurveTo(this.x + d, this.y + d / 3, this.x + d / 2, this.y - d / 2, this.x, this.y);
    ctx.fill();
    ctx.restore();
  }
}

function startHeartsAnimation() {
  if (animationFrameId) return;

  // Spawn heart every 350ms
  spawnHeartInterval = setInterval(() => {
    if (hearts.length < 35) {
      hearts.push(new FloatingHeart());
    }
  }, 350);

  function loop() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    for (let i = hearts.length - 1; i >= 0; i--) {
      hearts[i].update();
      hearts[i].draw();

      if (hearts[i].opacity <= 0 || hearts[i].y < -20) {
        hearts.splice(i, 1);
      }
    }

    animationFrameId = requestAnimationFrame(loop);
  }

  loop();
}