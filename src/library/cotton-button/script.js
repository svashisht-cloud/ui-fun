// Cotton Button: the dent follows the pointer and sinks under it.
// Hover = soft dent, press = deep dent at the exact spot, release = slow, springy rebound.
(() => {
  const template = document.getElementById('cotton-filter');
  if (!template) return;
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // A radial "pinch" displacement map (built once): every pixel points away from
  // the centre with a soft falloff, so the filter pulls texture in toward the dent.
  const SIZE = 128;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(SIZE, SIZE);
  for (let py = 0; py < SIZE; py++) {
    for (let px = 0; px < SIZE; px++) {
      const nx = (px + 0.5) / (SIZE / 2) - 1;
      const ny = (py + 0.5) / (SIZE / 2) - 1;
      const dist = Math.hypot(nx, ny);
      const falloff = dist < 1 ? (1 - dist * dist) ** 2 : 0;
      const k = falloff / 0.29; // normalise so the strongest push is ~1
      const i = (py * SIZE + px) * 4;
      img.data[i] = 128 + 127 * Math.max(-1, Math.min(1, nx * k));
      img.data[i + 1] = 128 + 127 * Math.max(-1, Math.min(1, ny * k));
      img.data[i + 2] = 128;
      img.data[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  const dentMapUrl = canvas.toDataURL();

  document.querySelectorAll('.cotton-btn').forEach((btn, index) => {
    const puff = btn.querySelector('.cotton-btn__puff');

    // each button gets its own copy of the filter so dents don't interfere
    const filter = template.cloneNode(true);
    filter.id = `cotton-filter-${index}`;
    template.parentNode.appendChild(filter);
    puff.style.filter = `url(#${filter.id})`;
    const mapEl = filter.querySelector('.cotton-dent-map');
    const warpEl = filter.querySelector('.cotton-dent-warp');
    mapEl.setAttribute('href', dentMapUrl);

    const HOVER = { depth: 0.45, radius: 32 };
    const PRESS = { depth: 1.0, radius: 46 };

    const s = {
      x: 0, y: 0, tx: 0, ty: 0,          // dent position (current / target)
      d: 0, dv: 0, td: 0,                // depth (value / velocity / target)
      r: HOVER.radius, rv: 0, tr: HOVER.radius,
      pressed: false,
    };
    let raf = 0;
    let last = 0;

    const setTarget = (e) => {
      const rect = btn.getBoundingClientRect();
      s.tx = e.clientX - rect.left;
      s.ty = e.clientY - rect.top;
    };

    const spring = (value, velocity, target, stiffness, damping, dt) => {
      const accel = stiffness * (target - value) - damping * velocity;
      velocity += accel * dt;
      return [value + velocity * dt, velocity];
    };

    const render = () => {
      const w = btn.clientWidth;
      const h = btn.clientHeight;
      btn.style.setProperty('--x', `${s.x}px`);
      btn.style.setProperty('--y', `${s.y}px`);
      btn.style.setProperty('--r', `${s.r}px`);
      btn.style.setProperty('--d', Math.max(0, s.d).toFixed(3)); // dent shading (never negative)
      btn.style.setProperty('--s', s.d.toFixed(3));              // squish: goes negative = puffs up on rebound
      btn.style.setProperty('--tx', `${((s.x - w / 2) * s.d * 0.05).toFixed(2)}px`);
      btn.style.setProperty('--ty', `${((s.y - h / 2) * s.d * 0.08 + s.d * 2).toFixed(2)}px`);

      // move + scale the warp to sit under the dent
      const size = s.r * 2.6;
      mapEl.setAttribute('x', (s.x - size / 2).toFixed(1));
      mapEl.setAttribute('y', (s.y - size / 2).toFixed(1));
      mapEl.setAttribute('width', size.toFixed(1));
      mapEl.setAttribute('height', size.toFixed(1));
      warpEl.setAttribute('scale', (Math.max(0, s.d) * s.r * 0.55).toFixed(2));
    };

    const tick = (now) => {
      const dt = Math.min(0.032, (now - last) / 1000 || 0.016);
      last = now;

      // cotton follows the finger lazily
      const follow = 1 - Math.exp(-dt * 14);
      s.x += (s.tx - s.x) * follow;
      s.y += (s.ty - s.y) * follow;

      // sinking in is quick and firm; rebounding is lazy and overshoots into a little puff
      const sinking = s.td > s.d;
      [s.d, s.dv] = spring(s.d, s.dv, s.td, sinking ? 260 : 12, sinking ? 24 : 3.4, dt);
      [s.r, s.rv] = spring(s.r, s.rv, s.tr, 120, 14, dt);
      render();

      const settled =
        Math.abs(s.td - s.d) < 0.001 && Math.abs(s.dv) < 0.001 &&
        Math.abs(s.tr - s.r) < 0.05 && Math.abs(s.tx - s.x) < 0.1 && Math.abs(s.ty - s.y) < 0.1;
      raf = settled ? 0 : requestAnimationFrame(tick);
    };

    const kick = () => {
      if (reduceMotion) {
        Object.assign(s, { x: s.tx, y: s.ty, d: s.td, r: s.tr, dv: 0, rv: 0 });
        render();
        return;
      }
      if (!raf) {
        last = performance.now();
        raf = requestAnimationFrame(tick);
      }
    };

    const aim = (mode) => {
      s.td = mode.depth;
      s.tr = mode.radius;
      kick();
    };

    btn.addEventListener('pointerenter', (e) => {
      setTarget(e);
      if (s.d < 0.02) { s.x = s.tx; s.y = s.ty; } // start the dent where we entered
      aim(s.pressed ? PRESS : HOVER);
    });
    btn.addEventListener('pointermove', (e) => {
      setTarget(e);
      kick();
    });
    btn.addEventListener('pointerdown', (e) => {
      setTarget(e);
      s.pressed = true;
      btn.setPointerCapture(e.pointerId);
      aim(PRESS);
    });
    const release = (e) => {
      s.pressed = false;
      const rect = btn.getBoundingClientRect();
      const inside = e.clientX >= rect.left && e.clientX <= rect.right && e.clientY >= rect.top && e.clientY <= rect.bottom;
      aim(inside && e.pointerType === 'mouse' ? HOVER : { depth: 0, radius: HOVER.radius });
    };
    btn.addEventListener('pointerup', release);
    btn.addEventListener('pointercancel', release);
    btn.addEventListener('pointerleave', () => {
      if (!s.pressed) aim({ depth: 0, radius: HOVER.radius });
    });

    // keyboard: squish from the middle
    const center = () => { s.tx = btn.clientWidth / 2; s.ty = btn.clientHeight / 2; s.x = s.tx; s.y = s.ty; };
    btn.addEventListener('keydown', (e) => {
      if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { center(); aim(PRESS); }
    });
    btn.addEventListener('keyup', (e) => {
      if (e.key === ' ' || e.key === 'Enter') aim({ depth: 0, radius: HOVER.radius });
    });

    s.x = s.tx = btn.clientWidth / 2;
    s.y = s.ty = btn.clientHeight / 2;
    render();
  });
})();
