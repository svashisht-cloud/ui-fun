Create a "frosted glass" card (glassmorphism) using only HTML and CSS.

Look:
- A small scene (~300 × 220px) with two colourful gradient blobs behind the card: one pink-to-yellow circle top-left, one blue-to-green circle bottom-right.
- On top, a card (~230px wide, 22px padding, 20px radius) with a translucent white background (rgba(255,255,255,0.25)), a thin bright border (rgba(255,255,255,0.6)), a soft drop shadow, and a backdrop-filter blur (~14px) so the blobs show through frosted. Include -webkit-backdrop-filter for Safari.
- Content: an emoji, a bold title ("Frosted Glass") and a short line of body text.

Interaction:
- On hover the card floats up ~6px and tilts slightly (rotate -1deg) with a deeper shadow; smooth 0.3s transition.

Requirements:
- Semantic markup (an <article> for the card).
- Prefix class names (e.g. .glass-card, .glass-scene).

Return the HTML and the CSS separately.
