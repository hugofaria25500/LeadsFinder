package com.leadsfinder.crm;

import com.leadsfinder.crm.Dtos.ExpenseRequest;
import com.leadsfinder.crm.Dtos.ExpenseResponse;
import com.leadsfinder.web.BadRequestException;
import com.leadsfinder.web.NotFoundException;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.YearMonth;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Business logic for costs (domains, subscriptions, tools...). */
@Service
@Transactional
public class ExpenseService {

    // Keeps the month-by-month sums small and rejects typos like year 0202.
    private static final LocalDate EARLIEST = LocalDate.of(2000, 1, 1);

    private final ExpenseRepository expenses;
    private final CompanyRepository companies;

    public ExpenseService(ExpenseRepository expenses, CompanyRepository companies) {
        this.expenses = expenses;
        this.companies = companies;
    }

    @Transactional(readOnly = true)
    public List<ExpenseResponse> list() {
        Map<Long, String> names = companies.findAll().stream().collect(Collectors.toMap(Company::getId, Company::getName));
        YearMonth now = YearMonth.now();
        return expenses.findAllByOrderByStartDateDescIdDesc().stream().map(e -> toResponse(e, names, now)).toList();
    }

    public ExpenseResponse create(ExpenseRequest r) {
        Expense e = Expense.create();
        apply(e, r);
        return respond(expenses.save(e));
    }

    public ExpenseResponse update(Long id, ExpenseRequest r) {
        Expense e = expenses.findById(id).orElseThrow(() -> new NotFoundException("Expense not found"));
        apply(e, r);
        return respond(e);
    }

    public void delete(Long id) {
        if (!expenses.existsById(id)) throw new NotFoundException("Expense not found");
        expenses.deleteById(id);
    }

    private void apply(Expense e, ExpenseRequest r) {
        if (r.startDate().isBefore(EARLIEST)) throw new BadRequestException("The start date is too far in the past");
        boolean recurring = r.recurrence() != Expense.Recurrence.ONCE;
        if (recurring && r.endDate() != null && r.endDate().isBefore(r.startDate())) {
            throw new BadRequestException("The end date cannot be before the start date");
        }
        if (r.companyId() != null && !companies.existsById(r.companyId())) throw new NotFoundException("Lead not found");
        e.setName(r.name().trim());
        e.setAmountCents(r.amount().movePointRight(2).longValueExact()); // the DTO allows at most 2 decimals
        e.setStartDate(r.startDate());
        e.setRecurrence(r.recurrence());
        e.setEndDate(recurring ? r.endDate() : null); // a one-off cost has no end
        e.setCompanyId(r.companyId());
    }

    private ExpenseResponse respond(Expense e) {
        String lead = e.getCompanyId() == null ? null : companies.findById(e.getCompanyId()).map(Company::getName).orElse(null);
        return toResponse(e, lead == null ? Map.of() : Map.of(e.getCompanyId(), lead), YearMonth.now());
    }

    private static ExpenseResponse toResponse(Expense e, Map<Long, String> leadNames, YearMonth now) {
        return new ExpenseResponse(e.getId(), e.getName(), BigDecimal.valueOf(e.getAmountCents(), 2), e.getStartDate(),
                e.getRecurrence(), e.getEndDate(), e.getCompanyId(),
                e.getCompanyId() == null ? null : leadNames.get(e.getCompanyId()),
                BigDecimal.valueOf(e.spentUpTo(now), 2));
    }
}
