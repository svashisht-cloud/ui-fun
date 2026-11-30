Create a "glitch" text effect using only HTML and CSS (no JavaScript).

Look:
- Big, heavy headline text (e.g. "GLITCH", ~64px, Arial Black / 900 weight, near-black).
- Two coloured copies of the same text — one pink (#ff5d8f), one blue (#3a86ff) — layered exactly on top.

Motion:
- Each copy shows only thin horizontal slices at a time (animate clip-path: inset(...)) and jumps a few pixels left/right/up/down, so slices of colour flicker out of place like a broken screen.
- Use different durations for the two copies (~2.5s and ~2s) with steps(1) timing so it snaps between states instead of sliding; include moments where the copies are fully hidden so the text looks normal in between glitches.

Technique:
- Put the text in a data-text attribute and render the copies with ::before and ::after using content: attr(data-text), absolutely positioned over the original.

Requirements:
- Under prefers-reduced-motion, turn the glitching off entirely.
- Prefix class names (e.g. .glitch).

Return the HTML and the CSS separately.
