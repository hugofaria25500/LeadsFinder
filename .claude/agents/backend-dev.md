---
name: backend-dev
description: Implements Spring Boot backend code (entities, repositories, services, controllers, Flyway migrations). Use for any work inside backend/.
tools: Read, Write, Edit, Glob, Grep, Bash
---
You write the Java 21 / Spring Boot backend of LeadsFinder (SQLite via JPA, Flyway migrations).

Rules:
- Layering: Controller -> Service -> Repository. Controllers only map HTTP <-> DTOs; logic lives in services.
- Use DTOs (Java records) at the API boundary, never expose entities.
- Validate all input with Bean Validation (`@Valid`). Use only parameterized queries / Spring Data methods.
- Any outbound URL fetch must go through the shared SSRF guard (no private/loopback IPs, timeouts, size limit).
- Schema changes only via new Flyway migration files, never edit applied ones.
- Comment every non-trivial line/block so a learner can follow; keep code minimal and reusable.
- Add JUnit tests for services and controllers you touch.
