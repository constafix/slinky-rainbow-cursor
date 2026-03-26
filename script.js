(() => {
  const canvas = document.getElementById("stage");
  const ctx = canvas.getContext("2d");
  const shapeButtons = Array.from(document.querySelectorAll(".shape-btn"));

  const state = {
    w: 0,
    h: 0,
    dpr: 1,
    points: [],
    globalAngle: -Math.PI * 0.5,
    shape: "circle",
    targetX: 0,
    targetY: 0
  };

  function normalizeAngleDelta(delta) {
    let d = delta;
    while (d > Math.PI) d -= Math.PI * 2;
    while (d < -Math.PI) d += Math.PI * 2;
    return d;
  }
  const motion = {
    baseDuration: 0.25,
    perRingLag: 0.03,
    enterDuration: 1.1
  };

  function clamp(v, min, max) {
    return Math.min(max, Math.max(min, v));
  }

  function rainbowColor(t, alpha = 1) {
    const hue = 345 - 285 * t;
    return `hsl(${hue.toFixed(1)} 100% 56% / ${alpha})`;
  }

  function drawRegularPolygon(x, y, radius, sides, rotation) {
    ctx.beginPath();
    for (let k = 0; k < sides; k += 1) {
      const a = rotation + (Math.PI * 2 * k) / sides;
      const px = x + Math.cos(a) * radius;
      const py = y + Math.sin(a) * radius;
      if (k === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
  }

  function drawStar(x, y, outerR, innerR, points, rotation) {
    ctx.beginPath();
    for (let k = 0; k < points * 2; k += 1) {
      const r = k % 2 === 0 ? outerR : innerR;
      const a = rotation + (Math.PI * k) / points;
      const px = x + Math.cos(a) * r;
      const py = y + Math.sin(a) * r;
      if (k === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
  }

  function pointCountForViewport() {
    return 40;
  }

  function setSize() {
    const nativeDpr = window.devicePixelRatio || 1;
    const coarse = window.matchMedia("(pointer: coarse)").matches;
    const renderScale = coarse ? 1 : 1.35;

    state.dpr = Math.min(coarse ? 2.2 : 3.5, Math.max(1, nativeDpr * renderScale));
    state.w = window.innerWidth;
    state.h = window.innerHeight;
    if (state.targetX === 0 && state.targetY === 0) {
      state.targetX = state.w * 0.5;
      state.targetY = state.h * 0.5;
    }

    canvas.width = Math.floor(state.w * state.dpr);
    canvas.height = Math.floor(state.h * state.dpr);
    canvas.style.width = `${state.w}px`;
    canvas.style.height = `${state.h}px`;

    ctx.setTransform(state.dpr, 0, 0, state.dpr, 0, 0);
    ctx.lineCap = "round";
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = coarse ? "medium" : "high";

    initPoints();
  }

  function initPoints() {
    state.points.length = 0;
    const count = pointCountForViewport();
    const baseX = state.w * 0.5;
    const baseY = state.h / 1.33;

    for (let i = 0; i < count; i += 1) {
      const p = { x: baseX, y: baseY, moveX: null, moveY: null };

      p.moveX = gsap.quickTo(p, "x", {
        duration: motion.baseDuration + motion.perRingLag * i,
        ease: `elastic.out(${(i / 80).toFixed(4)})`
      });
      p.moveY = gsap.quickTo(p, "y", {
        duration: motion.baseDuration + motion.perRingLag * i,
        ease: `elastic.out(${(i / 80).toFixed(4)})`
      });

      state.points.push(p);
    }

    state.points.forEach((p, i) => {
      gsap.to(p, {
        duration: motion.enterDuration,
        y: state.h * 0.25,
        ease: "elastic.out(0.7)",
        delay: 0.0025 * i
      });
    });
  }

  function drawSlinky() {
    const arr = state.points;
    const denom = Math.max(1, arr.length - 2);
    ctx.save();
    ctx.globalCompositeOperation = "source-over";
    ctx.globalAlpha = 1;

    for (let i = 0; i < arr.length - 1; i += 1) {
      const p = arr[i];
      const next = arr[i + 1];

      const nx = 0.5 - p.x / Math.max(1, state.w);
      const ny = 0.5 - p.y / Math.max(1, state.h);
      const x = p.x - i * (4 * nx + 1.2);
      const y = p.y - i * (8 * ny + 2.4);
      const idleX = 0;
      const idleY = 0;
      const radius = 100 + i * 0.2;

      const t = i / denom;
      const color = rainbowColor(t, 1);

      const rot = Math.atan2(next.y - p.y, next.x - p.x);
      const rawOrient = rot + Math.PI * 0.5;
      const orient = state.shape === "circle" ? rawOrient : state.globalAngle;

      ctx.lineWidth = 2.2;
      ctx.strokeStyle = color;

      if (state.shape === "triangle") {
        drawRegularPolygon(x + idleX, y - idleY, radius, 3, orient);
      } else if (state.shape === "square") {
        drawRegularPolygon(x + idleX, y - idleY, radius, 4, orient + Math.PI * 0.25);
      } else if (state.shape === "star") {
        drawStar(x + idleX, y - idleY, radius, radius * 0.45, 5, orient - Math.PI * 0.5);
      } else {
        ctx.beginPath();
        ctx.arc(x + idleX, y - idleY, radius, 0, 2 * Math.PI);
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  function update() {
    if (state.points.length > 7) {
      const a = state.points[2];
      const b = state.points[7];
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const len2 = dx * dx + dy * dy;
      if (len2 > 25) {
        const raw = Math.atan2(dy, dx) + Math.PI * 0.5;
        state.globalAngle += normalizeAngleDelta(raw - state.globalAngle);
      }
    }
    ctx.clearRect(0, 0, state.w, state.h);
    drawSlinky();
  }

  function onPointerMove(e) {
    const x = clamp(e.clientX, 0, state.w);
    const y = clamp(e.clientY, 0, state.h);
    state.points.forEach((p) => {
      p.moveX(x);
      p.moveY(y);
    });
    state.targetX = x;
    state.targetY = y;
  }

  function syncShapeButtons() {
    shapeButtons.forEach((btn) => {
      const active = btn.dataset.shape === state.shape;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", active ? "true" : "false");
    });
  }

  function onShapeClick(e) {
    const shape = e.currentTarget.dataset.shape;
    if (!shape) return;
    state.shape = shape;
    syncShapeButtons();
  }

  function onKeyDown(e) {
    if (e.key === "1") state.shape = "circle";
    if (e.key === "2") state.shape = "triangle";
    if (e.key === "3") state.shape = "square";
    if (e.key === "4") state.shape = "star";
    syncShapeButtons();
  }

  window.addEventListener("resize", setSize, { passive: true });
  window.addEventListener("pointermove", onPointerMove, { passive: true });
  window.addEventListener("keydown", onKeyDown);
  shapeButtons.forEach((btn) => btn.addEventListener("click", onShapeClick));

  setSize();
  syncShapeButtons();
  gsap.ticker.add(update);
})();
