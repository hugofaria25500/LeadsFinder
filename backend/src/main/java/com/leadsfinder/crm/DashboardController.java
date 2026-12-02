package com.leadsfinder.crm;

import com.leadsfinder.crm.Dtos.DashboardResponse;
import com.leadsfinder.crm.Dtos.DueItem;
import java.time.LocalDate;
import java.util.EnumMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;
import org.springframework.data.domain.PageRequest;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

/** Numbers and short lists for the home screen. */
@RestController
public class DashboardController {

    private static final Set<CompanyStatus> OPEN = Set.of(
            CompanyStatus.NEW, CompanyStatus.CONTACTED, CompanyStatus.MEETING, CompanyStatus.PROPOSAL);

    private final CompanyRepository companies;
    private final CategoryRepository categories;

    public DashboardController(CompanyRepository companies, CategoryRepository categories) {
        this.companies = companies;
        this.categories = categories;
    }

    @GetMapping("/api/dashboard")
    public DashboardResponse dashboard() {
        Map<CompanyStatus, Long> byStatus = new EnumMap<>(CompanyStatus.class);
        for (CompanyStatus s : CompanyStatus.values()) byStatus.put(s, companies.countByStatus(s));
        long open = OPEN.stream().mapToLong(byStatus::get).sum();

        // Category names, to show "Company · Category" in the follow-up list.
        Map<Long, String> names = categories.findAll().stream().collect(Collectors.toMap(Category::getId, Category::getName));
        List<DueItem> due = companies
                .findByNextFollowUpLessThanEqualAndStatusInOrderByNextFollowUpAsc(LocalDate.now(), OPEN, PageRequest.of(0, 10))
                .stream()
                .map(c -> new DueItem(c.getId(), c.getName(), c.getCategoryId(), names.get(c.getCategoryId()),
                        c.getStatus(), c.getNextFollowUp()))
                .toList();

        return new DashboardResponse(companies.count(), open, companies.sumValueByStatusIn(OPEN),
                companies.sumValueByStatusIn(Set.of(CompanyStatus.WON)), byStatus, due);
    }
}
