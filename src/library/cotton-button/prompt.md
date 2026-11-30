Create a "cotton" button that feels soft and squishy, using HTML, CSS, an inline SVG filter and a small amount of vanilla JavaScript (no libraries, no WebGL).

Look:
- A fluffy white pill (~230 × 88px) that looks like a cotton ball: soft lavender shading at the bottom, a bright top, a soft drop shadow, frayed fuzzy edges and faint fibre grain.
- Build the cotton texture with an SVG <filter>: gentle low-frequency feTurbulence + feDisplacementMap for a slightly irregular outline (keep the strength low so the pill shape survives), high-frequency noise to fray the edge, a blurred and frayed copy behind as a fuzzy halo, and faint noise specks composited inside the shape.
- A rounded, muted purple label ("Squish me") on top.

Interaction:
- Hover: a shallow dent appears exactly under the cursor and lazily follows it.
- Press: the dent sinks deeper and wider at the exact click point, the button flattens slightly (scale ~1.02 × 0.94), and the label leans towards the press.
- Release: it rebounds slowly (~0.7s) and slightly overshoots into a little puff before settling.

Technique:
- Drive CSS custom properties (--x, --y, --r radius, --d depth) from pointer events; draw the dent with layered radial-gradients (a shadowed upper wall + a lit lower wall, light coming from above).
- For real local deformation, add a movable feImage displacement map (a radial "pinch" map generated once on a canvas) positioned under the cursor, composited over a neutral grey flood, and scale its feDisplacementMap by depth.
- Animate depth with a spring (fast and firm when sinking, soft and underdamped when rebounding) in requestAnimationFrame; stop the loop when settled. Give each button its own cloned filter.

Requirements:
- A real <button>; Space/Enter squish from the centre; works with touch (pointer events).
- Respect prefers-reduced-motion (no spring, jump straight to the target).

Return the HTML (including the SVG filter), the CSS and the JavaScript separately.
