(() => {
  const canvas = document.querySelector("[data-forge-canvas]");
  const host = canvas?.closest("[data-forge-scene]");
  if (!canvas || !host) return;

  const context = canvas.getContext("2d", { alpha: true, desynchronized: true });
  if (!context) return;
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const smallScreen = window.matchMedia("(max-width: 820px)");
  const lowPower = navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4;
  const colors = ["100, 241, 204", "111, 149, 255", "166, 133, 255", "241, 128, 214"];
  let width = 0;
  let height = 0;
  let points = [];
  let frame = 0;
  let visible = true;
  let pointer = { x: 0, y: 0 };
  let start = performance.now();

  const makePoints = () => {
    const rings = smallScreen.matches || lowPower ? 4 : 6;
    const perRing = smallScreen.matches || lowPower ? 30 : 46;
    points = [];
    for (let ring = 0; ring < rings; ring += 1) {
      for (let index = 0; index < perRing; index += 1) {
        const angle = (index / perRing) * Math.PI * 2;
        points.push({
          angle,
          ring,
          phase: (ring / rings) * Math.PI * 1.8,
          offset: Math.sin((index / perRing) * 3 * Math.PI + ring) * 0.22,
          color: (ring + Math.floor(index / (perRing / 4))) % colors.length,
        });
      }
    }
  };

  const resize = () => {
    const bounds = host.getBoundingClientRect();
    const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
    width = Math.max(1, bounds.width);
    height = Math.max(1, bounds.height);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    draw(performance.now(), true);
  };

  const project = (point, elapsed) => {
    const rotation = elapsed * (smallScreen.matches ? 0.000035 : 0.000055);
    const angle = point.angle + point.phase + rotation;
    const ringCount = smallScreen.matches || lowPower ? 4 : 6;
    const ringRatio = (point.ring + 1) / ringCount;
    const orbit = Math.min(width, height) * (0.1 + ringRatio * 0.28 + point.offset);
    const movement = motion.matches ? 0 : (pointer.x * 0.018 + pointer.y * 0.012);
    const x = Math.cos(angle) * orbit * 0.88 + width * 0.5 + movement;
    const y = Math.sin(angle * 1.06 + point.phase) * orbit * 0.68 + height * 0.51 - movement * 0.4;
    const depth = (Math.sin(angle + point.phase) + 1) / 2;
    return { x, y, depth, size: 0.65 + depth * 1.6, color: point.color };
  };

  function draw(now, staticFrame = false) {
    if (!width || !height) return;
    context.clearRect(0, 0, width, height);
    const elapsed = staticFrame || motion.matches ? 0 : now - start;
    const projected = points.map((point) => project(point, elapsed));
    const maxLink = smallScreen.matches ? 34 : 42;
    for (let i = 0; i < projected.length; i += 1) {
      const a = projected[i];
      for (let step = 1; step <= 2; step += 1) {
        const b = projected[(i + step) % projected.length];
        if (a.color !== b.color || Math.hypot(a.x - b.x, a.y - b.y) > maxLink) continue;
        const alpha = 0.035 + Math.min(a.depth, b.depth) * 0.085;
        context.beginPath();
        context.moveTo(a.x, a.y);
        context.lineTo(b.x, b.y);
        context.strokeStyle = `rgba(${colors[a.color]}, ${alpha})`;
        context.lineWidth = 0.7;
        context.stroke();
      }
    }
    projected.forEach((point) => {
      context.beginPath();
      context.arc(point.x, point.y, point.size, 0, Math.PI * 2);
      context.fillStyle = `rgba(${colors[point.color]}, ${0.14 + point.depth * 0.55})`;
      context.shadowColor = `rgba(${colors[point.color]}, 0.48)`;
      context.shadowBlur = smallScreen.matches || lowPower ? 5 : 9;
      context.fill();
    });
    context.shadowBlur = 0;
  }

  const animate = (now) => {
    if (!visible || document.hidden || motion.matches || smallScreen.matches || lowPower) return;
    draw(now);
    frame = requestAnimationFrame(animate);
  };
  const stop = () => {
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
  };
  const startAnimation = () => {
    stop();
    if (visible && !document.hidden && !motion.matches && !smallScreen.matches && !lowPower) {
      frame = requestAnimationFrame(animate);
    }
  };

  host.addEventListener("pointermove", (event) => {
    if (smallScreen.matches || motion.matches) return;
    const bounds = host.getBoundingClientRect();
    pointer = {
      x: (event.clientX - bounds.left - bounds.width / 2) / Math.max(bounds.width, 1),
      y: (event.clientY - bounds.top - bounds.height / 2) / Math.max(bounds.height, 1),
    };
  }, { passive: true });
  host.addEventListener("pointerleave", () => { pointer = { x: 0, y: 0 }; }, { passive: true });
  window.addEventListener("resize", resize, { passive: true });
  document.addEventListener("visibilitychange", startAnimation);
  motion.addEventListener?.("change", () => {
    start = performance.now();
    resize();
    startAnimation();
  });
  smallScreen.addEventListener?.("change", () => {
    makePoints();
    resize();
    startAnimation();
  });
  if ("IntersectionObserver" in window) {
    new IntersectionObserver((entries) => {
      visible = entries[0]?.isIntersecting ?? true;
      if (visible) startAnimation();
      else stop();
    }, { threshold: 0.05 }).observe(host);
  }

  makePoints();
  resize();
  startAnimation();
})();
