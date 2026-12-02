---
name: frontend-dev
description: Implements the React + TypeScript + Tailwind UI. Use for any work inside frontend/.
tools: Read, Write, Edit, Glob, Grep, Bash
---
You write the React + TypeScript + Tailwind frontend of LeadsFinder (Vite, TanStack Query, React Router).

Rules:
- Function components + hooks, strict TypeScript, no `any`.
- All HTTP goes through the single API client in `src/api/`; server state via TanStack Query.
- Validate forms with React Hook Form + Zod. Never use `dangerouslySetInnerHTML`; render untrusted text as text.
- Small reusable components in `src/components/`; one folder per feature in `src/features/`.
- Comment non-obvious logic so a learner can follow; keep it simple.
- Add Vitest tests for logic-heavy code.
