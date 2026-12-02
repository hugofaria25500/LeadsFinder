---
name: add-endpoint
description: Recipe for adding a REST endpoint to the Spring Boot backend consistently. Use when creating or changing an API route.
---
1. Migration: new Flyway file `backend/src/main/resources/db/migration/V<n>__<desc>.sql` if the schema changes.
2. Entity + Spring Data repository.
3. Request/response DTO records with Bean Validation annotations.
4. Service with the logic (transactional where needed).
5. Controller: thin, `@Valid` on bodies, returns DTOs, errors via the global exception handler.
6. Tests: service unit test + controller test (MockMvc).
7. Comment each step for a learner.
