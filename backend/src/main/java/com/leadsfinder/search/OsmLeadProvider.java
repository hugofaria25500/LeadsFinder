package com.leadsfinder.search;

import com.leadsfinder.http.ExternalServiceException;
import com.leadsfinder.http.HttpFetcher;
import com.leadsfinder.lead.LeadSource;
import java.net.URI;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

/** Finds businesses with the free OpenStreetMap Overpass API (no key needed). */
@Component
public class OsmLeadProvider implements LeadProvider {

    private static final int MAX_RESULTS = 200;
    private static final JsonMapper JSON = JsonMapper.builder().build();

    private final HttpFetcher http;
    private final URI overpassUrl;

    public OsmLeadProvider(HttpFetcher http,
            @Value("${leads.overpass-url:https://overpass-api.de/api/interpreter}") URI overpassUrl) {
        this.http = http;
        this.overpassUrl = overpassUrl;
    }

    @Override
    public String id() {
        return "osm";
    }

    @Override
    public List<FoundBusiness> search(SearchCriteria c) {
        String query = buildQuery(c);
        String body = "data=" + URLEncoder.encode(query, StandardCharsets.UTF_8);
        return parse(http.postForm(overpassUrl, body), c.niche());
    }

    /** Overpass query: all nodes/ways/relations of the niche within the radius, with center coordinates. */
    static String buildQuery(SearchCriteria c) {
        // Only numbers and the enum's fixed filter are inserted, so no user text reaches the query.
        // Locale.ROOT guarantees a "." decimal separator whatever the PC language is.
        return String.format(Locale.ROOT, "[out:json][timeout:25];nwr%s(around:%d,%.6f,%.6f);out center tags %d;",
                c.niche().osmFilter(), c.radiusMeters(), c.latitude(), c.longitude(), MAX_RESULTS);
    }

    /** Turns the Overpass JSON into FoundBusiness objects. Elements without a name are ignored. */
    static List<FoundBusiness> parse(String json, Niche niche) {
        JsonNode root;
        try {
            root = JSON.readTree(json);
        } catch (RuntimeException e) {
            throw new ExternalServiceException("Unreadable answer from OpenStreetMap", e);
        }
        List<FoundBusiness> result = new ArrayList<>();
        for (JsonNode el : root.path("elements")) {
            JsonNode tags = el.path("tags");
            String name = tags.path("name").asString(null);
            if (name == null || name.isBlank()) continue;

            // Nodes carry lat/lon directly; ways and relations carry a "center".
            JsonNode point = el.has("lat") ? el : el.path("center");
            Double lat = point.has("lat") ? point.path("lat").asDouble() : null;
            Double lon = point.has("lon") ? point.path("lon").asDouble() : null;

            result.add(new FoundBusiness(
                    LeadSource.OSM,
                    el.path("type").asString("") + "/" + el.path("id").asLong(), // e.g. "node/123": unique per source
                    name,
                    niche.label(),
                    street(tags),
                    tags.path("addr:city").asString(null),
                    first(tags, "phone", "contact:phone"),
                    first(tags, "email", "contact:email"),
                    first(tags, "website", "contact:website"),
                    lat, lon));
        }
        return result;
    }

    /** First non-empty value among several possible OSM tag names. */
    private static String first(JsonNode tags, String... keys) {
        for (String key : keys) {
            String v = tags.path(key).asString(null);
            if (v != null && !v.isBlank()) return v;
        }
        return null;
    }

    private static String street(JsonNode tags) {
        String street = tags.path("addr:street").asString("");
        String number = tags.path("addr:housenumber").asString("");
        String postcode = tags.path("addr:postcode").asString("");
        String text = (street + " " + number + " " + postcode).trim();
        return text.isEmpty() ? null : text;
    }
}
