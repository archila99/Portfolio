# Design

The site is a technical showcase laid out like a Swiss architectural monograph: a firm grid, ruled lines, large confident type, and real evidence of the work placed early. It reflects a first degree in architecture without using building imagery.

## Colour

| Role           | Light                | Dark                    |
| -------------- | -------------------- | ----------------------- |
| Background     | `#efedea` warm stone | `#141516` deep graphite |
| Surface        | `#fbfaf9`            | `#1d1f21`               |
| Text           | `#191817` ink        | `#edecea`               |
| Secondary text | `#5a5651`            | `#a9a8a5`               |
| Accent         | `#b5241a` signal red | `#ff7d69`               |

Each project has its own ground, so the four look different at a glance: blue for Eventora and green for EventWise AI, both taken from their interfaces, stone for TrailTales, and graphite for the server.

## Type

Archivo, one variable font file served from this site (SIL Open Font License 1.1). Headings use its slightly wider cut. The visitor's own monospace font is reserved for technical facts: technologies, dates, host names and database statements. It adds nothing to the download.

## Layout

- Twelve columns from 1024 px (`.grid` and `.section-grid`), one column on phones.
- Spacing comes from the `--space-*` tokens. `--space-section` is the large gap, and Home and About use the wider `--space-calm`.
- Text stays within `--width-prose`. Figures use the full width beside the contents list.
- Home shows the projects, Projects lists them, and the case studies explain them. A large diagram appears in its case study only.

## Rules

- The accent marks links, focus, connections in diagrams and who holds a lock. It is not decoration.
- A dashed edge means planned. Hatching means waiting, or designed but not deployed.
- Home and About stay sparse: one short description per project, no technology lists on Home, hairlines instead of heavy rules, and `--space-calm` between parts. Detail belongs in the case studies.
- Motion is limited to short colour changes, and is removed when a visitor asks for reduced motion.
- Diagrams are HTML, so they reflow on phones and can be read by screen readers.
- Screenshots are real. Without permission or a picture, use type and a diagram, never a mock-up.
- Each application shows its own subject, so the projects do not repeat each other: events in Eventora, how buildings stand in EventWise AI, a nature trail in TrailTales.
- Explain a technical idea once, on the page where it belongs. Row locks are explained only in the Eventora case study.
- A picture of a map keeps the OpenStreetMap credit visible.

Tokens are in `src/styles/tokens.css`. The browser tests check the two background colours. `public/social-preview.png` and `public/favicon.svg` use the same values; redraw them if the name, headline or colours change.
