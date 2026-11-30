// Calculator Input: a real <input> drawn as a 7-segment LCD.
// Digits enter from the right, + − × ÷ and = work, Esc clears.
// input.value always holds the number on screen, and an "input" event fires on every change.
(() => {
  const CELLS = 10;      // digit positions on the screen
  const MAX_DIGITS = 9;  // digits you can type / results can show
  const SEGMENTS = {
    0: 'abcdef', 1: 'bc', 2: 'abdeg', 3: 'abcdg', 4: 'bcfg',
    5: 'acdfg', 6: 'acdefg', 7: 'abc', 8: 'abcdefg', 9: 'abcdfg',
    '-': 'g', E: 'adefg', r: 'eg', o: 'cdeg', ' ': '',
  };
  const OPERATORS = { '+': '+', '-': '-', '*': '*', x: '*', X: '*', '×': '*', '/': '/', '÷': '/' };
  const OP_SYMBOL = { '+': '+', '-': '−', '*': '×', '/': '÷' };

  document.querySelectorAll('.calc-field').forEach(setup);

  function setup(field) {
    const input = field.querySelector('.calc-field__input');
    const digits = field.querySelector('.calc-field__digits');
    const opEl = field.querySelector('.calc-field__op');

    // build the digit cells
    const cells = [];
    for (let i = 0; i < CELLS; i++) {
      const cell = document.createElement('span');
      cell.className = 'seg';
      for (const s of 'abcdefg') cell.appendChild(Object.assign(document.createElement('i'), { className: `seg__${s}` }));
      cell.appendChild(Object.assign(document.createElement('i'), { className: 'seg__dp' }));
      digits.appendChild(cell);
      cells.push(cell);
    }

    let entry = clean(input.value);
    let acc = null;    // left-hand number of a pending operation
    let op = null;     // pending operator
    let fresh = false; // next digit starts a new number
    let notifying = false;

    function clean(value) {
      let v = String(value).replace(/[^0-9.-]/g, '');
      const negative = v.startsWith('-');
      v = v.replace(/-/g, '');
      const dot = v.indexOf('.');
      if (dot !== -1) v = v.slice(0, dot + 1) + v.slice(dot + 1).replace(/\./g, '');
      let count = 0;
      v = [...v].filter((ch) => ch === '.' || ++count <= MAX_DIGITS).join('');
      v = v.replace(/^0+(?=\d)/, '');
      if (v === '' || v === '.') v = '0' + v;
      return (negative && v !== '0' ? '-' : '') + v;
    }

    const digitCount = (s) => s.replace(/\D/g, '').length;

    function format(n) {
      if (!Number.isFinite(n)) return 'Error';
      const intDigits = Math.trunc(Math.abs(n)).toString().length;
      if (intDigits > MAX_DIGITS) return 'Error';
      // round to what fits on screen, and drop float noise (0.1 + 0.2 → 0.3)
      const s = String(parseFloat(n.toFixed(Math.max(0, MAX_DIGITS - intDigits))));
      return s === '-0' ? '0' : s;
    }

    function compute(a, b, operator) {
      if (operator === '+') return a + b;
      if (operator === '-') return a - b;
      if (operator === '*') return a * b;
      return b === 0 ? NaN : a / b;
    }

    function clearAll() {
      entry = '0';
      acc = null;
      op = null;
      fresh = false;
    }

    function press(key) {
      if (entry === 'Error') {
        if (key === 'C' || /[\d.]/.test(key)) clearAll();
        if (key === 'C') return render();
        if (!/[\d.]/.test(key)) return;
      }

      if (/^\d$/.test(key)) {
        if (fresh || entry === '0') { entry = key; fresh = false; }
        else if (entry === '-0') entry = '-' + key;
        else if (digitCount(entry) < MAX_DIGITS) entry += key;
      } else if (key === '.') {
        if (fresh) { entry = '0.'; fresh = false; }
        else if (!entry.includes('.')) entry += '.';
      } else if (key === 'Backspace') {
        if (!fresh) {
          entry = entry.slice(0, -1);
          if (entry === '' || entry === '-') entry = '0';
        }
      } else if (key in OPERATORS) {
        if (op && !fresh) entry = format(compute(acc, parseFloat(entry), op)); // chain: 2 + 3 + → 5
        if (entry === 'Error') { acc = null; op = null; }
        else { acc = parseFloat(entry); op = OPERATORS[key]; fresh = true; }
      } else if (key === '=') {
        if (op) {
          entry = format(compute(acc, parseFloat(entry), op));
          acc = null;
          op = null;
          fresh = true;
        }
      } else if (key === 'C') {
        clearAll();
      } else {
        return; // not a calculator key
      }
      render();
    }

    function render() {
      // turn the text into glyphs; "." lights the decimal point of the digit before it
      const glyphs = [];
      for (const ch of entry) {
        if (ch === '.') {
          if (glyphs.length) glyphs[glyphs.length - 1].dp = true;
          else glyphs.push({ ch: '0', dp: true });
        } else {
          glyphs.push({ ch, dp: false });
        }
      }
      // like a real calculator, whole numbers still show a point: "0."
      if (entry !== 'Error' && !entry.includes('.') && glyphs.length) glyphs[glyphs.length - 1].dp = true;
      while (glyphs.length < CELLS) glyphs.unshift({ ch: ' ', dp: false });

      cells.forEach((cell, i) => {
        const lit = SEGMENTS[glyphs[i].ch] ?? '';
        const parts = cell.children;
        for (let s = 0; s < 7; s++) parts[s].classList.toggle('on', lit.includes('abcdefg'[s]));
        parts[7].classList.toggle('on', glyphs[i].dp);
      });
      opEl.textContent = op ? OP_SYMBOL[op] : '';

      const value = entry === 'Error' ? '' : entry;
      if (input.value !== value) {
        input.value = value;
        notifying = true;
        input.dispatchEvent(new Event('input', { bubbles: true }));
        notifying = false;
      }
    }

    // typing, pasting and mobile keyboards all arrive here
    input.addEventListener('beforeinput', (e) => {
      e.preventDefault();
      if (e.inputType === 'deleteContentBackward') return press('Backspace');
      const text = e.data ?? e.dataTransfer?.getData('text/plain') ?? '';
      for (const ch of text) press(ch === 'c' || ch === 'C' ? 'C' : ch);
    });

    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && op) { e.preventDefault(); press('='); } // otherwise Enter submits the form
      else if (e.key === 'Escape') { e.preventDefault(); press('C'); }
      else if (e.key === 'Delete') { e.preventDefault(); press('C'); }
    });

    // safety net: if anything edits the value directly, snap the display back in sync
    input.addEventListener('input', () => {
      if (notifying) return;
      entry = clean(input.value);
      render();
    });

    render();
  }
})();
