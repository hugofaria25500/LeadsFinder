package com.leadsfinder.search;

import com.leadsfinder.lead.LeadService;
import com.leadsfinder.web.BadRequestException;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;
import org.springframework.stereotype.Service;

/** Runs a provider search and saves the new businesses as leads. */
@Service
public class SearchService {

    /** Numbers shown to the user after a search. */
    public record SearchResult(int found, int added, int skipped) {
    }

    private final Map<String, LeadProvider> providers;
    private final LeadService leads;

    // Spring injects every LeadProvider bean; we index them by id ("osm", later "google").
    public SearchService(List<LeadProvider> providers, LeadService leads) {
        this.providers = providers.stream().collect(Collectors.toMap(LeadProvider::id, Function.identity()));
        this.leads = leads;
    }

    public SearchResult search(SearchRequest request) {
        String providerId = request.provider() == null ? "osm" : request.provider();
        LeadProvider provider = providers.get(providerId);
        if (provider == null) {
            throw new BadRequestException("Unknown provider");
        }

        List<FoundBusiness> found = provider.search(new SearchCriteria(
                request.niche(), request.latitude(), request.longitude(), request.radiusKm() * 1000));

        // importFound returns false for businesses we already have.
        int added = (int) found.stream().filter(leads::importFound).count();
        return new SearchResult(found.size(), added, found.size() - added);
    }
}
