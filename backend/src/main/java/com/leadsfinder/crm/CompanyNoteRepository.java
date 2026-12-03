package com.leadsfinder.crm;

import java.util.Collection;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CompanyNoteRepository extends JpaRepository<CompanyNote, Long> {

    List<CompanyNote> findByCompanyIdOrderByCreatedAtDescIdDesc(Long companyId);

    /** The newest automatic line whose text ends with the given text, e.g. "→ WON" (when a lead was won). */
    java.util.Optional<CompanyNote> findFirstByCompanyIdAndAutomaticTrueAndContentEndingWithOrderByCreatedAtDescIdDesc(
            Long companyId, String ending);

    void deleteByCompanyId(Long companyId);

    void deleteByCompanyIdIn(Collection<Long> companyIds);
}
