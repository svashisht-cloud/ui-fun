// Water Button: a tiny 2D wave simulation. Clicks drop "stones" into the water;
// waves spread, bounce off the pill-shaped edge, interfere, and fade out.
// The pool floor (tiles + label) is drawn underneath and refracted by the waves.
(() => {
  const CELL = 2;          // simulation cell size in CSS px
  const STEPS = 2;         // simulation steps per frame (= wave speed)
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const DAMPING = reduceMotion ? 0.97 : 0.983; // per step: lower = water calms sooner
  const REFRACT = 5;       // how far waves bend the floor (px per unit of slope)
  const SPLASH = reduceMotion ? 3 : 6;         // click strength
  const WAKE = 0.9;        // strength of the trail left by a moving pointer

  document.querySelectorAll('.water-btn').forEach(setup);

  function setup(btn) {
    const canvas = btn.querySelector('.water-btn__canvas');
    const label = btn.querySelector('.water-btn__label');
    const ctx = canvas.getContext('2d');
    let W = 0, H = 0, scale = 1, gw = 0, gh = 0;
    let cur, prev, mask, gradX, gradY, floor, out;
    let raf = 0, lastWake = 0, pressed = false;

    function build() {
      W = canvas.clientWidth;
      H = canvas.clientHeight;
      if (!W || !H) return;
      scale = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(W * scale);
      canvas.height = Math.round(H * scale);

      // simulation grid, with a 1-cell border of "wall" all round
      gw = Math.ceil(W / CELL) + 2;
      gh = Math.ceil(H / CELL) + 2;
      cur = new Float32Array(gw * gh);
      prev = new Float32Array(gw * gh);
      gradX = new Float32Array(gw * gh);
      gradY = new Float32Array(gw * gh);
      mask = new Uint8Array(gw * gh);

      // water only exists inside the pill: waves reflect off its rounded edge
      const r = H / 2;
      for (let y = 1; y < gh - 1; y++) {
        for (let x = 1; x < gw - 1; x++) {
          const cx = (x - 0.5) * CELL;
          const cy = (y - 0.5) * CELL;
          const px = Math.min(Math.max(cx, r), W - r);
          if (Math.hypot(cx - px, cy - r) <= r - 0.5) mask[y * gw + x] = 1;
        }
      }

      floor = paintFloor();
      out = ctx.createImageData(canvas.width, canvas.height);
      render();
    }

    // the pool floor: turquoise gradient, tile grid, the label, darker deep edges
    function paintFloor() {
      const off = document.createElement('canvas');
      off.width = canvas.width;
      off.height = canvas.height;
      const g = off.getContext('2d');
      g.scale(scale, scale);

      const water = g.createLinearGradient(0, 0, 0, H);
      water.addColorStop(0, '#9be8f3');
      water.addColorStop(1, '#3fb3cf');
      g.fillStyle = water;
      g.fillRect(0, 0, W, H);

      const TILE = 18;
      g.strokeStyle = 'rgba(255, 255, 255, 0.5)';
      g.lineWidth = 1.5;
      g.beginPath();
      for (let x = (W / 2) % TILE; x < W; x += TILE) { g.moveTo(x, 0); g.lineTo(x, H); }
      for (let y = (H / 2) % TILE; y < H; y += TILE) { g.moveTo(0, y); g.lineTo(W, y); }
      g.stroke();

      const style = getComputedStyle(label);
      const text = label.textContent.trim();
      g.font = style.font;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillStyle = 'rgba(0, 60, 85, 0.22)';         // soft shadow on the floor
      g.fillText(text, W / 2 + 2, H / 2 + 3);
      g.fillStyle = style.color;
      g.fillText(text, W / 2, H / 2 + 1);

      // deeper, darker water towards the walls
      g.save();
      g.filter = 'blur(6px)';
      g.strokeStyle = 'rgba(0, 70, 100, 0.35)';
      g.lineWidth = 12;
      g.beginPath();
      g.roundRect(0, 0, W, H, H / 2);
      g.stroke();
      g.restore();

      return g.getImageData(0, 0, off.width, off.height).data;
    }

    function step() {
      for (let y = 1; y < gh - 1; y++) {
        let i = y * gw + 1;
        for (let x = 1; x < gw - 1; x++, i++) {
          if (!mask[i]) { prev[i] = 0; continue; }
          prev[i] = ((cur[i - 1] + cur[i + 1] + cur[i - gw] + cur[i + gw]) * 0.5 - prev[i]) * DAMPING;
        }
      }
      const t = prev; prev = cur; cur = t;
    }

    function render() {
      for (let y = 1; y < gh - 1; y++) {
        let i = y * gw + 1;
        for (let x = 1; x < gw - 1; x++, i++) {
          gradX[i] = cur[i + 1] - cur[i - 1];
          gradY[i] = cur[i + gw] - cur[i - gw];
        }
      }
      const cw = canvas.width;
      const ch = canvas.height;
      const dst = out.data;
      const toGrid = 1 / (scale * CELL);
      const shift = REFRACT * scale;

      for (let py = 0; py < ch; py++) {
        const fyAbs = py * toGrid + 0.5;
        const y0 = fyAbs | 0;
        const fy = fyAbs - y0;
        for (let px = 0; px < cw; px++) {
          const fxAbs = px * toGrid + 0.5;
          const x0 = fxAbs | 0;
          const fx = fxAbs - x0;
          const i = y0 * gw + x0;
          // bilinear slope of the water surface at this pixel
          const a = 1 - fx, b = 1 - fy;
          const sx = (gradX[i] * a + gradX[i + 1] * fx) * b + (gradX[i + gw] * a + gradX[i + gw + 1] * fx) * fy;
          const sy = (gradY[i] * a + gradY[i + 1] * fx) * b + (gradY[i + gw] * a + gradY[i + gw + 1] * fx) * fy;

          // refraction: look at the floor slightly off to the side
          let qx = (px + sx * shift) | 0;
          let qy = (py + sy * shift) | 0;
          qx = qx < 0 ? 0 : qx >= cw ? cw - 1 : qx;
          qy = qy < 0 ? 0 : qy >= ch ? ch - 1 : qy;
          const si = (qy * cw + qx) * 4;

          // lighting: slopes facing the top-left light are brighter, plus a glint
          const tilt = -(sx + sy);
          const shade = 1 + tilt * 0.35;
          const glint = tilt > 0.7 ? (tilt - 0.7) * (tilt - 0.7) * 110 : 0;

          const di = (py * cw + px) * 4;
          dst[di] = floor[si] * shade + glint;
          dst[di + 1] = floor[si + 1] * shade + glint;
          dst[di + 2] = floor[si + 2] * shade + glint;
          dst[di + 3] = 255;
        }
      }
      ctx.putImageData(out, 0, 0);
    }

    function tick() {
      for (let s = 0; s < STEPS; s++) step();
      render();
      // stop animating once the water is still
      let energy = 0;
      for (let i = 0; i < cur.length; i++) energy = Math.max(energy, Math.abs(cur[i]));
      if (energy < 0.02) { // below this the ripples are invisible
        cur.fill(0);
        prev.fill(0);
        render();
        raf = 0;
        return;
      }
      raf = requestAnimationFrame(tick);
    }

    function drop(cssX, cssY, radius, strength) {
      if (!cur) return;
      const gx = cssX / CELL + 0.5;
      const gy = cssY / CELL + 0.5;
      const r = radius;
      for (let y = Math.max(1, Math.floor(gy - r)); y <= Math.min(gh - 2, Math.ceil(gy + r)); y++) {
        for (let x = Math.max(1, Math.floor(gx - r)); x <= Math.min(gw - 2, Math.ceil(gx + r)); x++) {
          const i = y * gw + x;
          const d = Math.hypot(x - gx, y - gy);
          if (d < r && mask[i]) cur[i] -= strength * (0.5 + 0.5 * Math.cos((Math.PI * d) / r));
        }
      }
      if (!raf) raf = requestAnimationFrame(tick);
    }

    const local = (e) => {
      const rect = canvas.getBoundingClientRect();
      return [e.clientX - rect.left, e.clientY - rect.top];
    };

    btn.addEventListener('pointerdown', (e) => {
      pressed = true;
      const [x, y] = local(e);
      drop(x, y, 5, SPLASH);
    });
    btn.addEventListener('pointermove', (e) => {
      const now = performance.now();
      if (now - lastWake < 32) return;
      lastWake = now;
      const [x, y] = local(e);
      drop(x, y, 3, pressed ? WAKE * 2 : WAKE);
    });
    const release = () => { pressed = false; };
    btn.addEventListener('pointerup', release);
    btn.addEventListener('pointerleave', release);
    btn.addEventListener('pointercancel', release);
    btn.addEventListener('keydown', (e) => {
      if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) drop(W / 2, H / 2, 6, SPLASH);
    });

    new ResizeObserver(() => build()).observe(canvas);
    if (document.fonts) document.fonts.ready.then(build);
    build();
  }
})();
