package com.leadsfinder.lead;

import java.time.LocalDate;
import java.util.Collection;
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

    long countByStatus(LeadStatus status);

    /** Leads that can be drawn on a map. */
    List<Lead> findByLatitudeIsNotNullAndLongitudeIsNotNull(Pageable pageable);

    long countByWebsiteIsNotNullAndSiteCheckedAtIsNull();

    /** Best opportunities among leads still being worked (not won/lost). */
    List<Lead> findByStatusNotInOrderByOpportunityScoreDesc(Collection<LeadStatus> excluded, Pageable pageable);

    /** Open leads whose follow-up date has arrived (today or overdue). */
    List<Lead> findByNextFollowUpLessThanEqualAndStatusNotInOrderByNextFollowUpAsc(
            LocalDate date, Collection<LeadStatus> excluded, Pageable pageable);

    /** Used to avoid importing the same business twice. */
    boolean existsBySourceAndExternalId(LeadSource source, String externalId);
}
