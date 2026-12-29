# Design

Quiet pages, and one strong colour for each project. The layout is strict in the way of Swiss architectural publishing: large type, a page divided down the middle, and real screens as the main illustration. It reflects a first degree in architecture without using building photographs.

## Colour

| Role           | Light                | Dark               |
| -------------- | -------------------- | ------------------ |
| Background     | `#f4f4f2` plaster    | `#111315` graphite |
| Surface        | `#ffffff`            | `#1a1d20`          |
| Text           | `#16181a` ink        | `#f0f0ee`          |
| Secondary text | `#5f6367`            | `#a0a5a9`          |
| Accent         | `#b5241a` signal red | `#ff7d69`          |

Project colours (`--tone-*`) cover a whole panel: blue for Eventora and green for EventWise AI, both from their interfaces, footpath-waymark yellow for TrailTales, and graphite for the server. The class `.tone` with a project's `preview` name sets the panel, its text, its buttons and its focus ring together. The pale `--ground-*` colours sit behind diagrams and screenshots inside a case study.

## Type

Archivo, one variable font file served from this site (SIL Open Font License 1.1). `.title` is for the name of a page, `.statement` for one sentence set large. Secondary text is grey, not smaller. The visitor's own monospace font is reserved for dates, host names and code.

## Layout

- From 1024 px, anything beside something else starts on the middle of the page, in line with the navigation. Case study text is the exception: it stands beside a contents list.
- Spacing comes from the `--space-*` tokens. `--space-calm` separates the parts of a page.
- One corner radius, `--radius`, for panels, screens and buttons.
- Home shows the projects, Projects lists them, and the case studies explain them. Home has one short description per project and no technology lists.

## Links and buttons

- `.button-solid` is the one main action in a group, `.button` is any other action, and an underline marks a link in text.
- `.arrow` adds an arrow for moving on within the site. Links that start with `http` get an outward arrow by themselves, from `global.css`.
- On Home and Projects a whole panel opens its case study, through the single link in its title. Other links in the panel sit above it.
- Hover moves a picture or an arrow slightly, and a pressed button shrinks a little. Nothing else moves, and all of it stops when a visitor asks for reduced motion.

## Rules

- The accent marks links, focus, the current page, connections in diagrams and who holds a lock. It is not decoration.
- A dashed edge means planned. Hatching means waiting, or designed but not deployed.
- The server is drawn as a building in elevation: applications standing on one base.
- Diagrams are HTML, so they reflow on phones and can be read by screen readers.
- Screenshots are real. Without permission or a picture, use type and a diagram, never a mock-up.
- Each application shows its own subject, so the projects do not repeat each other: events in Eventora, how buildings stand in EventWise AI, a nature trail in TrailTales.
- Explain a technical idea once, on the page where it belongs. Row locks are explained only in the Eventora case study.
- A picture of a map keeps the OpenStreetMap credit visible, so it is never cropped at the bottom.

Tokens are in `src/styles/tokens.css`. The browser tests check the two background colours. `public/social-preview.png` and `public/favicon.svg` use the same values; redraw them if the name, headline or colours change.
