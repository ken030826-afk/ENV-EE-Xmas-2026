/* ENV EE Christmas Party 2026 — canvas wheel, draw flow and lightweight confetti. */
(() => {
  "use strict";

  const config = window.APP_CONFIG || {};
  const participants = Array.isArray(config.PARTICIPANTS) ? config.PARTICIPANTS.filter(Boolean) : [];
  const prizes = Array.isArray(config.PRIZES) ? config.PRIZES : [];
  const palette = ["#c83b43", "#23724e", "#e4b947", "#fff1d2"];
  const bulbColors = ["#ef4350", "#43c77a", "#ffd94d", "#54b8ff"];
  const TAU = Math.PI * 2;
  const $ = (id) => document.getElementById(id);

  const homeScreen = $("home-screen");
  const drawScreen = $("draw-screen");
  const miniGamesButton = $("mini-games-button");
  const wheelArea = $("wheel-area");
  const wheelCanvas = $("wheel-canvas");
  const lightCanvas = $("light-canvas");
  const wheelCtx = wheelCanvas.getContext("2d");
  const lightCtx = lightCanvas.getContext("2d");
  const confettiCanvas = $("confetti-canvas");
  const confettiCtx = confettiCanvas.getContext("2d");
  const startButton = $("start-draw-button");
  const caption = $("draw-caption");
  const pointer = $("pointer-wrap");
  const spoonbillImage = $("spoonbill-image");
  const spoonbillFallback = $("spoonbill-fallback");
  const winnerBackdrop = $("winner-backdrop");
  const prizeDisplay = $("prize-display");

  let rotation = 0;
  let isSpinning = false;
  let lightPhase = 0;
  let lightFrame = 0;
  let confettiFrame = 0;
  let confettiParticles = [];
  let lastFocus = null;

  const mod = (value, divisor) => ((value % divisor) + divisor) % divisor;
  const randomIndex = (length) => Math.floor(Math.random() * length);

  // Configure the external activity link from data/config.js.
  if (typeof config.MINI_GAME_URL === "string" && config.MINI_GAME_URL.trim()) {
    miniGamesButton.href = config.MINI_GAME_URL;
  }

  function setScreen(showDraw) {
    homeScreen.classList.toggle("is-active", !showDraw);
    drawScreen.classList.toggle("is-active", showDraw);
    homeScreen.setAttribute("aria-hidden", String(showDraw));
    drawScreen.setAttribute("aria-hidden", String(!showDraw));
    homeScreen.inert = showDraw;
    drawScreen.inert = !showDraw;
    if (showDraw) {
      resizeCanvases();
      requestAnimationFrame(drawWheel);
      startButton.focus({ preventScroll: true });
    } else {
      $("open-draw-button").focus({ preventScroll: true });
    }
  }

  function resizeCanvas(canvas, ctx) {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const side = Math.max(1, Math.round(rect.width * dpr));
    if (canvas.width !== side || canvas.height !== side) {
      canvas.width = side;
      canvas.height = side;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return rect.width;
  }

  function resizeCanvases() {
    const size = resizeCanvas(wheelCanvas, wheelCtx);
    resizeCanvas(lightCanvas, lightCtx);
    resizeCanvas(confettiCanvas, confettiCtx);
    if (size > 1) {
      drawWheel();
      drawLightRing();
    }
  }

  function drawWheel() {
    const size = wheelCanvas.clientWidth;
    if (!size) return;
    const center = size / 2;
    const radius = center * .83;
    wheelCtx.clearRect(0, 0, size, size);
    wheelCtx.save();
    wheelCtx.translate(center, center);
    wheelCtx.rotate(rotation);

    if (!participants.length) {
      wheelCtx.beginPath();
      wheelCtx.arc(0, 0, radius, 0, TAU);
      wheelCtx.fillStyle = "#315a43";
      wheelCtx.fill();
      wheelCtx.fillStyle = "#fff6dc";
      wheelCtx.textAlign = "center";
      wheelCtx.font = `700 ${Math.max(14, size * .055)}px sans-serif`;
      wheelCtx.fillText("Add participants", 0, 5);
      wheelCtx.restore();
      return;
    }

    const slice = TAU / participants.length;
    participants.forEach((name, index) => {
      const start = -Math.PI / 2 + index * slice;
      const end = start + slice;
      wheelCtx.beginPath();
      wheelCtx.moveTo(0, 0);
      wheelCtx.arc(0, 0, radius, start, end);
      wheelCtx.closePath();
      wheelCtx.fillStyle = palette[index % palette.length];
      wheelCtx.fill();
      wheelCtx.lineWidth = Math.max(1.4, size * .006);
      wheelCtx.strokeStyle = "rgba(255,248,218,.92)";
      wheelCtx.stroke();

      wheelCtx.save();
      wheelCtx.rotate(start + slice / 2);
      wheelCtx.textAlign = "right";
      wheelCtx.textBaseline = "middle";
      const fontSize = Math.max(9, Math.min(16, size * Math.min(.052, .62 / Math.max(1, participants.length / 7))));
      wheelCtx.font = `700 ${fontSize}px "DM Sans", sans-serif`;
      wheelCtx.fillStyle = index % 4 === 3 ? "#573b15" : "#fffaf0";
      wheelCtx.shadowColor = "rgba(0,0,0,.36)";
      wheelCtx.shadowBlur = 2;
      const label = String(name).length > 16 ? `${String(name).slice(0, 15)}…` : String(name);
      wheelCtx.fillText(label, radius * .87, 0, radius * .48);
      wheelCtx.restore();
    });

    // Fine outer border gives the wheel a warm, festive finish.
    wheelCtx.beginPath();
    wheelCtx.arc(0, 0, radius, 0, TAU);
    wheelCtx.lineWidth = Math.max(2, size * .012);
    wheelCtx.strokeStyle = "#fff0bd";
    wheelCtx.stroke();
    wheelCtx.restore();
  }

  function drawLightRing() {
    const size = lightCanvas.clientWidth;
    if (!size) return;
    lightCtx.clearRect(0, 0, size, size);
    const center = size / 2;
    const radius = center * .94;
    const count = 28;
    for (let i = 0; i < count; i += 1) {
      const angle = (i / count) * TAU - Math.PI / 2;
      const x = center + Math.cos(angle) * radius;
      const y = center + Math.sin(angle) * radius;
      const active = (i + lightPhase) % 4 === 0;
      const color = bulbColors[i % bulbColors.length];
      lightCtx.beginPath();
      lightCtx.arc(x, y, Math.max(2.5, size * (active ? .021 : .016)), 0, TAU);
      lightCtx.fillStyle = color;
      lightCtx.shadowColor = color;
      lightCtx.shadowBlur = active ? size * .055 : size * .018;
      lightCtx.globalAlpha = active ? 1 : .55;
      lightCtx.fill();
    }
    lightCtx.globalAlpha = 1;
    lightCtx.shadowBlur = 0;
  }

  function animateLights() {
    // One complete chase/blink cycle per second.
    lightPhase = Math.floor((performance.now() % 1000) / 250);
    drawLightRing();
    lightFrame = window.requestAnimationFrame(animateLights);
  }

  function setFlapping(active) {
    pointer.classList.toggle("is-flapping", active);
    if (active && spoonbillImage.classList.contains("is-loaded")) {
      let up = true;
      spoonbillImage.src = "assets/spoonbill-up.png";
      pointer._wingTimer = window.setInterval(() => {
        up = !up;
        spoonbillImage.src = up ? "assets/spoonbill-up.png" : "assets/spoonbill-down.png";
      }, 180);
    } else if (pointer._wingTimer) {
      window.clearInterval(pointer._wingTimer);
      pointer._wingTimer = null;
      spoonbillImage.src = "assets/spoonbill-up.png";
    }
  }

  function choosePrize() {
    if (!prizes.length) return null;
    return prizes[randomIndex(prizes.length)];
  }

  function showWinner(name, prize) {
    $("winner-name").textContent = name;
    prizeDisplay.hidden = true;
    if (prize && prize.name) {
      $("prize-name").textContent = prize.name;
      const image = $("prize-image");
      image.onload = () => { prizeDisplay.hidden = false; };
      image.onerror = () => {
        image.removeAttribute("src");
        prizeDisplay.hidden = false;
      };
      image.src = prize.image || "";
      // A missing image should not hide the prize title.
      if (!prize.image) prizeDisplay.hidden = false;
    }
    wheelArea.classList.add("is-winner");
    winnerBackdrop.hidden = false;
    lastFocus = startButton;
    $("close-winner-button").focus({ preventScroll: true });
    $("announcement").textContent = `Winner: ${name}${prize ? `. Prize: ${prize.name}` : ""}`;
    startConfetti();
  }

  function easeOutQuart(t) { return 1 - Math.pow(1 - t, 4); }
  function easeInQuad(t) { return t * t; }

  function animateSpin(targetAngle, done) {
    const startAngle = rotation;
    const distance = targetAngle - startAngle;
    const started = performance.now();
    const total = 2200;
    const acceleration = 300;
    const fast = 1200;
    const deceleration = 700;
    const accelDistance = distance * .08;
    const fastDistance = distance * .62;
    const decelDistance = distance - accelDistance - fastDistance;

    function frame(now) {
      const elapsed = Math.min(total, now - started);
      let travelled;
      if (elapsed < acceleration) {
        travelled = accelDistance * easeInQuad(elapsed / acceleration);
      } else if (elapsed < acceleration + fast) {
        travelled = accelDistance + fastDistance * ((elapsed - acceleration) / fast);
      } else {
        const t = (elapsed - acceleration - fast) / deceleration;
        travelled = accelDistance + fastDistance + decelDistance * easeOutQuart(t);
      }
      rotation = startAngle + travelled;
      drawWheel();
      if (elapsed < total) window.requestAnimationFrame(frame);
      else {
        rotation = targetAngle;
        drawWheel();
        done();
      }
    }
    window.requestAnimationFrame(frame);
  }

  function startDraw() {
    if (isSpinning) return;
    if (!participants.length) {
      caption.textContent = "Add names to PARTICIPANTS in data/config.js to begin.";
      return;
    }
    isSpinning = true;
    startButton.disabled = true;
    caption.textContent = "Good luck, everyone!";
    setFlapping(true);
    const winnerIndex = randomIndex(participants.length);
    const slice = TAU / participants.length;
    // Each slice starts at top. Align the selected slice's centre to the fixed pointer.
    const desired = -((winnerIndex + .5) * slice);
    const extra = mod(desired - rotation, TAU);
    const distance = 5 * TAU + extra;
    const targetAngle = rotation + distance;
    const prize = choosePrize();

    animateSpin(targetAngle, () => {
      isSpinning = false;
      startButton.disabled = false;
      caption.textContent = "Congratulations!";
      setFlapping(false);
      showWinner(String(participants[winnerIndex]), prize);
    });
  }

  function closeWinner() {
    winnerBackdrop.hidden = true;
    wheelArea.classList.remove("is-winner");
    stopConfetti();
    if (lastFocus) lastFocus.focus({ preventScroll: true });
  }

  function startConfetti() {
    resizeCanvas(confettiCanvas, confettiCtx);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = confettiCanvas.width / dpr;
    const height = confettiCanvas.height / dpr;
    const shapes = ["❄", "✦", "•"];
    const colors = ["#fff2bd", "#e94850", "#5bd18b", "#ffd34e", "#72c9ff"];
    confettiParticles = Array.from({ length: 95 }, () => ({
      x: Math.random() * width,
      y: -Math.random() * height,
      size: 5 + Math.random() * 12,
      speed: 1.2 + Math.random() * 3.2,
      drift: (Math.random() - .5) * 1.5,
      spin: (Math.random() - .5) * .08,
      angle: Math.random() * TAU,
      color: colors[randomIndex(colors.length)],
      symbol: shapes[randomIndex(shapes.length)]
    }));
    if (confettiFrame) cancelAnimationFrame(confettiFrame);
    const started = performance.now();
    function frame(now) {
      const dprNow = Math.min(window.devicePixelRatio || 1, 2);
      const w = confettiCanvas.width / dprNow;
      const h = confettiCanvas.height / dprNow;
      confettiCtx.clearRect(0, 0, w, h);
      confettiCtx.textAlign = "center";
      confettiParticles.forEach((particle) => {
        particle.y += particle.speed;
        particle.x += particle.drift + Math.sin(now / 400 + particle.angle) * .45;
        particle.angle += particle.spin;
        if (particle.y > h + 18) { particle.y = -18; particle.x = Math.random() * w; }
        confettiCtx.globalAlpha = .72 + Math.sin(particle.angle * 5) * .2;
        confettiCtx.fillStyle = particle.color;
        confettiCtx.font = `${particle.size}px serif`;
        confettiCtx.fillText(particle.symbol, particle.x, particle.y);
      });
      confettiCtx.globalAlpha = 1;
      if (now - started < 6500 && !winnerBackdrop.hidden) confettiFrame = requestAnimationFrame(frame);
      else confettiFrame = 0;
    }
    confettiFrame = requestAnimationFrame(frame);
  }

  function stopConfetti() {
    if (confettiFrame) cancelAnimationFrame(confettiFrame);
    confettiFrame = 0;
    confettiCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
  }

  // The requested image assets are optional at runtime: the icon fallback keeps the pointer visible.
  spoonbillImage.addEventListener("load", () => {
    spoonbillImage.classList.add("is-loaded");
    spoonbillFallback.hidden = true;
  });
  spoonbillImage.addEventListener("error", () => {
    spoonbillImage.classList.remove("is-loaded");
    spoonbillFallback.hidden = false;
  });

  $("open-draw-button").addEventListener("click", () => setScreen(true));
  $("back-button").addEventListener("click", () => setScreen(false));
  startButton.addEventListener("click", startDraw);
  $("close-winner-button").addEventListener("click", closeWinner);
  $("draw-again-button").addEventListener("click", () => {
    closeWinner();
    startDraw();
  });
  winnerBackdrop.addEventListener("click", (event) => {
    if (event.target === winnerBackdrop) closeWinner();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !winnerBackdrop.hidden) closeWinner();
  });
  window.addEventListener("resize", resizeCanvases, { passive: true });
  window.addEventListener("orientationchange", () => window.setTimeout(resizeCanvases, 120), { passive: true });

  resizeCanvases();
  animateLights();
  // Avoid leaving an unused animation frame if the page is sent to the background.
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && lightFrame) cancelAnimationFrame(lightFrame);
    else if (!document.hidden) animateLights();
  });
})();
