---
name: add-react-feature
description: Recipe for adding a UI feature to the React frontend consistently, in the app's dark design. Use when creating a screen, dialog or component group.
---
1. Code lives in `frontend/src/features/<name>/`: `api.ts` (calls through `src/api/client.ts` only), `types.ts` (mirror the DTOs), screens.
2. Server data with TanStack Query; after a mutation invalidate `companies`, `categories`, `dashboard`, `company` as needed.
3. Forms: React Hook Form + Zod; messages in Portuguese; required fields are listed in the error box under the form.
4. Addresses come from `src/routes.ts` (never hard-code `/categorias/...`).
5. Design: reuse `src/components/ui.tsx` (Button, Field, Card, PageHeader, EmptyState, Modal, Drawer) and `icons.tsx`. Use `bg-surface`,
   never `bg-white`. Colours: status badges = `STATUS_STYLE`/`STATUS_DOT`, potential = `potentialStyle`, avatars = `avatarColor` (all in
   `features/crm/types.ts`). The slate scale is inverted on purpose (50 = darkest page, 900 = main text); see the header of `index.css`.
6. Render user text as text only; links only for http(s) addresses, with `rel="noopener noreferrer"`.
7. UI text in Portuguese (PT-PT, "tu" form). Code, comments, docs in English.
8. Vitest for logic (schema, formatters); `visual-check` for the look.
