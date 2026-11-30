Create a playful "squishy" toggle switch using only HTML and CSS (no JavaScript).

Look (neo-brutalist):
- A pill-shaped track (~64 × 34px) with a white fill, 3px black border and a hard 3px offset black shadow.
- A round thumb (~28px including its 3px black border) inside, with an even 3px gap on every side.
- Off: thumb on the left, pink (#ff5d8f). On: thumb on the right, green (#06d6a0), track turns yellow (#ffd23f).
- A bold text label ("Dark mode") next to the switch.

Motion:
- The thumb slides with a bouncy overshoot easing (cubic-bezier with values outside 0–1).
- "Squish": while the switch is being pressed (:active), the thumb stretches wider (~36px) towards the direction it's about to travel, then springs back.

Technique:
- Build it from a <label> wrapping a visually hidden native checkbox, so clicking the label toggles it and it stays accessible; style with input:checked + .track.
- Use box-sizing: border-box on the thumb so the left/right positions are symmetric (left: 3px vs left: calc(100% - thumbWidth - 3px)).
- Show a clear focus ring on :focus-visible.

Prefix class names (e.g. .squishy-toggle). Return the HTML and the CSS separately.
