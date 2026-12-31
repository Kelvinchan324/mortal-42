# App / software ideas around 42

Direction is open. Ideas ranked by how much they use what makes 42 *42* —
not just "a D&D character sheet with a robot skin".

## 1. Emotion-learning companion (recommended MVP)

42 cannot understand emotions and has no mouth. The app is where he learns.

- Daily prompt: something human happened (a kind lie, someone leaving, a
  party member laughing). You log what it was and what it meant.
- 42 responds in character: logical, literal, often wrong in a touching way.
- An "understanding" log grows: emotions he has named, ones still returning
  `deta deta nein`.
- Overthink button: press it and he short-circuits — sparks, phrase loop,
  reboot progress bar.
- Mask on/off toggle changes the whole UI: masked = red/black tactical HUD,
  mask off = softer, blue core light, half-finished face.

Why first: no DM or rules dependency, works outside game sessions, and the
core loop *is* his character arc. Content is writing, not systems.

## 2. Table companion for actual play

For use during a D&D session:

- HP, spell slots, infusions, arcane firearm charges
- Unit 13 panel: mode (Protector / Flamethrower / Force Ballista), HP,
  position note, "13 is down" state
- Emotion charge meter for the hand cannon firing ritual
- Overthink short-circuit tracker: trigger, save, rounds remaining, reboot
- Session log written as 42's own mission report

Why second: genuinely useful at the table, but only matters if/when a
campaign is running. Can grow out of idea 1's UI.

## 3. Interactive lore site

Scroll through Forge → War → Wandering → Party with the reference art,
character sheet, and later a 3D model viewer (turntable, mask on/off,
hand-cannon transformation animation).

Why: best showcase piece, good portfolio value. Mostly presentation, less
"app". Natural home for the 3D model/animation work already planned.

## 4. Desktop pet / animated avatar

Small always-on-top 42: idles, repairs 13, sparks and loops
`deta deta nein` when you type too many contradictory things at him,
holds a small white flower for no reason he can explain.

Why: delightful, very shareable. Needs sprite/animation assets first.

## 5. Mini game

Repair Unit 13 under time pressure, route the heart cable, or time the
emotion charge. Fun, but the most work for the least character depth.
Park it until the character has an audience.

## Suggested path

1. **Web app, idea 1 + the mask toggle and overthink button from day one.**
   Static-first (no backend), data from `data/character.json`, progress in
   local storage.
2. Add idea 2 panels when a campaign starts.
3. Add idea 3 pages (story, gallery, 3D viewer) as assets arrive.
4. Desktop pet once animations exist.

## Tech notes (undecided)

- Likely: Vite + React + TypeScript, or plain HTML/CSS/JS for v0.
- Keep character content in `data/` as JSON/Markdown so writing never needs
  a code change.
- No official D&D rules text in the app; homebrew mechanics only, marked
  as DM-approval-pending.
