Create a "glow button" using only HTML and CSS (no JavaScript).

Look:
- A dark pill/rounded button (#111 fill, white bold text, ~14px × 32px padding, 12px radius).
- A thin 3px ring around it made from an animated rainbow gradient (pink #ff5d8f → yellow #ffd23f → green #06d6a0 → blue #3a86ff → pink) that slowly flows around continuously (~4s loop).

Interaction:
- On hover: a soft, blurred glow in the same flowing gradient fades in behind the button (blur ~16px), and the button lifts up 2px.
- On press: it sinks slightly (translateY 1px, scale 0.98).

Technique hints:
- Use the animated gradient as the button's own background, a ::before pseudo-element inset by 3px with the dark fill (negative z-index inside an `isolation: isolate` stacking context so it sits above the background but below the text), and an ::after copy of the gradient with filter: blur() for the hover glow.

Requirements:
- A real <button> element, keyboard focusable.
- Prefix class names (e.g. .glow-btn).

Return the HTML and the CSS separately.
