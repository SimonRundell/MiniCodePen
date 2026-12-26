# Code Playground

A browser-based HTML · CSS · JavaScript playground designed for Further Education students at Exeter College and beyond.  Write code in three side-by-side editors and see a live preview update instantly — no build step, no server, no sign-in required.

---

## Features

| Feature | Detail |
|---|---|
| **Three independent editors** | HTML, CSS and JavaScript panels, each a full [Monaco](https://microsoft.github.io/monaco-editor/) editor (the engine behind VS Code) with colour-coded headers |
| **Syntax highlighting & IntelliSense** | Each panel is language-aware (HTML/CSS/JavaScript), with bracket matching, auto-closing tags and autocomplete suggestions as students type |
| **Live preview** | HTML and CSS changes are reflected in the preview iframe within 300 ms |
| **Safe JS execution** | JavaScript only runs when the student clicks **▶ Run JS**, preventing runaway loops from firing mid-keystroke |
| **Clean JS scope** | Every Run remounts the iframe, giving JS a fresh global scope |
| **Per-editor undo** | Each editor keeps its own native Monaco undo/redo history, independent of the other two panels |
| **Keyboard shortcuts** | `Ctrl+Z` / `Cmd+Z` undoes within the focused editor; `Tab` indents two spaces |
| **Copy to clipboard** | One-click copy button in each editor header |
| **Draggable dividers** | Vertical divider resizes the editor column vs preview; two horizontal dividers redistribute height among the three editors |
| **Responsive branding** | Collapsed branding banner expands on hover to show full contact details; adapts to mobile layout |

---

## Tech Stack

- [React 19](https://react.dev/) – UI components and state management
- [Vite 8](https://vitejs.dev/) – dev server and production bundler
- [Monaco Editor](https://microsoft.github.io/monaco-editor/) (via `@monaco-editor/react`) – the three code editor panels
- [react-doctor](https://github.com/nickvdyck/react-doctor) – lint and architecture health checks
- Vanilla CSS – single stylesheet (`src/App.css`), no CSS framework
- No backend — everything runs in the browser

---

## Prerequisites

| Tool | Minimum version |
|---|---|
| Node.js | 18 |
| npm | 9 |

---

## Getting Started

```bash
# 1. Clone the repository
git clone <repository-url>
cd MiniCodePen

# 2. Install dependencies
npm install

# 3. Start the development server
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

### Available Scripts

| Script | Purpose |
|---|---|
| `npm run dev` | Start the Vite dev server with hot module replacement |
| `npm run build` | Production build into `dist/` |
| `npm run preview` | Serve the production build locally for inspection |
| `npm run lint` | Run ESLint across all source files |
| `npm run doctor` | Run react-doctor architecture health checks |

---

## Project Structure

```
MiniCodePen/
├── public/
│   ├── exeter_logo.svg        # Exeter College logo (header)
│   └── favicon.svg
├── src/
│   ├── components/
│   │   ├── EditorPanel.jsx    # Single editor pane (header + Monaco editor)
│   │   └── CMFloatAd.jsx      # Floating branding banner
│   ├── App.jsx                # Root component – layout and drag logic
│   ├── App.css                # All application styles (single file)
│   ├── index.css              # Minimal global reset
│   └── main.jsx               # React entry point
├── index.html
├── package.json
├── vite.config.js
└── eslint.config.js
```

---

## Architecture Notes

### Preview sandboxing

The preview uses an `<iframe srcdoc="...">` with `sandbox="allow-scripts"`.  The `buildSrcdoc()` helper in `App.jsx` replaces the two placeholder tags in the student's HTML scaffold:

- `<link href="style.css">` → inline `<style>` block containing the current CSS
- `<script src="script.js">` → inline `<script>` block, **only** injected after clicking Run

### Editors (`EditorPanel`)

Each panel wraps a Monaco editor instance (`@monaco-editor/react`), set to the matching language mode (`html`, `css` or `javascript`) so highlighting, bracket matching and autocomplete all work out of the box. Undo/redo is Monaco's own model history — the header's **Undo** button simply calls the editor's built-in `undo` command, and each panel's history is independent of the other two.

### Drag-to-resize

- **Vertical divider** (`v-divider`) — tracks `mousemove` on `window` and updates `leftWidth` (percentage of workspace).
- **Horizontal dividers** (`h-divider`) — adjust the `flex-grow` values of the three editor wrappers, keeping them within a 25-unit minimum so no panel collapses entirely.
- A transparent `drag-shield` overlay is applied over the iframe during any drag to prevent it capturing mouse events.

### CMFloatAd

The branding banner is `position: fixed` and right-anchored.  It uses `width: max-content` with `max-width` animated via CSS transition — this lets the element size exactly to its content when expanded and avoids a large empty leading edge.  The desktop text is always present in the DOM so the collapse transition (as well as expand) animates smoothly via `overflow: hidden`.

---

## Teaching Notes

These notes are for staff who haven't written front-end code themselves but want to use or support this tool in a lesson. No prior web development knowledge is assumed.

### What the three panels are for

- **HTML** describes the *content* of a page — headings, paragraphs, images, buttons. Think of it as the skeleton.
- **CSS** describes the *appearance* — colours, fonts, spacing, layout. Think of it as the styling.
- **JavaScript (JS)** describes *behaviour* — what happens when a student clicks a button, moves the mouse, or submits a form. This is the only panel that can make the page "do" things rather than just display things.

A useful classroom analogy: HTML is the furniture in a room, CSS is the paint and decoration, JS is a person who can walk in and rearrange things on command.

### Why JS doesn't update live like HTML and CSS

HTML and CSS changes appear in the Preview pane automatically as the student types (after a brief pause). JavaScript only runs when the student clicks **▶ Run JS**. This is deliberate: a student who accidentally writes an infinite loop (e.g. `while (true) {}`) would otherwise freeze the page on every keystroke. Encourage students to write a bit of JS, then click Run to test it, rather than expecting it to work like HTML/CSS.

### What "Run JS" actually does

Clicking Run doesn't just execute the new code on top of the old — it rebuilds the whole preview from scratch first. This means every click of Run gives the student's JavaScript a clean slate (no leftover variables or timers from a previous attempt). If a lesson involves "why isn't my counter resetting", the answer is usually that Run already resets everything, so the bug is in their code, not stale state.

### The code editors (Monaco)

The editors are the same editor technology used in Visual Studio Code, so any `Ctrl+`/keyboard-shortcut habits students pick up here (or already have from VS Code) will transfer. A few things worth pointing out to a class unfamiliar with code editors:

- **Coloured text isn't decoration** — it's "syntax highlighting", and it helps spot mistakes (e.g. an unclosed quote often makes the rest of the line/file turn an unexpected colour).
- **The small pop-up suggestions while typing** are autocomplete (IntelliSense). Pressing `Tab` or `Enter` accepts a suggestion; `Esc` dismisses it. This is worth demonstrating once, as some students will type around it rather than realise they can just accept it.
- **Ctrl+Z / Cmd+Z undoes within whichever panel is currently focused** (clicked into) — undoing in the HTML panel will not affect CSS or JS. Each panel has its own independent undo history, which is a common point of confusion ("I pressed undo but nothing happened" usually means the wrong panel was focused).
- The header **Undo** button does the same thing as Ctrl+Z, scoped to that panel — useful for students who haven't found the keyboard shortcut yet, or are using a touch device.

### Resizing the layout

All three dividers (between the editors, and between the editor column and the preview) can be dragged with the mouse. This is just a convenience for screen space and doesn't affect the code in any way — worth a 10-second demo so students don't think they've broken something if a panel changes size.

### Common early mistakes to watch for

- Forgetting a closing tag in HTML (e.g. `<p>` without `</p>`) — the preview will often still "work" because browsers are forgiving, but layout can look wrong. This is a good moment to introduce the idea that HTML errors are often silent.
- Writing CSS inside the HTML panel or vice versa — the three panels are genuinely separate files behind the scenes; code typed into the wrong one will not run.
- Expecting JS changes to appear without clicking Run (see above).
- Confusing which panel's undo history they're in (see above).

### Saving student work

This playground does not save or submit anything on its own — there's no account system, server, or storage. Students should use the **Copy** button in each panel's header to copy their HTML/CSS/JS out into OneNote, a text file, or wherever your scheme of work expects submissions, before closing the tab.

---

## License

Copyright © 2026 Simon Rundell, Faculty of CDT, Exeter College, Hele Road, Exeter EX4 4JS.

This work is licensed under the **Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International (CC BY-NC-SA 4.0)** licence.

You are free to share and adapt this material for non-commercial purposes, provided you give appropriate credit, indicate if changes were made, and distribute your contributions under the same licence.

Full licence text: [https://creativecommons.org/licenses/by-nc-sa/4.0/](https://creativecommons.org/licenses/by-nc-sa/4.0/)

---

## Author

**Simon Rundell**  
Faculty of Cybersecurity and Digital Technologies (CDT) 
Exeter College, Hele Road, Exeter EX4 4JS  
Tel: 01392 400500  
Email: [simonrundell@exe-coll.ac.uk](mailto:simonrundell@exe-coll.ac.uk)
