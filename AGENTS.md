# Notes for AI coding agents (and humans)

d0uble t1me is a binary clock and learning game for kids aged 7 to 10, built as a
tablet web app. It uses plain HTML, CSS and ES modules with no build step, and it is
an installable PWA. Av, the owner, is a designer learning to code, so keep the code
readable and commented, and explain why a choice was made.

## Always check color contrast

Every time you add or change a color (text, numbers, icons, borders that carry
meaning), check its contrast ratio against the background it sits on before you
commit:

- Text and numbers need at least **4.5:1** (WCAG AA). Large text (24px and up, or
  19px bold and up) and meaningful icons or arrows need at least **3:1**.
- Check white text on every colored panel too, not just on the page background.
- Write the ratio in a CSS comment next to the color, for example
  `/* #8b919c on --bg is 4.8:1, passes AA */`.
- If a color fails, pick the closest shade that passes and show Av swatches of the
  before and after. Av is a visual learner, so show the colors rendered, not only hex codes.

A quick check from the terminal:

```sh
python3 -c "
def L(h):
    c=[int(h[i:i+2],16)/255 for i in (1,3,5)]
    c=[x/12.92 if x<=0.03928 else ((x+0.055)/1.055)**2.4 for x in c]
    return .2126*c[0]+.7152*c[1]+.0722*c[2]
a,b=L('#ffffff'),L('#557d18')
print(round((max(a,b)+.05)/(min(a,b)+.05),2))"
```

Current checked pairs: white on hours green `#557d18` is 4.85:1, and gray `#8b919c`
on the background `#23262b` is 4.8:1.

## Other habits

- Bump `VERSION` in `sw.js` on every change so tablets pick up the new files.
- Test in tablet landscape (1194x834) and portrait (834x1194) before pushing.
- Bitsy's jokes must be clean and age-appropriate. Bitsy is she/her.
- Debug mode: add `?debug` to the address to unlock every level and show a bar that
  jumps to any part of a level (`?debug=0` turns it off; it's remembered per device).
  The Win button saves the level as passed, and Reset progress clears it.
