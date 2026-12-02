---
name: add-endpoint
description: Recipe for adding a REST endpoint to the Spring Boot backend consistently. Use when creating or changing an API route.
---
Adding a field to a lead? Use `add-lead-field` instead. For a new endpoint:
1. Migration `db/migration/V<next>__<desc>.sql` if the schema changes (never edit an applied one).
2. Entity + Spring Data repository (`crm/`). Dates use the `LocalDate`/`Instant` converters in `config/` (SQLite stores text).
3. Request/response records in `crm/Dtos.java` with Bean Validation (`@NotBlank`, `@Size`, `@Pattern`, `@Min/@Max`).
4. Service with the logic (`@Transactional`); user mistakes throw `BadRequestException`, missing things `NotFoundException`.
5. Controller: thin, `@Valid` on bodies, returns DTOs. `/api/**` is already behind the token + Host filters.
6. Sorting/filtering: whitelist sortable fields, escape LIKE wildcards, add a tie-breaker (`id`) so pages are stable.
7. Test with MockMvc in `CrmApiTest` (happy path, validation 400, 404, token 401).
8. Comment each non-obvious step for a learner.
