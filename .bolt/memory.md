# Project memory

## Product intent & audience

- Web app under active development in Bolt; user's immediate goal is getting the Bolt Preview pane working (it showed "No preview available").
- User communicates in Lithuanian; responses are given in Lithuanian.

## Brand personality & voice

- Not yet established; no product-level branding observed.

## Visual design & UX direction

- Project uses a light theme: dark-theme markers (e.g. dark-mode tags in HTML) were deliberately removed to enforce light mode as the intended default.

## Decisions, constraints & rationale

- App must be served via a standard Vite dev-server setup (not a custom server entry file) so Bolt's preview can open it.
- Preview must run on the standard Vite port; server port is unified across all copies of the project so the preview resolves to one address.
- Two copies of the project exist simultaneously; both are kept in sync and must pass TypeScript checks and compilation with zero errors.

## Open questions & assumptions

- Assumption: duplicate project directories were the cause of preview confusion; may need consolidation.
- Unresolved: whether the preview now loads for the user; if "No preview available" persists, red terminal errors are the next diagnostic source.