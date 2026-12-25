Public pages move with the scroll (GSAP with ScrollTrigger and SplitText). Every section gets its own movement, chosen from what it shows; never the same fade on each one.

**Patterns in use on Home**

- `Headline`: lines rise out of a mask, `yPercent: 115`, stagger 0.1.
- `Film`: a pinned photo opens from a small frame to the full screen.
- `Track`: doctors slide sideways while the section is pinned.
- `Steps`: the phone changes screen as you scroll.
- `Fan`: payment cards spread out.
- `Paper`: the prescription tilts up and writes itself.
- `Drift`: photos move a little slower than the page.
- `Slider`, `Stars`, `Split photo`: tied to the scroll with `scrub: 0.6`.

**Rules**

- At most two pinned sections in a row, and none on pages where people fill in a form.
- Animate only transform, opacity and clip-path.
- Pinning and the sideways track run from 1001px up; phones get the simple version.
- With reduced motion everything is simply there.
- Booking, sign-in and dashboards: only answers to a press (`dur-press`, `dur-open`) and one first-load drawing of bars and blocks. Tables and forms never animate on scroll.
