package com.leadsfinder.search;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.leadsfinder.lead.LeadRepository;
import com.leadsfinder.lead.LeadSource;
import java.util.List;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

@SpringBootTest(properties = {"LEADS_API_TOKEN=test-token", "LEADS_DB_PATH=target/test-search.db"})
@AutoConfigureMockMvc
@Import(SearchTest.FakeProviderConfig.class)
class SearchTest {

    /** A provider that never touches the network: tests use it with "provider":"fake". */
    static class FakeProvider implements LeadProvider {
        @Override public String id() { return "fake"; }
        @Override public List<FoundBusiness> search(SearchCriteria c) {
            return List.of(new FoundBusiness(LeadSource.OSM, "node/1", "Clinica Sol", "Clinics", null, "Porto",
                    null, null, null, 41.1, -8.6));
        }
    }

    @TestConfiguration
    static class FakeProviderConfig {
        @Bean LeadProvider fakeProvider() { return new FakeProvider(); }
    }

    @Autowired MockMvc mvc;
    @Autowired LeadRepository repository;

    @BeforeEach
    void clean() {
        repository.deleteAll();
    }

    // ---- pure parsing / cleaning ----

    @Test
    void parsesOverpassJsonAndSkipsUnnamedElements() {
        String json = """
            {"elements":[
              {"type":"node","id":1,"lat":41.1,"lon":-8.6,"tags":{"name":"Clinica Sol","website":"clinica-sol.pt","addr:street":"Rua A","addr:city":"Porto"}},
              {"type":"way","id":2,"center":{"lat":41.2,"lon":-8.7},"tags":{"name":"Dentista Lua","contact:phone":"+351 220000000"}},
              {"type":"node","id":3,"lat":1,"lon":1,"tags":{"amenity":"clinic"}}
            ]}""";
        List<FoundBusiness> result = OsmLeadProvider.parse(json, Niche.CLINIC);

        assertEquals(2, result.size()); // the unnamed one is dropped
        assertEquals("node/1", result.get(0).externalId());
        assertEquals("https://clinica-sol.pt", result.get(0).website()); // scheme added
        assertEquals(41.2, result.get(1).latitude()); // way uses center
        assertEquals("+351 220000000", result.get(1).phone());
    }

    @Test
    void untrustedFieldsAreCleaned() {
        var f = new FoundBusiness(LeadSource.OSM, "node/9", "X", null, null, null, null,
                "not an email", "javascript:alert(1)", null, null);
        assertNull(f.website());
        assertNull(f.email());
        var long1 = new FoundBusiness(LeadSource.OSM, "n/1", "a".repeat(500), null, null, null, null, null, null, null, null);
        assertEquals(200, long1.name().length());
    }

    @Test
    void overpassQueryContainsOnlyNumbersAndTheFixedFilter() {
        String q = OsmLeadProvider.buildQuery(new SearchCriteria(Niche.DENTIST, 41.15, -8.61, 5000));
        assertTrue(q.contains("around:5000,41.150000,-8.610000"));
        assertTrue(q.contains("[\"amenity\"=\"dentist\"]"));
    }

    // ---- endpoints ----

    private static String body(int radiusKm, String extra) {
        return "{\"niche\":\"CLINIC\",\"latitude\":41.15,\"longitude\":-8.61,\"radiusKm\":" + radiusKm + extra + "}";
    }

    private org.springframework.test.web.servlet.ResultActions search(String json) throws Exception {
        return mvc.perform(post("/api/search").header("X-Api-Token", "test-token")
                .contentType(MediaType.APPLICATION_JSON).content(json));
    }

    @Test
    void searchImportsNewBusinessesOnceOnly() throws Exception {
        search(body(5, ",\"provider\":\"fake\""))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.found").value(1))
                .andExpect(jsonPath("$.added").value(1));

        // same search again: nothing new is added
        search(body(5, ",\"provider\":\"fake\""))
                .andExpect(jsonPath("$.added").value(0))
                .andExpect(jsonPath("$.skipped").value(1));
        assertEquals(1, repository.count());
    }

    @Test
    void invalidSearchRequestsAreRejected() throws Exception {
        search(body(500, "")).andExpect(status().isBadRequest());                       // radius too big
        search(body(5, ",\"provider\":\"nope\"")).andExpect(status().isBadRequest());   // unknown provider
        search("{\"niche\":\"HACKING\",\"latitude\":41,\"longitude\":-8,\"radiusKm\":5}").andExpect(status().isBadRequest());
        search("{\"niche\":\"CLINIC\",\"latitude\":999,\"longitude\":-8,\"radiusKm\":5}").andExpect(status().isBadRequest());
    }

    @Test
    void geocodeRejectsEmptyQuery() throws Exception {
        mvc.perform(get("/api/geocode?q=").header("X-Api-Token", "test-token")).andExpect(status().isBadRequest());
    }

    @Test
    void listsNiches() throws Exception {
        mvc.perform(get("/api/search/niches").header("X-Api-Token", "test-token"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].id").value("CLINIC"));
    }
}
