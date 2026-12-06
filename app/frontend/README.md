# Notes App – Frontend

React + Vite + TypeScript. Create with:

```bash
npm create vite@latest . -- --template react-ts
```

**Testability rule:** give every interactive element an accessible name or a
`data-testid` (e.g. `data-testid="add-note-button"`), so tests never depend on CSS classes.
