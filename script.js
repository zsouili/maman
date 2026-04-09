const heartsLayer = document.getElementById("hearts-layer");
const cursorLayer = document.getElementById("cursor-layer");
const surpriseBtn = document.getElementById("surprise-btn");
const surprisePanel = document.getElementById("surprise-panel");
const quoteText = document.getElementById("quote-text");
const typedLine = document.getElementById("typed-line");
const heroCard = document.getElementById("hero-card");
const auroras = document.querySelectorAll(".aurora");
const bgMusic = document.getElementById("bg-music");

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const introMessage = "وجودك بجانبي هو أجمل هدية من الله";
const quotes = [
  "إلى أغلى إنسانة في حياتي…\nإلى من جعلت لحياتي معنى مختلفًا وجميلاً،\nوجودك بجانبي هو أجمل هدية من الله،\nوابتسامتك هي السلام الذي أبحث عنه كل يوم.\nأحبك ليس فقط بالكلمات، بل بكل لحظة أعيشها معك،\nوبكل نبضة قلب تشهد أنك الأجمل في عالمي.\nأعدك أن أبقى بجانبك دائمًا،\nوأحافظ على هذا الحب الذي يكبر في قلبي يومًا بعد يوم ❤️"
];

let revealed = false;
let quoteIndex = 0;
let trailThrottle = false;

function random(min, max) {
  return Math.random() * (max - min) + min;
}

function typewriter(element, text, speed = 42) {
  element.textContent = "";
  let i = 0;

  function tick() {
    element.textContent = text.slice(0, i);
    i += 1;
    if (i <= text.length) {
      setTimeout(tick, speed);
    }
  }

  tick();
}

function setQuote(index, animateOut = false) {
  if (animateOut && !reduceMotion) {
    quoteText.classList.remove("in");
    quoteText.classList.add("out");

    setTimeout(() => {
      quoteText.textContent = quotes[index];
      quoteText.classList.remove("out");
      quoteText.classList.add("in");
    }, 220);

    return;
  }

  quoteText.textContent = quotes[index];
  quoteText.classList.remove("out");
  quoteText.classList.add("in");
}

function rotateQuotes() {
  setQuote(quoteIndex, false);

  if (quotes.length <= 1) return;

  setInterval(() => {
    if (document.hidden) return;
    quoteIndex = (quoteIndex + 1) % quotes.length;
    setQuote(quoteIndex, true);
  }, 3900);
}

function spawnHeart({ celebration = false, x = null, y = null } = {}) {
  const heart = document.createElement("span");
  heart.className = "float-heart";
  heart.textContent = ["❤", "♥", "❣"][Math.floor(Math.random() * 3)];

  const size = celebration ? random(16, 28) : random(10, 20);
  const left = x ?? random(2, 98);
  const duration = celebration ? random(3.1, 5.3) : random(6.5, 10.8);
  const drift = random(-90, 90);

  heart.style.left = `${left}${x === null ? "vw" : "px"}`;
  heart.style.bottom = y === null ? "-30px" : `${window.innerHeight - y - 22}px`;
  heart.style.fontSize = `${size}px`;
  heart.style.setProperty("--duration", `${duration}s`);
  heart.style.setProperty("--drift", `${drift}px`);

  heartsLayer.appendChild(heart);
  heart.addEventListener("animationend", () => heart.remove(), { once: true });
}

function spawnSparkle(x = null, y = null) {
  const sparkle = document.createElement("span");
  sparkle.className = "sparkle";
  sparkle.style.left = `${x ?? random(5, 95)}${x === null ? "vw" : "px"}`;
  sparkle.style.bottom = y === null ? "-12px" : `${window.innerHeight - y - 14}px`;
  sparkle.style.setProperty("--duration", `${random(3, 4.9)}s`);
  sparkle.style.setProperty("--drift", `${random(-72, 72)}px`);

  heartsLayer.appendChild(sparkle);
  sparkle.addEventListener("animationend", () => sparkle.remove(), { once: true });
}

function startAmbientParticles() {
  setInterval(() => {
    if (document.hidden) return;
    spawnHeart();
  }, 760);

  setInterval(() => {
    if (document.hidden) return;
    if (Math.random() > 0.32) spawnSparkle();
  }, 1200);
}

function runCelebration() {
  let count = 0;
  const interval = setInterval(() => {
    spawnHeart({ celebration: true });
    spawnSparkle();
    if (Math.random() > 0.5) spawnHeart({ celebration: true });
    if (Math.random() > 0.45) spawnSparkle();

    count += 1;
    if (count > 24) clearInterval(interval);
  }, 110);
}

function revealSurprise() {
  if (revealed) {
    runCelebration();
    return;
  }

  revealed = true;
  surprisePanel.hidden = false;
  surprisePanel.classList.add("revealed");
  surpriseBtn.setAttribute("aria-expanded", "true");
  surpriseBtn.textContent = "أنتِ الأجمل في عالمي ❤️";
  runCelebration();
}

function initCursorTrail() {
  if (reduceMotion) return;

  window.addEventListener("pointermove", (event) => {
    if (trailThrottle) return;
    trailThrottle = true;

    requestAnimationFrame(() => {
      const dot = document.createElement("span");
      dot.className = "trail-heart";
      dot.style.left = `${event.clientX}px`;
      dot.style.top = `${event.clientY}px`;
      cursorLayer.appendChild(dot);
      dot.addEventListener("animationend", () => dot.remove(), { once: true });
      trailThrottle = false;
    });
  });
}

function initParallax() {
  if (reduceMotion) return;

  window.addEventListener("pointermove", (event) => {
    const x = event.clientX / window.innerWidth - 0.5;
    const y = event.clientY / window.innerHeight - 0.5;

    heroCard.style.transform = `translate3d(${x * 8}px, ${y * 6}px, 0)`;
    auroras.forEach((aurora, idx) => {
      const depth = idx === 0 ? 10 : 14;
      aurora.style.transform = `translate3d(${x * depth}px, ${y * depth}px, 0)`;
    });
  });

  window.addEventListener("pointerleave", () => {
    heroCard.style.transform = "translate3d(0, 0, 0)";
    auroras.forEach((aurora) => {
      aurora.style.transform = "translate3d(0, 0, 0)";
    });
  });
}

function initInteractionBursts() {
  window.addEventListener("click", (event) => {
    const bursts = 3;
    for (let i = 0; i < bursts; i += 1) {
      spawnHeart({ celebration: true, x: event.clientX + random(-18, 18), y: event.clientY + random(-18, 18) });
      spawnSparkle(event.clientX + random(-20, 20), event.clientY + random(-20, 20));
    }
  });
}

function initMusicControls() {
  if (!bgMusic) return;

  bgMusic.volume = 0.42;

  const ensureMusicPlaying = async () => {
    if (document.hidden || !bgMusic.paused) return;
    try {
      await bgMusic.play();
    } catch {
      // Some browsers block autoplay until user interaction.
    }
  };

  ensureMusicPlaying();
  window.addEventListener("pointerdown", ensureMusicPlaying);
  window.addEventListener("keydown", ensureMusicPlaying);
  window.addEventListener("touchstart", ensureMusicPlaying, { passive: true });
  document.addEventListener("visibilitychange", ensureMusicPlaying);
  bgMusic.addEventListener("pause", ensureMusicPlaying);
}

function init() {
  typewriter(typedLine, introMessage, reduceMotion ? 1 : 40);
  rotateQuotes();
  startAmbientParticles();
  initCursorTrail();
  initParallax();
  initInteractionBursts();
  initMusicControls();
  surpriseBtn.addEventListener("click", revealSurprise);
}

init();
