Create a "faulty light bulb" loader using only HTML, CSS and inline SVG (no JavaScript).

Look:
- An SVG light bulb (~110px wide): glass shape with a thick black outline and a small white shine, a zig-zag filament on two support wires, and a grey screw base with thread lines.
- A lit layer of the glass filled with a warm radial gradient (pale cream centre → yellow edge) whose opacity is the brightness.
- A big soft yellow halo behind the bulb that grows with brightness.
- A small uppercase monospace caption under it: "WARMING UP…" while loading, "READY!" (amber, slightly glowing) when done.

Sequence (fixed-length loop, ~7s, configurable):
- Struggling (~70%): the bulb glows weakly and flickers irregularly — a quick double blink, a slow brown-out sag, a triple stutter — while its overall power slowly creeps up (to ~60% of full).
- One last dip, then it catches: snaps to full brightness with a slight overshoot, the halo blooms, the filament glows white-hot and the caption switches to READY!.

Technique:
- Register numeric custom properties with @property (--power, --faulty, --dip) so they can animate and be combined: brightness = power × (1 − faulty × dip).
- Run two animations at once on the root: one fixed-length cycle that animates power/faulty, and a separate ~2.3s infinite flicker that animates dip. Because faulty becomes 0 when done, the flicker stops affecting the bulb without stopping the animation.
- Colour the filament with color-mix() between dull brown and glowing white based on brightness.
- Expose --duration and --loops (1 = play once and stay lit) as CSS variables.

Requirements:
- Flash safety: never more than 3 flashes in any one second, and remove the flicker entirely under prefers-reduced-motion.
- role="status" aria-label="Loading". Prefix class names (e.g. .fbulb).

Return the HTML and the CSS separately.
