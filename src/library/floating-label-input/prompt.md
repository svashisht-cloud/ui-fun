Create a "floating label" text input using only HTML and CSS (no JavaScript), in a bold neo-brutalist style.

Look:
- A ~260px wide input with a white background, 3px black border, 10px radius and a hard 4px black offset shadow.
- The label sits inside the field like a placeholder ("Email address", grey, 16px).

Interaction:
- When the input is focused OR has a value, the label shrinks and floats up to the top-left of the field: small (11px), bold, uppercase, letter-spaced, black text on a yellow (#ffd23f) highlight.
- On focus the whole input lifts up-left 2px and its shadow grows to 6px and turns blue (#3a86ff).
- Smooth ~0.18s transitions.

Technique:
- Use a real <input> followed by its <label for="..."> as a sibling, and give the input placeholder=" " (a single space) so you can detect "has a value" with :not(:placeholder-shown) + label. Combine with :focus + label.

Requirements:
- Keep the label properly associated with the input for accessibility.
- Prefix class names (e.g. .float-field).

Return the HTML and the CSS separately.
