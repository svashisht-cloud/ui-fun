// LCD Text Input: a real <input> drawn on a 14-segment alphanumeric LCD.
// Type letters, digits and symbols; long text scrolls like a real display.
// input.value keeps exactly what was typed; the screen shows it in capitals.
(() => {
  const CELLS = 12; // characters visible on the screen

  // segment shapes in a 46 × 72 box (the extra width holds the decimal point)
  const SEGMENTS = {
    a:  '3,2.5 5.5,0 34.5,0 37,2.5 34.5,5 5.5,5',
    b:  '37.5,3 40,5.5 40,32.5 37.5,35 35,32.5 35,5.5',
    c:  '37.5,37 40,39.5 40,66.5 37.5,69 35,66.5 35,39.5',
    d:  '3,69.5 5.5,67 34.5,67 37,69.5 34.5,72 5.5,72',
    e:  '2.5,37 5,39.5 5,66.5 2.5,69 0,66.5 0,39.5',
    f:  '2.5,3 5,5.5 5,32.5 2.5,35 0,32.5 0,5.5',
    g1: '3,36 5.5,33.5 17,33.5 19.5,36 17,38.5 5.5,38.5',
    g2: '20.5,36 23,33.5 34.5,33.5 37,36 34.5,38.5 23,38.5',
    h:  '6,6.5 9.5,6.5 16.5,26 16.5,31.5 13,31.5 6,12',      // diagonal, upper left
    i:  '20,6 22.5,8.5 22.5,30.5 20,33 17.5,30.5 17.5,8.5', // vertical, upper middle
    j:  '34,6.5 30.5,6.5 23.5,26 23.5,31.5 27,31.5 34,12',  // diagonal, upper right
    k:  '6,65.5 9.5,65.5 16.5,46 16.5,40.5 13,40.5 6,60',   // diagonal, lower left
    l:  '20,39 22.5,41.5 22.5,63.5 20,66 17.5,63.5 17.5,41.5', // vertical, lower middle
    m:  '34,65.5 30.5,65.5 23.5,46 23.5,40.5 27,40.5 34,60', // diagonal, lower right
  };
  const NAMES = Object.keys(SEGMENTS);

  // which segments light up for each character ("dp" = the decimal point)
  const FONT = {
    A: 'a b c e f g1 g2', B: 'a b c d g2 i l', C: 'a d e f', D: 'a b c d i l',
    E: 'a d e f g1 g2', F: 'a e f g1', G: 'a c d e f g2', H: 'b c e f g1 g2',
    I: 'a d i l', J: 'b c d e', K: 'e f g1 j m', L: 'd e f',
    M: 'b c e f h j', N: 'b c e f h m', O: 'a b c d e f', P: 'a b e f g1 g2',
    Q: 'a b c d e f m', R: 'a b e f g1 g2 m', S: 'a c d f g1 g2', T: 'a i l',
    U: 'b c d e f', V: 'e f j k', W: 'b c e f k m', X: 'h j k m',
    Y: 'h j l', Z: 'a d j k',
    0: 'a b c d e f j k', 1: 'b c j', 2: 'a b d e g1 g2', 3: 'a b c d g2',
    4: 'b c f g1 g2', 5: 'a d f g1 m', 6: 'a c d e f g1 g2', 7: 'a b c',
    8: 'a b c d e f g1 g2', 9: 'a b c d f g1 g2',
    ' ': '', '-': 'g1 g2', '+': 'g1 g2 i l', '*': 'g1 g2 h i j k l m', '/': 'j k',
    '\\': 'h m', '_': 'd', '=': 'g1 g2 d', "'": 'i', '"': 'b i', '(': 'j m',
    ')': 'h k', '<': 'j m', '>': 'h k', '[': 'a d e f', ']': 'a b c d',
    '?': 'a b g2 l dp', '!': 'i dp', '#': 'b c d g1 g2 i l', '$': 'a c d f g1 g2 i l',
    '%': 'c f g1 g2 j k', '@': 'a b d e f g2 i', '&': 'a d e h j g1 m', ',': 'k', ':': 'i l',
  };

  const allowed = (ch) => ch === '.' || ch.toUpperCase() in FONT;
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const SVG = 'http://www.w3.org/2000/svg';

  document.querySelectorAll('.lcd-field').forEach(setup);

  function setup(field) {
    const input = field.querySelector('.lcd-field__input');
    const screen = field.querySelector('.lcd-field__chars');
    const placeholder = (input.dataset.placeholder || '').toUpperCase();
    const maxLength = input.maxLength > 0 ? input.maxLength : 40;

    // build the character cells
    const cells = [];
    for (let n = 0; n < CELLS; n++) {
      const svg = document.createElementNS(SVG, 'svg');
      svg.setAttribute('class', 'seg14');
      svg.setAttribute('viewBox', '0 0 46 72');
      const parts = {};
      for (const name of NAMES) {
        const p = document.createElementNS(SVG, 'polygon');
        p.setAttribute('points', SEGMENTS[name]);
        p.setAttribute('class', `seg14__${name}`);
        svg.appendChild(p);
        parts[name] = p;
      }
      const dp = document.createElementNS(SVG, 'rect');
      Object.entries({ x: 41, y: 67, width: 5, height: 5, rx: 1 }).forEach(([k, v]) => dp.setAttribute(k, v));
      svg.appendChild(dp);
      parts.dp = dp;
      screen.appendChild(svg);
      cells.push({ svg, parts });
    }

    let notifying = false;
    let scroll = 0;   // marquee position for long text while not focused
    let pause = 0;
    let timer = 0;

    // text → glyphs; "." lights the decimal point of the character before it
    function toGlyphs(text) {
      const glyphs = [];
      for (const ch of text) {
        const last = glyphs[glyphs.length - 1];
        if (ch === '.' && last && !last.dp) last.dp = true;
        else glyphs.push({ ch: ch === '.' ? ' ' : ch.toUpperCase(), dp: ch === '.' });
      }
      return glyphs;
    }

    function render() {
      const focused = document.activeElement === input;
      let glyphs = toGlyphs(input.value);
      const showPlaceholder = !glyphs.length && !focused && placeholder;
      if (showPlaceholder) glyphs = toGlyphs(placeholder);

      let view;
      let cursor = -1;
      if (focused) {
        // typing: keep the end in view, with a blinking cursor after it
        view = glyphs.slice(-(CELLS - 1));
        cursor = view.length;
      } else if (glyphs.length > CELLS) {
        view = glyphs.slice(scroll, scroll + CELLS);
      } else {
        view = glyphs;
      }

      cells.forEach(({ svg, parts }, n) => {
        const g = view[n];
        const lit = g ? (FONT[g.ch] ?? '').split(' ') : [];
        for (const name of NAMES) parts[name].classList.toggle('on', lit.includes(name));
        parts.dp.classList.toggle('on', !!g?.dp || lit.includes('dp'));
        svg.classList.toggle('is-cursor', n === cursor);
      });
      field.classList.toggle('is-placeholder', !!showPlaceholder);
    }

    // long text scrolls along the screen (pausing at each end) while not focused
    function marquee() {
      clearInterval(timer);
      scroll = 0;
      pause = 4;
      const length = toGlyphs(input.value).length;
      if (reduceMotion || document.activeElement === input || length <= CELLS) return render();
      timer = setInterval(() => {
        if (pause > 0) { pause--; return; }
        scroll++;
        if (scroll > length - CELLS) { scroll = 0; pause = 6; }
        else if (scroll === length - CELLS) pause = 6;
        render();
      }, 280);
      render();
    }

    function setValue(next) {
      if (next === input.value) return;
      input.value = next;
      notifying = true;
      input.dispatchEvent(new Event('input', { bubbles: true }));
      notifying = false;
      render();
    }

    // handle editing ourselves: type at the end, backspace from the end, like the hardware
    input.addEventListener('beforeinput', (e) => {
      if (e.inputType === 'insertCompositionText') return; // let IME keyboards compose; synced below
      e.preventDefault();
      let v = input.value;
      if (e.inputType === 'deleteContentBackward') v = v.slice(0, -1);
      else if (e.inputType === 'deleteWordBackward') v = v.replace(/(\S+\s*|\s+)$/, '');
      else {
        const text = e.data ?? e.dataTransfer?.getData('text/plain') ?? '';
        for (const ch of text) if (allowed(ch) && v.length < maxLength) v += ch;
      }
      setValue(v);
    });

    // safety net (IME input, autofill, scripts): keep only characters the display can show
    input.addEventListener('input', () => {
      if (notifying) return;
      const filtered = [...input.value].filter(allowed).join('').slice(0, maxLength);
      if (filtered !== input.value) setValue(filtered);
      else render();
    });

    input.addEventListener('focus', () => { clearInterval(timer); render(); });
    input.addEventListener('blur', marquee);

    marquee();
  }
})();
