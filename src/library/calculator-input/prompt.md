Create a number input that looks and behaves like an old pocket calculator display, using HTML, CSS and vanilla JavaScript (no libraries, no web fonts).

Look:
- A dark calculator body (gradient #3b3e44 → #282a2e, black border, hard offset shadow) with a small uppercase field label ("AMOUNT") and a tiny decorative 4-cell solar panel in the top row.
- A greenish LCD screen (gradient #c6d4ae → #a8b98f, inset shadow) showing 10 right-aligned 7-segment digits, slightly slanted (skewX -6deg).
- Every digit is built from 7 bar segments (hexagonal ends via clip-path) plus a decimal point. Unlit segments stay faintly visible (a ghost "8" in every position); lit ones are near-black.
- Like a real calculator, whole numbers show a trailing point ("0.", "53."). A tiny operator indicator (+ − × ÷) appears in the top-left corner of the screen while an operation is pending.
- A small hint row under the screen listing the keys.

Behaviour:
- Digits enter from the right; max 9 digits; one decimal point; Backspace deletes the last digit.
- Real arithmetic: + − × ÷ (also accept * x / ÷), = or Enter for the result, chaining (2 + 3 + shows 5), Esc / Delete / C clears.
- Divide by zero or overflow shows "Error" spelled with segments; round results to fit and remove float noise (0.1 + 0.2 = 0.3).

Technique / accessibility:
- Keep a real <input inputmode="decimal"> stretched invisibly (opacity 0) over the screen so it gets focus, keyboard, mobile keypads, forms and screen readers. Handle editing in a beforeinput listener (preventDefault and apply the calculator logic), keep input.value equal to the number shown, and dispatch an "input" event on every change.
- Enter submits the surrounding form normally unless a calculation is pending.
- Show a clear focus ring around the screen.

Return the HTML, the CSS and the JavaScript separately.
