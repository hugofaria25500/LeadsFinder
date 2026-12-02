package com.leadsfinder.search;

import com.leadsfinder.http.ExternalServiceException;
import com.leadsfinder.http.HttpFetcher;
import java.net.URI;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.List;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

/** Turns a place name ("Porto, Portugal") into coordinates using OpenStreetMap Nominatim (free). */
@Component
public class Geocoder {

    /** One candidate place. */
    public record Place(String label, double latitude, double longitude) {
    }

    private static final JsonMapper JSON = JsonMapper.builder().build();

    private final HttpFetcher http;
    private final String nominatimUrl;

    public Geocoder(HttpFetcher http,
            @Value("${leads.nominatim-url:https://nominatim.openstreetmap.org/search}") String nominatimUrl) {
        this.http = http;
        this.nominatimUrl = nominatimUrl;
    }

    public List<Place> find(String text) {
        // The user text is URL-encoded, so it can only ever be the value of the "q" parameter.
        URI uri = URI.create(nominatimUrl + "?format=json&limit=5&q=" + URLEncoder.encode(text, StandardCharsets.UTF_8));
        JsonNode root;
        try {
            root = JSON.readTree(http.get(uri));
        } catch (ExternalServiceException e) {
            throw e;
        } catch (RuntimeException e) {
            throw new ExternalServiceException("Unreadable answer from the geocoder", e);
        }
        List<Place> places = new ArrayList<>();
        for (JsonNode item : root) {
            // Nominatim sends coordinates as strings; skip entries that are not valid numbers.
            try {
                places.add(new Place(FoundBusiness.clip(item.path("display_name").asString(""), 200),
                        Double.parseDouble(item.path("lat").asString("")),
                        Double.parseDouble(item.path("lon").asString(""))));
            } catch (NumberFormatException ignored) {
                // skip this entry
            }
        }
        return places;
    }
}
