package com.leadsfinder.dashboard;

import com.leadsfinder.lead.LeadRepository;
import com.leadsfinder.lead.LeadResponse;
import com.leadsfinder.lead.LeadStatus;
import java.time.LocalDate;
import java.util.EnumMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import org.springframework.data.domain.PageRequest;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

/** Numbers and short lists for the home screen. */
@RestController
public class DashboardController {

    /** Everything the dashboard shows, in one response. */
    public record Dashboard(
            long total, Map<LeadStatus, Long> byStatus, long sitesToAnalyze,
            List<LeadResponse> topOpportunities, List<LeadResponse> followUpsDue) {
    }

    // Won/lost leads are finished: they are not worth chasing.
    private static final Set<LeadStatus> CLOSED = Set.of(LeadStatus.WON, LeadStatus.LOST);

    private final LeadRepository repository;

    public DashboardController(LeadRepository repository) {
        this.repository = repository;
    }

    @GetMapping("/api/dashboard")
    public Dashboard dashboard() {
        Map<LeadStatus, Long> byStatus = new EnumMap<>(LeadStatus.class);
        for (LeadStatus s : LeadStatus.values()) byStatus.put(s, repository.countByStatus(s));

        return new Dashboard(
                repository.count(),
                byStatus,
                repository.countByWebsiteIsNotNullAndSiteCheckedAtIsNull(),
                repository.findByStatusNotInOrderByOpportunityScoreDesc(CLOSED, PageRequest.of(0, 5))
                        .stream().map(LeadResponse::from).toList(),
                repository.findByNextFollowUpLessThanEqualAndStatusNotInOrderByNextFollowUpAsc(
                        LocalDate.now(), CLOSED, PageRequest.of(0, 10)).stream().map(LeadResponse::from).toList());
    }
}
