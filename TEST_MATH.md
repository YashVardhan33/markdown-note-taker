# Math Test - Proper Format

## Block Math (Display Mode)

Each equation needs blank lines before and after the $$ markers:

$$
\frac{-b \pm \sqrt{b^2 - 4ac}}{2a}
$$

$$
x = \frac{-b \pm \sqrt{b^2 - 4ac}}{2a}
$$

$$
\sum_{i=1}^{n} i^2 = \frac{n(n+1)(2n+1)}{6}
$$

$$
\int_0^\infty e^{-x^2} dx = \frac{\sqrt{\pi}}{2}
$$

## Inline Math

Einstein's famous equation: $E = mc^2$

The Pythagorean theorem: $a^2 + b^2 = c^2$

## Your Original (WRONG - causes errors)

This is what you typed (DON'T DO THIS):

```
$$
x = \frac{-b \pm \sqrt{b^2 - 4ac}}{2a}$$$$\sum_{i=1}^{n} i^2 = \frac{n(n+1)(2n+1)}{6}
$$
```

**Problem:** No blank line between `2a}$$` and `$$\sum` - they run together!

## Correct Format

**Always use:**
- Blank line before `$$`
- Your equation
- Blank line after `$$`

Like this:

```markdown
Some text here.

$$
your equation here
$$

More text here.
```
