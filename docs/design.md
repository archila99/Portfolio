# Design

The idea is an architect's drawing sheet: a clear grid, ruled lines, a title block of facts, and one red correction pencil. It reflects a first degree in architecture without using building imagery.

| Role           | Light                   | Dark                     |
| -------------- | ----------------------- | ------------------------ |
| Background     | `#eef0ee` tracing paper | `#11191d` drafting slate |
| Surface        | `#f9faf9`               | `#182328`                |
| Text           | `#14191a` ink           | `#e7ecea`                |
| Secondary text | `#4d5858`               | `#a3b3b4`                |
| Accent         | `#b0271b` red pencil    | `#ff8f75`                |

**Type:** Archivo, one variable font file served from this site (SIL Open Font License 1.1). Its width axis separates roles: wide for headings, normal for text, narrow for labels.

**Rules**

- The accent marks links, focus, connections in diagrams and who holds a lock. It is not decoration.
- Hatching means waiting or blocked, as it marks cut material in a drawing.
- Motion is limited to short colour changes, and is removed when a visitor asks for reduced motion.
- Diagrams are HTML, so they reflow on phones and can be read by screen readers.

Tokens are in `src/styles/tokens.css`. `public/social-preview.png` was drawn with the same values; redraw it if the name, title or colours change.
