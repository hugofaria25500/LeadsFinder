---
name: add-lead-field
description: Checklist to add (or remove) a field on a lead end to end - database, API, form, list, search, CSV. Use whenever a lead gets a new attribute.
---
A lead is the `Company` entity (the UI says "lead"). Every field touches the same files, in this order. Skipping one is how
fields silently fail to save, so tick them all:

Backend (`backend/src/main/java/com/leadsfinder/`)
1. New migration `db/migration/V<next>__<what>.sql` (`ALTER TABLE companies ADD COLUMN ...`). Never edit an applied one.
2. `crm/Company.java`: field + getter/setter.
3. `crm/Dtos.java`: add to `CompanyRequest` (with validation: `@Size`, `@Min/@Max`...) and to `CompanyResponse` + `from()`.
4. `crm/CompanyService.java`: copy it in `apply()`; add to `SORTABLE` if it can be sorted; add to the text search in `filter()` if it is text.
5. `backup/ExportController.java`: header + value, so the CSV stays complete.
6. `src/test/.../crm/CrmApiTest.java`: send it in `newCompany`/the CRUD test and assert it comes back; test the rejection of invalid values.

Frontend (`frontend/src/features/crm/`)
7. `types.ts` (`Company`), `schema.ts` (Zod rule + `toRequestBody`), `schema.test.ts` (valid/invalid cases).
8. `CompanyDrawer.tsx`: default values, `reset()` on load, the input, an error message in Portuguese. Required fields are listed in the
   error box under the form automatically (they come from the Zod messages).
9. `CategoryPage.tsx`: table header + cell, `colSpan`, `min-w` of the table, sort option if sortable.
10. Docs: the data model line in `docs/ARCHITECTURE.md`.

Then follow the `visual-check` skill and finish with `new-feature-branch`.
After merging, tell the user to RESTART `dev.bat`: a running backend does not know the new migration or field (this has caused
"the value is not saved" reports three times).
