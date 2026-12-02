package com.leadsfinder.crm;

import java.time.LocalDate;
import java.util.Collection;
import java.util.List;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;

/** Data access for companies. Spring generates the SQL (always parameterized). */
public interface CompanyRepository extends JpaRepository<Company, Long>, JpaSpecificationExecutor<Company> {

    long countByCategoryId(Long categoryId);

    long countByCategoryIdAndStatusIn(Long categoryId, Collection<CompanyStatus> statuses);

    long countByStatus(CompanyStatus status);

    List<Company> findByCategoryId(Long categoryId);

    /** Open companies whose follow-up date has arrived (today or overdue), oldest first. */
    List<Company> findByNextFollowUpLessThanEqualAndStatusInOrderByNextFollowUpAsc(
            LocalDate date, Collection<CompanyStatus> openStatuses, Pageable pageable);

    /** Sum of expected values for the given statuses (0 when there are none). */
    @Query("select coalesce(sum(c.value), 0) from Company c where c.status in :statuses")
    long sumValueByStatusIn(Collection<CompanyStatus> statuses);
}
