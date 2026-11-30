Create a playful "bouncing dots" loading indicator using only HTML and CSS (no JavaScript, no libraries).

Look:
- Three round dots in a row (about 18px each, 10px apart), each with a thick black outline and a bold flat fill: pink (#ff5d8f), yellow (#ffd23f) and blue (#3a86ff).
- They sit on a shared baseline inside a container about 60px tall.

Motion:
- Each dot hops up and down continuously, one after another (stagger the start by ~0.15s per dot) so it reads as a wave.
- Add squash and stretch: squashed wide and flat when it touches the ground (scale ~1.25 × 0.75), round in the middle of the jump, slightly stretched tall at the top (~0.9 × 1.1).
- One hop takes about 0.6s with an ease that feels like gravity; use alternate direction so it falls back naturally.

Requirements:
- Wrap it in an element with role="status" and aria-label="Loading".
- Respect prefers-reduced-motion by slowing the animation down a lot.
- Prefix all class names (e.g. .bounce-loader) so it's safe to paste into any page.

Return the HTML and the CSS separately.
