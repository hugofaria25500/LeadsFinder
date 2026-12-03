package com.leadsfinder.crm;

import com.leadsfinder.crm.Dtos.CategoryStat;
import com.leadsfinder.crm.Dtos.FinanceMonth;
import com.leadsfinder.crm.Dtos.FinanceResponse;
import com.leadsfinder.crm.Dtos.MonthStat;
import com.leadsfinder.crm.Dtos.StatsResponse;
import com.leadsfinder.crm.Dtos.SaleResponse;
import java.time.Instant;
import java.time.LocalDate;
import java.time.YearMonth;
import java.time.ZoneId;
import java.util.Comparator;
import java.util.EnumMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Numbers for the statistics page and the list of won leads. A personal CRM holds a few thousand rows at most,
 * so everything is computed in memory from findAll(): simpler than many SQL aggregates and easy to read.
 */
@Service
@Transactional(readOnly = true)
public class StatsService {

    private static final int MONTHS = 6;

    private final CompanyRepository companies;
    private final CategoryRepository categories;
    private final CompanyNoteRepository notes;
    private final ExpenseRepository expenses;
    private final DomainRepository domains;

    public StatsService(CompanyRepository companies, CategoryRepository categories, CompanyNoteRepository notes,
                        ExpenseRepository expenses, DomainRepository domains) {
        this.expenses = expenses;
        this.domains = domains;
        this.companies = companies;
        this.categories = categories;
        this.notes = notes;
    }

    public StatsResponse stats() {
        List<Company> all = companies.findAll();
        long open = all.stream().filter(c -> c.getStatus().isOpen()).count();
        long won = all.stream().filter(c -> c.getStatus() == CompanyStatus.WON).count();
        long lost = all.stream().filter(c -> c.getStatus() == CompanyStatus.LOST).count();

        Map<CompanyStatus, Long> byStatus = new EnumMap<>(CompanyStatus.class);
        for (CompanyStatus s : CompanyStatus.values()) byStatus.put(s, 0L);
        all.forEach(c -> byStatus.merge(c.getStatus(), 1L, Long::sum));

        // Potential: how many leads got each rating 0..10, and the average of the rated ones.
        long[] potentialCounts = new long[11];
        all.stream().map(Company::getPotential).filter(p -> p != null && p >= 0 && p <= 10).forEach(p -> potentialCounts[p]++);
        List<Integer> ratings = all.stream().map(Company::getPotential).filter(p -> p != null).toList();
        Double average = ratings.isEmpty() ? null : ratings.stream().mapToInt(Integer::intValue).average().orElse(0);

        long withWebsite = all.stream().filter(c -> c.getWebsite() != null && !c.getWebsite().isBlank()).count();
        long overdue = all.stream().filter(c -> c.getStatus().isOpen() && c.getNextFollowUp() != null
                && !c.getNextFollowUp().isAfter(LocalDate.now())).count();
        Double conversion = won + lost == 0 ? null : 100.0 * won / (won + lost);

        return new StatsResponse(all.size(), open, won, lost, conversion, average, ratings.size(), withWebsite, overdue,
                byStatus, byCategory(all), perMonth(all), potentialCounts);
    }

    /** Won leads with what they were sold for, most recent sale first. */
    public List<SaleResponse> sales() {
        Map<Long, Category> byId = categories.findAll().stream().collect(Collectors.toMap(Category::getId, c -> c));
        YearMonth now = YearMonth.now();
        // Costs tied to each lead, added up to today.
        Map<Long, Long> costsByLead = allCosts().stream().filter(e -> e.getCompanyId() != null)
                .collect(Collectors.groupingBy(Expense::getCompanyId, Collectors.summingLong(e -> e.spentUpTo(now))));
        return companies.findAll().stream()
                .filter(c -> c.getStatus() == CompanyStatus.WON)
                .map(c -> {
                    Category cat = byId.get(c.getCategoryId());
                    return new SaleResponse(c.getId(), c.getName(), c.getContactName(), c.getPhone(), c.getPotential(), Company.euros(c.getSaleCents()),
                            Company.euros(costsByLead.getOrDefault(c.getId(), 0L)), c.getCategoryId(), cat == null ? "" : cat.getName(), cat == null ? "slate" : cat.getColor(), wonAt(c));
                })
                .sorted(Comparator.comparing(SaleResponse::wonAt).reversed())
                .toList();
    }

    /** The costs you typed in plus the yearly cost of every domain, all treated the same way. */
    private List<Expense> allCosts() {
        List<Expense> all = new java.util.ArrayList<>(expenses.findAll());
        domains.findAll().stream().map(Domain::asYearlyCost).filter(java.util.Objects::nonNull).forEach(all::add);
        return all;
    }

    /** Money in and out: totals so far, the recurring bill right now, and the last six months side by side. */
    public FinanceResponse finance() {
        YearMonth now = YearMonth.now();
        ZoneId zone = ZoneId.systemDefault();
        List<Company> won = companies.findAll().stream().filter(c -> c.getStatus() == CompanyStatus.WON && c.getSaleCents() != null).toList();
        List<Expense> costs = allCosts();

        long revenue = won.stream().mapToLong(Company::getSaleCents).sum();
        long spent = costs.stream().mapToLong(e -> e.spentUpTo(now)).sum();
        long monthly = costs.stream().mapToLong(e -> e.monthlyCentsAt(now)).sum();

        List<FinanceMonth> months = java.util.stream.IntStream.rangeClosed(0, MONTHS - 1).mapToObj(i -> now.minusMonths(MONTHS - 1 - i)).map(m -> {
            long in = won.stream().filter(c -> YearMonth.from(wonAt(c).atZone(zone)).equals(m)).mapToLong(Company::getSaleCents).sum();
            long out = costs.stream().filter(e -> e.occursIn(m)).mapToLong(Expense::getAmountCents).sum();
            return new FinanceMonth(m.toString(), Company.euros(in), Company.euros(out));
        }).toList();

        return new FinanceResponse(Company.euros(revenue), Company.euros(spent), Company.euros(revenue - spent), Company.euros(monthly), months);
    }

    /** When the lead was won: the date of its last "→ WON" history line; the last edit if that line was cleared. */
    private Instant wonAt(Company c) {
        return notes.findFirstByCompanyIdAndAutomaticTrueAndContentEndingWithOrderByCreatedAtDescIdDesc(c.getId(), "→ WON")
                .map(CompanyNote::getCreatedAt).orElse(c.getUpdatedAt());
    }

    private List<CategoryStat> byCategory(List<Company> all) {
        Map<Long, List<Company>> grouped = all.stream().collect(Collectors.groupingBy(Company::getCategoryId));
        return categories.findAllByOrderByNameAsc().stream().map(cat -> {
            List<Company> list = grouped.getOrDefault(cat.getId(), List.of());
            return new CategoryStat(cat.getId(), cat.getName(), cat.getColor(), list.size(),
                    list.stream().filter(c -> c.getStatus().isOpen()).count(),
                    list.stream().filter(c -> c.getStatus() == CompanyStatus.WON).count(),
                    list.stream().filter(c -> c.getStatus() == CompanyStatus.LOST).count());
        }).toList();
    }

    /** The last six calendar months (oldest first, including months with zero): leads added and leads won. */
    private List<MonthStat> perMonth(List<Company> all) {
        ZoneId zone = ZoneId.systemDefault();
        YearMonth now = YearMonth.now(zone);
        return java.util.stream.IntStream.rangeClosed(0, MONTHS - 1).mapToObj(i -> now.minusMonths(MONTHS - 1 - i)).map(month -> {
            long created = all.stream().filter(c -> YearMonth.from(c.getLeadDate()).equals(month)).count();
            long won = all.stream().filter(c -> c.getStatus() == CompanyStatus.WON
                    && YearMonth.from(wonAt(c).atZone(zone)).equals(month)).count();
            return new MonthStat(month.toString(), created, won);
        }).toList();
    }
}
