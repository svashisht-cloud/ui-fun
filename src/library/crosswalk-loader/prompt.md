Create a pedestrian crosswalk signal loader using only HTML, CSS and inline SVG (no JavaScript).

Look:
- A chunky yellow signal housing (#ffc61a, 3px black border, hard offset shadow) with two black LED panels stacked vertically.
- Top panel: the symbol. Bottom panel: a countdown number.
- Draw the symbols as simple SVG shapes: an orange (#ff7a1a) raised hand ("wait") — four separate fingers, a palm, a thumb connected to the palm, a wrist — and a white walking person ("walk") with a head, torso, two arms and two legs built from thick round-capped strokes.
- Make it look like a real LED matrix: lay a dark overlay with a grid of small transparent holes (a repeating radial-gradient, ~3px pitch) over each panel, and add a soft glow (drop-shadow) to lit symbols. Unlit symbols still show very faintly (opacity ~0.07).

Sequence (fixed-length loop, configurable):
- "Wait" phase (6s): the hand is lit and the countdown shows 6, 5, 4, 3, 2, 1 — one number per real second — in orange LED digits.
- "Walk" phase (5s): the hand goes dark, the countdown digits switch off (the panel stays), and the walking person lights up and actually walks: both legs (and both arms) share the same shape and swing in opposite directions (legs ±28°, arms ±32°) so they cross mid-stride, plus a tiny up/down body bob.

Technique:
- Animate the countdown with a registered integer custom property (@property --sec { syntax: "<integer>" }) shown through counter-reset + content: counter(), using steps(6, jump-end) so it ticks once per second.
- Expose --duration and --loops (infinite, or 1 to play once and stay on WALK) as CSS variables.

Requirements:
- role="status" aria-label="Loading"; disable the walking animation under prefers-reduced-motion.
- Prefix class names (e.g. .xwalk).

Return the HTML and the CSS separately.
