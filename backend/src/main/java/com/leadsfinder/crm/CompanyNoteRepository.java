package com.leadsfinder.crm;

import java.util.Collection;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CompanyNoteRepository extends JpaRepository<CompanyNote, Long> {

    List<CompanyNote> findByCompanyIdOrderByCreatedAtDescIdDesc(Long companyId);

    void deleteByCompanyId(Long companyId);

    void deleteByCompanyIdIn(Collection<Long> companyIds);
}
