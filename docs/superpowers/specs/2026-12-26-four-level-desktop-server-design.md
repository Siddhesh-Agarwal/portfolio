# Four-Level Desktop Server Design

## Intent and goals

Make the server rack a smaller part of the desk setup: show four server levels on the tabletop to the left of the monitor, while preserving the detailed rack style and its interactive status feedback. Give the cabinet a visibly deeper side that reaches the tabletop's back edge.

## Scope and non-goals

- Rebuild the rack in `src/assets/hero.svg` with four server panels, compact proportions, a deep cabinet reaching the tabletop's back edge, and paint order/placement that puts it on the tabletop.
- Update `src/components/hero-scene.tsx` so all server state, keyboard shortcuts, live announcements, and visible/accessibility counts use 1–4.
- Keep the network switch, rack styling, existing power calculations, and first-four initial power states (three of four online).
- Do not redesign other desk objects or change the server controls beyond the new four-server range.

## Approaches

- **Compact the detailed rack (selected):** retains the current visual language and switch while fitting beside the monitor.
- **Replace it with a simpler desktop stack:** easier to fit, but discards the existing rack detail.

The selected rack keeps the server fronts compact and extends its side/top enclosure backward in the tabletop's isometric perspective.

## Constraints and implementation calls

The SVG is inlined by `hero-scene.tsx`; the rack currently paints behind the tabletop, so it must be layered above the desk surface and below the monitor/keyboard. Preserve per-server click and keyboard accessibility, and remove controls and traffic traces for levels 5–7.

## Verification

Parse the SVG, run the production build/type check, and check that all visible and accessible server references use 1–4.
