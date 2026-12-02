package com.leadsfinder.lead;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

/**
 * Data access for leads. Spring generates the SQL (always parameterized).
 * JpaSpecificationExecutor lets the service build dynamic filters safely.
 */
public interface LeadRepository extends JpaRepository<Lead, Long>, JpaSpecificationExecutor<Lead> {

    /** Used to avoid importing the same business twice. */
    boolean existsBySourceAndExternalId(LeadSource source, String externalId);
}
