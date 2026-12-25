One main button per view. Use `btn-sky` for it on public pages and `btn-primary` in dashboards and inside the booking bar. `btn-line` is the second choice, `btn-danger` is for cancel, decline and block.

- Labels say what happens: "Hold this time", "Check in". Never "Submit" or "OK". The toast afterwards repeats the same verb.
- Sizes: default 48px, `btn-lg` 58px for the last call on a page, `btn-md` 44px in dashboards, `btn-sm` 36px only inside dashboard rows.
- While waiting, set `aria-busy="true"` and keep the width. Say why a button is disabled next to it.
