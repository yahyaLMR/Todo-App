## Project Spec: Todo List

### Goal
Lightweight, accessible, and responsive Todo app that runs fully in the browser with persistence via `localStorage` and optional dark mode.

### Core Features
- Add tasks via input + submit button or Enter
- Toggle completion via checkbox
- Delete a task
- Filter by All / Active / Completed
- Clear all completed tasks
- Persist todos across sessions (`localStorage`)
- Dark/Light/Auto theme toggle with system preference detection
- Live remaining counter (`remaining/total`)

### Non‑Goals
- No backend or authentication
- No drag-and-drop reordering

### UI/UX
- Single page (`index.html`) with a centered card layout
- Responsive down to small mobile widths (media queries)
- Visually distinct list items with subtle hover/complete states
- Keyboard: input is focused after adding; standard tab order

### Accessibility
- Landmarks and ARIA
  - `main` has `role="application"` and label
  - Todo list uses `aria-live="polite"` for additions/removals
  - Buttons/checkboxes have descriptive `aria-label`s
- Color contrast ensured by theme variables

### Data Model
```ts
type Todo = {
  id: string;        // uuid/random id
  text: string;      // user input
  completed: boolean;// status
};
```
Stored under `localStorage` key `todos-v1` as JSON array of `Todo`.

### Theme Preference
- Stored under `localStorage` key `theme-preference`
- Values: `"light" | "dark" | "auto"` (default `auto`)
- `auto` follows `prefers-color-scheme` and updates on system change

### Filtering Logic
- `all`: returns all todos
- `active`: `!completed`
- `completed`: `completed`

### DOM Structure (runtime)
- Form: `#todoForm` with `#todoInput` and submit button
- Filters: `.filter-btn[data-filter]` with `.active` state
- List: `#todoList` populated with `li.todo` entries
- Each todo item contains:
  - `<input type="checkbox".toggle>` and text span
  - Delete button `.delete`

### State Flow
1) Load `todos` from storage on init
2) Mutations (add/toggle/delete/clear) update `todos`, then `save()` then `render()`
3) `render()` reflects current filter and updates counter and empty states

### Files
- `index.html`: markup and script/style includes
- `style.css`: variables, layout, light/dark styling, responsive rules
- `script.js`: state, storage, rendering, event handlers, theming

### Performance & Reliability
- All operations are O(n) over current in-memory array
- Storage interactions are batched per mutation
- Errors in `localStorage` parsing default to empty array

### Security
- No network requests; no external dependencies
- User input rendered as textContent (not HTML) to avoid injection

### Testing Notes
- Manual: add/complete/delete/filter/clear across reloads and theme modes
- Verify `aria-live` announces changes in screen readers


