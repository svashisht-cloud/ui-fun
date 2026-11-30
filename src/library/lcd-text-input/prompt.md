Create a text input that looks like a retro alphanumeric LCD (14-segment "starburst" display), using HTML, CSS, inline SVG and vanilla JavaScript (no libraries, no web fonts).

Look:
- A dark gadget body (gradient #3b3e44 → #282a2e, black border, hard offset shadow) with a small uppercase label ("NAME") and a tiny decorative solar panel.
- A greenish LCD screen (gradient #c6d4ae → #a8b98f, inset shadow) with 12 character cells, slightly slanted (skewX -6deg).
- Each character is an SVG with 14 segments: top, bottom, four outer verticals, a split middle bar (two halves), two centre verticals and four diagonals, plus a decimal point. Unlit segments are faintly visible; lit ones are near-black.
- Include a segment map for A–Z, 0–9 (zero with a diagonal slash so it differs from O) and common symbols (- + * / = ? ! # $ % @ ' " ( ) [ ] _ , :). "!" and "?" use the decimal point as their dot.
- When empty and unfocused, show a dim placeholder from a data-placeholder attribute.

Behaviour:
- Typing appends at the end (like real hardware); Backspace removes from the end; Ctrl/Alt+Backspace removes a word. Lowercase is displayed in capitals but input.value keeps the original text.
- A "." lights the decimal point of the previous character instead of taking a cell.
- Characters the display can't draw are ignored (including when pasted); respect maxlength.
- While focused, keep the end of the text in view with a blinking cursor (the bottom segment of the next cell). When unfocused and the text is longer than the screen, scroll it like a marquee, pausing at each end (no marquee under prefers-reduced-motion).

Technique / accessibility:
- Keep a real <input> stretched invisibly over the screen for focus, typing, IME/mobile keyboards, forms and screen readers. Handle edits in beforeinput (let composition events through and sanitise in an input listener), and dispatch "input" events when the value changes.
- Show a clear focus ring around the screen.

Return the HTML, the CSS and the JavaScript separately.
