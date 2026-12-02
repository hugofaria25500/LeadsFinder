package com.leadsfinder.lead;

import java.util.List;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

/**
 * Data access for leads. Spring generates the SQL (always parameterized).
 * JpaSpecificationExecutor lets the service build dynamic filters safely.
 */
public interface LeadRepository extends JpaRepository<Lead, Long>, JpaSpecificationExecutor<Lead> {

    /** Leads that have a website but were never analyzed. */
    List<Lead> findByWebsiteIsNotNullAndSiteCheckedAtIsNull(Pageable pageable);

    /** Used to avoid importing the same business twice. */
    boolean existsBySourceAndExternalId(LeadSource source, String externalId);
}
