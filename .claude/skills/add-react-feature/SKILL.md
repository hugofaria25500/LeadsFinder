---
name: add-react-feature
description: Recipe for adding a UI feature to the React frontend consistently. Use when creating a new screen or component group.
---
1. Folder `frontend/src/features/<name>/` with `components/`, `api.ts` (calls via the shared client), `types.ts`.
2. Types mirror backend DTOs; validate forms with a Zod schema.
3. Data fetching with TanStack Query hooks (`useQuery`/`useMutation`).
4. Reuse components from `src/components/` before creating new ones; style with Tailwind only.
5. Register the route in the router. Render user text as text only.
6. Comment non-obvious parts; add a Vitest test for logic.
