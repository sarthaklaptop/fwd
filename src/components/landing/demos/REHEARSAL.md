# Rehearsal: Fwd landing page demos

Two Stageshow scenes on the landing page (`src/app/page.tsx`), sharing Fwd's
look (`fwd-look.css`, mapped from `src/app/globals.css`). The kit is vendored
in `src/components/stageshow/kit` (MIT, `src/components/stageshow/LICENSE`).

## Hero (`fwd-hero.tsx`)

Gold: `fade-crop` for the frame (window inset top and sides, fading out at
its foot with a mask, no plate on the page's cream ground), `subscriptions`
for the system-story motion (no cursor, the consequence lands somewhere
else). Changed: a terminal satellite straddles the window's sidebar, the
window is Fwd's own dashboard Emails page (its nav icons, status pill colors,
column headings).

Beats: the command is typed (0.8s) … the API answers `queued` … the new row
opens on top as Processing … rolls to Completed … Opened rolls to "Just now"
… holds 2.6s … the row and the terminal output leave in one reverse stagger.
Loop about 11s.

Compact (below 720): no sidebar, To / Status / Opened, the terminal across
the foot with a one-line response, tighter shadows that stay inside the
16px gutter.

## Bento (`fwd-bento.tsx`)

Gold: `bento` (hero and strip, one Stage per picture at 1:1, copy as page
text, one beat each, once, as the grid scrolls in, 110ms apart).

| Tile | Kind | Moves |
|---|---|---|
| Webhooks, 2 × 1 | Hero UI | `email.opened` delivery opens on top |
| Batch | Stat, the one accent tile | counts to 500 |
| Templates | Diagram | the line draws, `{{name}}` rolls to Priya |
| Bounces | Statement | holds still |
| Domains | Component | four checks land, Pending turns Verified |

## Captured

- Widths: 1280 and 390 on the real page; 1060, 700 and 390 in the playground.
- Looks: light and dark (the stages follow next-themes).
- Reduced motion: posters at both widths.
- Not states: the scenes have no hover or interaction states.

## Gate

Playground, `film.mjs --gate` on each loop, wide and 390:
`rehearsal passed`.

Real page, the same command: six `kit override:` lines per stage. These are
a tool limitation, not overrides. The detector recognizes kit stylesheets by
a `/kit/` URL, and Next bundles every stylesheet into one `page.css`. The
same CSS shows no overrides in the playground, where the files stay separate.

## Film lines that stand

- `settle snap` on `ss-term__caret`: the terminal caret steps one cell per
  keystroke while the command types. That is what a terminal does.
- `touching` (bento, before the fix): it is gone now that the greeting has
  no comma after the variable.

## Fixes the host needed

`globals.css` gives every element `transition: background-color,
border-color`. That unlayered rule overrode every kit transition (rows
popped in instead of opening). It now hands transitions back to the kit
inside `.ss-stage` with `revert-layer`.

## Review

A fresh-eye review was run. Fixed:

- compact shadows clipped by the stage edge
- the hero table showing one real row among bars (two real past emails added)
- the webhooks columns leaving the pane's right third empty
- DNS labels paired with gray bars (real record names now)
- the 500 cut off from its caption
- the template body being only bars
- the terminal resizing every loop (now a fixed height)
- page copy promising statuses the product doesn't have

Kept, with the reasons:

- **The loop's reset:** it is an exit around an anchor. A conveyor cannot
  return to its opening frame without the row it added.
- **The statement tile:** text only, a kind `bento.md` lists.

## Not checked

- Touch devices.
- Safari and Firefox (Chrome only).
- A slow scroll past the bento on a real device.
- The page without the film tool's injected attributes in a plain browser
  (the dev indicator showed a hydration warning caused by that attribute
  and Supabase failing without credentials).
