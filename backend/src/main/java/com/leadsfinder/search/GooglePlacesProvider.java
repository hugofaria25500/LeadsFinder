package com.leadsfinder.search;

import com.leadsfinder.http.ExternalServiceException;
import com.leadsfinder.http.HttpFetcher;
import com.leadsfinder.lead.LeadSource;
import com.leadsfinder.settings.SettingsService;
import com.leadsfinder.web.BadRequestException;
import java.net.URI;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

/**
 * Optional provider using the Google Places API (New) with the USER'S OWN key.
 * Better data than OpenStreetMap (phones, websites, opening info) but Google bills by usage:
 * check your Google Cloud quota/budget. One search = 1 request returning up to 20 places.
 */
@Component
public class GooglePlacesProvider implements LeadProvider {

    private static final JsonMapper JSON = JsonMapper.builder().build();
    // Ask Google only for the fields we use: it is faster and billed by the fields requested.
    private static final String FIELDS = "places.id,places.displayName,places.formattedAddress,"
            + "places.nationalPhoneNumber,places.websiteUri,places.location";

    private final HttpFetcher http;
    private final SettingsService settings;
    private final URI url;

    public GooglePlacesProvider(HttpFetcher http, SettingsService settings,
            @Value("${leads.google-places-url:https://places.googleapis.com/v1/places:searchText}") URI url) {
        this.http = http;
        this.settings = settings;
        this.url = url;
    }

    @Override
    public String id() {
        return "google";
    }

    @Override
    public List<FoundBusiness> search(SearchCriteria c) {
        String key = settings.googleApiKey()
                .orElseThrow(() -> new BadRequestException("Add your Google API key in Settings first"));
        // The key travels in a header (not in the URL) so it cannot end up in logs or browser history.
        String json = http.postJson(url, Map.of("X-Goog-Api-Key", key, "X-Goog-FieldMask", FIELDS), buildBody(c));
        return parse(json, c.niche());
    }

    /** Request body: only fixed text from the enum plus validated numbers, so nothing user-typed is injected. */
    static String buildBody(SearchCriteria c) {
        // Google caps the circle radius at 50,000 m (our API already limits radiusKm to 50).
        return String.format(Locale.ROOT,
                "{\"textQuery\":\"%s\",\"maxResultCount\":20,\"locationBias\":{\"circle\":"
                        + "{\"center\":{\"latitude\":%.6f,\"longitude\":%.6f},\"radius\":%d.0}}}",
                c.niche().googleQuery(), c.latitude(), c.longitude(), Math.min(c.radiusMeters(), 50_000));
    }

    static List<FoundBusiness> parse(String json, Niche niche) {
        JsonNode root;
        try {
            root = JSON.readTree(json);
        } catch (RuntimeException e) {
            throw new ExternalServiceException("Unreadable answer from Google", e);
        }
        List<FoundBusiness> result = new ArrayList<>();
        for (JsonNode p : root.path("places")) {
            String name = p.path("displayName").path("text").asString(null);
            String id = p.path("id").asString("");
            if (name == null || name.isBlank() || id.isBlank()) continue; // id is needed to avoid duplicates
            JsonNode loc = p.path("location");
            result.add(new FoundBusiness(
                    LeadSource.GOOGLE,
                    id,
                    name,
                    niche.label(),
                    p.path("formattedAddress").asString(null),
                    null,
                    p.path("nationalPhoneNumber").asString(null),
                    null, // the basic Places fields do not include email
                    p.path("websiteUri").asString(null),
                    loc.has("latitude") ? loc.path("latitude").asDouble() : null,
                    loc.has("longitude") ? loc.path("longitude").asDouble() : null));
        }
        return result;
    }
}
