Create a "water" button using HTML, CSS and a small vanilla JavaScript canvas simulation (no libraries, no WebGL).

Look ("pool"):
- A pill-shaped button (~240 × 84px) that looks like looking down into a swimming pool: turquoise water gradient, a light tile grid on the floor, the button label ("Make a splash") drawn on the floor with a soft shadow, darker deeper water near the walls, a white "pool coping" border and a deep-teal rim with a chunky bottom shadow.

Behaviour:
- Clicking drops a "stone" exactly where you click: ripples spread out, bounce off the button's rounded pill-shaped walls, interfere with ripples from other clicks, and fade away within a few seconds.
- Moving the pointer over it leaves a gentle wake (stronger while pressed).
- The waves refract what's underneath: the tiles and the label bend and wobble as ripples pass, and steep wave slopes catch soft highlights.

Technique:
- A 2D height-field wave simulation on a coarse grid (~2px cells): two buffers, next = (sum of 4 neighbours) / 2 − previous, multiplied by a damping factor (~0.98); run 2 steps per frame.
- Only cells inside the pill shape are water; cells outside are fixed at 0, which makes waves reflect off the curved edge.
- Pre-render the pool floor (gradient, tiles, label, edge darkening) to an offscreen canvas once. Each frame, compute the surface slope per pixel (bilinear interpolation) and sample the floor offset by the slope (refraction), adding brightness for slopes facing a top-left light.
- Stop requestAnimationFrame when the water is effectively still. Handle devicePixelRatio (cap at 2) and resize with ResizeObserver.

Requirements:
- Keep a real <button> with real text (the canvas is aria-hidden and pointer-events: none on top); Space/Enter makes a splash in the centre.
- prefers-reduced-motion: smaller splashes that calm down faster.
- Put tuning constants (damping, wave speed, refraction strength, splash strength) at the top of the script.

Return the HTML, the CSS and the JavaScript separately.
