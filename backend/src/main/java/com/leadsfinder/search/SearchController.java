package com.leadsfinder.search;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.util.Arrays;
import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/** Endpoints used by the Search screen. */
@RestController
@RequestMapping("/api")
public class SearchController {

    public record NicheInfo(String id, String label) {
    }

    private final SearchService searchService;
    private final Geocoder geocoder;

    public SearchController(SearchService searchService, Geocoder geocoder) {
        this.searchService = searchService;
        this.geocoder = geocoder;
    }

    /** Lets the UI show the niche list without hard-coding it. */
    @GetMapping("/search/niches")
    public List<NicheInfo> niches() {
        return Arrays.stream(Niche.values()).map(n -> new NicheInfo(n.name(), n.label())).toList();
    }

    @PostMapping("/search")
    public SearchService.SearchResult search(@Valid @RequestBody SearchRequest request) {
        return searchService.search(request);
    }

    /** Place name -> coordinates, so the user can search "around Porto". */
    @GetMapping("/geocode")
    public List<Geocoder.Place> geocode(@RequestParam @NotBlank @Size(max = 200) String q) {
        return geocoder.find(q);
    }
}
