# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**Shopping List App** is a simple, responsive web application for managing shopping items. Users can add, check, and delete items with data automatically persisted to browser LocalStorage.

- **Tech Stack**: HTML5, CSS3, Vanilla JavaScript (ES6+)
- **Data Storage**: Browser LocalStorage (no backend server)
- **Responsive**: Mobile-first design (320px - 1920px)
- **Dark Mode**: Automatically adapts to system theme preference
- **Core Features**:
  - Add items via text input (Enter key or button click)
  - Check/uncheck items (visual feedback with strikethrough)
  - Delete individual items or bulk delete options
  - Real-time statistics (total, completed, remaining counts)
  - Auto-save to LocalStorage
  - Empty state messaging
  - Keyboard navigation support

## Project Structure

```
study-05/
├── index.html          # HTML structure (semantic markup)
├── style.css           # CSS3 styling (Flexbox, CSS Variables, dark mode)
├── app.js              # Vanilla JS application logic
├── README.md           # User-facing documentation
└── CLAUDE.md           # This file (development guidance)
```

## Architecture & Code Organization

### Data Model

```javascript
// Item structure (stored in LocalStorage)
{
  id: 1702065000000,          // Timestamp (unique identifier)
  text: "Milk",               // Item name/description
  completed: false,           // Checked status
  createdAt: "2026-12-08..."  // ISO timestamp for reference
}

// All items stored in array
items = [ item1, item2, ... ]

// Serialized to JSON in LocalStorage under key 'shoppingList'
```

### Key Functions

| Function | Purpose | Returns |
|----------|---------|---------|
| `loadItems()` | Retrieve items from LocalStorage | void |
| `saveItems()` | Persist items to LocalStorage | void |
| `addItem()` | Create and push new item to array | void |
| `deleteItem(id)` | Remove specific item by ID | void |
| `toggleItem(id)` | Toggle completed status | void |
| `clearCompleted()` | Remove all checked items | void |
| `resetAll()` | Clear entire list | void |
| `renderList()` | Update DOM from items array | void |
| `updateStats()` | Recalculate counters | void |
| `escapeHtml(text)` | Sanitize text for XSS prevention | string |

### State Management

**Single source of truth**: Global `items` array

**Update flow**:
1. User action (button click, checkbox toggle, input Enter)
2. Update `items` array in memory
3. Call `saveItems()` → persist to LocalStorage
4. Call `renderList()` → update DOM
5. Call `updateStats()` → update counters

**No framework** (no React, Vue, Angular) — pure DOM manipulation with vanilla JS.

## UI/CSS Architecture

### CSS Variables (`style.css`)

```css
:root {
  --primary-color: #4f46e5;         /* Main action buttons */
  --success-color: #10b981;         /* Checkboxes, success states */
  --danger-color: #ef4444;          /* Delete buttons */
  --warning-color: #f59e0b;         /* Secondary actions */
  --bg-light: #f9fafb;              /* Light backgrounds */
  --bg-white: #ffffff;              /* Card/container bg */
  --text-dark: #1f2937;             /* Primary text */
  --text-light: #6b7280;            /* Secondary text */
  --border-color: #e5e7eb;          /* Borders */
}

@media (prefers-color-scheme: dark) {
  /* Automatically applied for dark mode */
}
```

### Layout Approach

- **Flexbox-based** — No CSS Grid (simpler for small projects)
- **Mobile-first** — Default styles for 320px; grow up to 1440px
- **CSS custom properties** — Easy dark mode and customization
- **Single CSS file** — All styles in one place for simplicity

### Component Classes

| Class | Purpose |
|-------|---------|
| `.container` | Main wrapper, max-width 600px |
| `.input-section` | Input field + button row |
| `.stats` | Statistics display (total, completed, remaining) |
| `.shopping-list` | `<ul>` containing list items |
| `.shopping-list li` | Individual item card |
| `.shopping-list li.completed` | Styling for checked items (opacity, strikethrough) |
| `.empty-state` | Messaging when list is empty |
| `.actions` | Footer buttons (clear completed, reset all) |

## Responsive Design Breakpoints

```css
/* Default: 600px+ desktop layout */

@media (max-width: 480px)  /* Mobile phones (480px and down) */
@media (max-width: 320px)  /* Small phones (320px and down) */
```

**Tested viewports**:
- Desktop: 1440px (Chrome DevTools)
- Tablet: 768px (iPad-sized)
- Mobile: 480px (iPhone 12)
- Small: 320px (iPhone SE)

## Development Workflow

### Common Development Tasks

#### Adding a new feature

1. Plan where it fits (input, list, stats, or actions)
2. Add HTML markup to `index.html` if needed
3. Add CSS to `style.css` with responsive queries
4. Implement JS function in `app.js`
5. Wire up event listeners
6. Test on desktop and mobile viewports
7. Update README.md if user-facing change

#### Modifying styling

1. Keep CSS variables in `:root` for easy theming
2. Use Flexbox for layout (avoid floats)
3. Test dark mode: `prefers-color-scheme: dark`
4. Test on small screens: DevTools mobile view (320px)

#### Debugging

**Common issues**:
- Items not saving? Check DevTools → Application → LocalStorage
- Styling not applying? Hard refresh (Ctrl+Shift+Delete)
- JavaScript error? Check DevTools → Console
- Event not firing? Verify selector matches DOM element

**Browser DevTools tips**:
```
1. Open DevTools: F12
2. Console tab: See JS errors
3. Application tab: Inspect LocalStorage under "Storage"
4. Toggle Device Toolbar: Ctrl+Shift+M (mobile view)
```

## Security Considerations

### XSS Prevention

User input is sanitized to prevent XSS attacks:

```javascript
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;      // textContent escapes HTML
  return div.innerHTML;
}

// Used when rendering: <span class="item-text">${escapeHtml(item.text)}</span>
```

**Rule**: Never use `innerHTML` with user input; always use `textContent` or `escapeHtml()`.

### No External APIs

- No backend server (all client-side)
- No user authentication
- No data sent to external services
- LocalStorage is browser-local only

## Testing Checklist

Before committing changes:

- [ ] Add item with text input + Enter key
- [ ] Add item with text input + button click
- [ ] Check item (strikethrough appears)
- [ ] Uncheck item (strikethrough disappears)
- [ ] Delete individual item (removed from list)
- [ ] Clear completed (only checked items deleted)
- [ ] Reset all (entire list cleared, confirmation asked)
- [ ] Empty state message shows when no items
- [ ] Stats counters update correctly
- [ ] Data persists after page reload
- [ ] Mobile view (480px): Layout correct, buttons accessible
- [ ] Dark mode: Colors adapt to system preference
- [ ] No console errors (DevTools → Console)

## Common Commands

```bash
# Navigate to project directory
cd study-05

# Option 1: Python HTTP server (Python 3)
python -m http.server 8000
# Then open http://localhost:8000 in browser

# Option 2: VS Code Live Server extension
# Right-click index.html → "Open with Live Server"

# Option 3: Direct file open (limited functionality)
# Drag index.html to browser
```

## Extending the App (Ideas)

### Possible enhancements (not implemented)

1. **Categories** — Group items by category (produce, dairy, etc.)
2. **Quantities** — Track item count (3x milk, 2x bread)
3. **Priority** — Mark urgent vs. optional items
4. **Sharing** — Export/import list as JSON or QR code
5. **History** — Track completed shopping sessions
6. **Notifications** — Browser notification when reminder needed
7. **Audio feedback** — Sound on item added/completed
8. **Syncing** — Use Firebase/Supabase for multi-device sync
9. **Offline PWA** — Progressive Web App for install on homescreen
10. **Search/filter** — Filter list by keyword

### Keep in mind

- Keep scope small (this is a learning project)
- No feature bloat (simplicity is a feature)
- Maintain single LocalStorage key (or document if adding new)
- Test on mobile after each change
- Update README.md with new features

## Notes & Gotchas

- **LocalStorage limits**: ~5-10MB per domain (plenty for shopping lists)
- **Private/Incognito mode**: LocalStorage disabled in some browsers
- **No backend**: Can't sync across devices or browsers
- **Data cleared with cache**: Users should know cache-clearing removes their data
- **No login**: Items visible to anyone with browser access
- **XSS risk**: Always sanitize user input before rendering

## References

- MDN LocalStorage: https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage
- Flexbox Layout: https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_Flexible_Box_Layout
- CSS Variables: https://developer.mozilla.org/en-US/docs/Web/CSS/--*
- JavaScript ES6+: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide

---

**Last Updated**: 2026-12-08  
**Status**: Stable  
**Version**: 1.0.0
