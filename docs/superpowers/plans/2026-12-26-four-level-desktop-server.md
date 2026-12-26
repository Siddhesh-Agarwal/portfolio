# Four-Level Desktop Server Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the seven-level floor-standing rack with a compact four-level rack on the tabletop to the left of the monitor, with a deeper enclosure reaching the table's back edge.

**Architecture:** Keep the existing detailed SVG rack and switch, shortening/repositioning its server face while extending the side/top enclosure to the table's back edge. Place it above the desktop surface in paint order. Keep server state in `HeroScene`; make the SVG controls, keyboard range, announcements, and displayed totals consistently represent four servers.

**Tech Stack:** React, TypeScript, inline SVG.

**Spec:** `docs/superpowers/specs/2026-12-26-four-level-desktop-server-design.md`

## Global Constraints

- Show four server levels on the tabletop to the left of the monitor.
- Keep the server fronts compact; extend the cabinet's side/top depth to meet the table's back edge in the same isometric perspective.
- Keep the network switch, detailed rack style, existing power calculation, and initial server states `[true, true, false, true]` (three online).
- Preserve per-server click and keyboard accessibility; number keys 1–4 control servers.
- Do not redesign other desk objects or add dependencies.

## Review Focus

- SVG contains exactly server indexes 0–3 and traffic indexes 0–3; assert both lists.
- Number keys 1–4 toggle the matching server; 5–7 do nothing; manually test in the page.
- Each server retains click, Enter/Space, updated accessible label and title; manually test at least the first and fourth.
- Initial and updated totals stay consistent: initial 3/4 gives 366 W and 38 C; full 4/4 gives 448 W and 42 C.
- Rack sits on the tabletop left of the monitor without obscuring it or the keyboard; inspect in the normal browser.
- The deep cabinet's rear base meets the table's back edge, and the server fronts remain unchanged.

---

## File Structure

- `src/assets/hero.svg`: rack enclosure and placement, four server panels and traffic paths, static descriptions/instructions and initial readouts.
- `src/components/hero-scene.tsx`: four-item initial state, 1–4 key range, live announcements and dynamic server count.
- No test framework or existing tests are present. Use a one-off Node assertion for static SVG/component consistency, then the existing build and manual interaction checks; do not add test infrastructure.

### Task 1: Compact the rack and synchronize four-server interactions

**Files:**
- Modify: `src/assets/hero.svg`
- Modify: `src/components/hero-scene.tsx`
- Test: one-off Node assertions; `npm run build`; manual browser interaction/layout check

**Interfaces:**
- Consumes: `HeroScene` inlines `hero.svg` and binds `[data-server]`/`[data-traffic]` using server-array indexes.
- Produces: exactly four indexed server controls and traffic paths (0–3); server state and user-facing ranges/totals consistently use four.

- [x] **Step 1: Run the static assertions and confirm they fail against the current seven-server SVG/component**

```bash
node --input-type=module <<'JS'
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const svg = readFileSync("src/assets/hero.svg", "utf8");
const component = readFileSync("src/components/hero-scene.tsx", "utf8");
const indexes = (source, attribute) =>
  [...source.matchAll(new RegExp(`${attribute}="(\\d+)"`, "g"))].map((match) => Number(match[1]));

assert.deepEqual(indexes(svg, "data-server"), [0, 1, 2, 3]);
assert.deepEqual(indexes(svg, "data-traffic"), [0, 1, 2, 3]);
assert.match(component, /INITIAL_SERVERS = \[true, true, false, true\]/);
assert.match(component, /SERVER_COUNT = 4/);
assert.match(component, /serverNumber <= SERVER_COUNT/);
assert.match(svg, /3 \/ 4 up/);
assert.match(svg, /1–4 servers/);
assert.doesNotMatch(`${svg}\n${component}`, /1 to 7|1 through 7|1–7|of seven|\/ 7 up|data-server="[4-6]"|Server [5-7]/);
JS
```

Expected initially: FAIL because the SVG has seven server/traffic entries and copy/state still refers to seven.

- [x] **Step 2: Update `HeroScene` to use exactly four servers**

Set `SERVER_COUNT` to `4` and `INITIAL_SERVERS` to `[true, true, false, true]`. Limit number-key handling to 1–4 using that count; retain pointer, Enter, and Space handling. Update startup and power-off announcements, per-server announcements, the live count, and accessible instruction so they refer to four servers. Preserve the existing power/temperature formulas.

- [x] **Step 3: Rebuild the rack in `hero.svg` as a four-level desktop rack**

Keep server indexes 0–3, their accessible names/titles, the switch, and traffic paths 0–3; remove panels and traffic paths 4–6. Shorten the server face to four levels, then extend the cabinet's side and top in the tabletop's isometric depth direction until its rear base meets the back edge. Move the rack to the left of the monitor and keep its SVG block after the desktop surface but before the monitor and keyboard. Update the description, shortcut hint, and static screen values/copy for the initial 3/4 state (366 W, 38 C).

- [x] **Step 4: Re-run the static assertions and verify the SVG/build**

Run the same Node assertion block from Step 1; expected: PASS.

Run: `python3 -c 'import xml.etree.ElementTree as ET; ET.parse("src/assets/hero.svg")'`
Expected: exits 0.

Run: `npm run build`
Expected: Vite build and TypeScript check pass.

Run: `git diff --check`
Expected: no whitespace errors.

- [x] **Step 5: Verify interactions and placement**

Render the themed SVG in Firefox and confirm the rack sits left of the monitor with its rear base at the table's back edge. Use a JSDOM interaction harness to verify click, Enter/Space, number keys 1–4, rejection of key 5, announcements, server count, watts, temperature, and accessible state.
