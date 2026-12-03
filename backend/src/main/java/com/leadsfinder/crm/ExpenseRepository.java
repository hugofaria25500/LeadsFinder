package com.leadsfinder.crm;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ExpenseRepository extends JpaRepository<Expense, Long> {

    /** Newest start first; id breaks ties so the order is stable. */
    List<Expense> findAllByOrderByStartDateDescIdDesc();

    List<Expense> findByCompanyId(Long companyId);
}
