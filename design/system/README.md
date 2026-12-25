Care.IO is the website and the back office of one clinic in Dhaka. Patients find a doctor, see free times and book; doctors apply and are checked by a person; the desk runs the day. The direction is "Cinematic premium": deep navy, large type and real photographs on the public site, and calm white panels in the dashboards.

## Two registers, one system

- **Public pages** persuade. They use `surface` and `surface-soft`, full-width `navy` bands, `text-display-*` headings, photographs and scroll motion. The main button is `sky`.
- **Dashboards** get work done. They use `canvas` with `panel` on top, `text-heading-*`, `text-ui`, and almost no motion. The main button is `primary`.
- Both open in light. Dark is one press away through ThemeToggle, uses GitHub-like greys, and is checked on every screen.

## Content fundamentals

- English, sentence case everywhere. Speak to the patient as "you"; the clinic is "we".
- Use the words patients use: "visit", "serial", "the desk", "Bones and joints". Not "appointment entity", "token", "Orthopaedics".
- Buttons start with a verb and keep it: "Check in" leads to "Hasina Parvin is checked in".
- Money is "Tk 1,200". Times are Dhaka time, "11:20" beside a date and "11:20 am" in lists. Serials have two digits.
- Say what happened, then what to do. "The payment didn’t go through. Nothing was charged."
- Never invent reviews, ratings, patient counts or medical claims. A new clinic says it is new.
- Names in examples are Bangladeshi: Rehana Begum, Mizan Rahman, Dr. Farhana Islam.

## Visual foundations

- **Color.** Navy carries the brand, `sky` is the one bright accent, `crimson` appears once in a view at most. On `sky` the text is always `on-sky`. Status colors come as a pair: `success` on `success-tint`, `warning` on `warning-tint`, `danger` on `danger-tint`.
- **Type.** Funnel Display for headings and big numbers, weight 600, tight tracking. Funnel Sans for everything else. Public body is 17px, dashboards 15px, and nothing is smaller than 13px. Display sizes shrink on phones; the formula is in each style’s note.
- **Photography.** Doctors are cutouts on one flat color, lit from the side. Rooms are real rooms. No illustrations, no icons in circles. Signs, badges and names of other hospitals are removed from photos.
- **Gradients.** Only as light behind a person on navy, or to keep text readable over a photo. Never as decoration.
- **Shape.** `radius-control` for things you press, `radius-panel` for panels, `radius-card` for photos, `radius-dialog` for dialogs. Do not use one radius for all of them.
- **Shadow.** Only things that float have one: `shadow-float`, `shadow-menu`, `shadow-dialog`. Panels and cards use a `line` outline or nothing.
- **Layout.** Content is at most 1320px wide with an inset of 4.5% of the screen. Text is left aligned. Dashboards use a 224px sidebar and `space-4` between panels.
- **Focus.** A solid 3px ring in `focus`; on navy it is `sky`. Never remove it.

## Avoid

Small capital labels above headings, 01 / 02 / 03 markers, gradient text, a row of identical number cards, colored left borders on cards, emoji as icons, and the same fade on every section.

## Iconography

Lucide in code: 24px grid, 1.8px stroke, round ends, `currentColor`. 20px beside text, 24px in the phone bar. Icons help find an item again (sidebar, actions); they do not decorate headings.

## Accessibility

All text pairs named in the token notes meet 4.5:1 in both themes; input outlines and the focus ring meet 3:1. Controls are 44px high or more, except 36px buttons inside dashboard rows. A status always has a word. Reduced motion shows everything in place.

## Not in the sources

There is no logo yet. The name is set in Funnel Display 700 until there is one. The photographs are free Unsplash photos of models, not the clinic’s doctors; replace them before launch.
