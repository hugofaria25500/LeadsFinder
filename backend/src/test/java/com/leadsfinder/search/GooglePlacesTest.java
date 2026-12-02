package com.leadsfinder.search;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.util.List;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;

@SpringBootTest(properties = {"LEADS_API_TOKEN=test-token", "LEADS_DB_PATH=target/test-google.db"})
@AutoConfigureMockMvc
class GooglePlacesTest {

    @Autowired MockMvc mvc;

    private static final String KEY = "AIzaSyFakeKeyForTests_1234567890-abc";

    private MockHttpServletRequestBuilder authed(MockHttpServletRequestBuilder b) {
        return b.header("X-Api-Token", "test-token").contentType(MediaType.APPLICATION_JSON);
    }

    @BeforeEach
    void removeKey() throws Exception {
        mvc.perform(authed(delete("/api/settings/google-api-key")));
    }

    @Test
    void parsesPlacesAndSkipsEntriesWithoutNameOrId() {
        String json = """
            {"places":[
              {"id":"abc","displayName":{"text":"Clinica Sol"},"formattedAddress":"Rua A, Porto",
               "nationalPhoneNumber":"22 000 0000","websiteUri":"https://sol.pt","location":{"latitude":41.1,"longitude":-8.6}},
              {"id":"","displayName":{"text":"No id"}},
              {"id":"x"}
            ]}""";
        List<FoundBusiness> r = GooglePlacesProvider.parse(json, Niche.CLINIC);
        assertEquals(1, r.size());
        assertEquals("abc", r.get(0).externalId());
        assertEquals("https://sol.pt", r.get(0).website());
        assertEquals(41.1, r.get(0).latitude());
    }

    @Test
    void requestBodyUsesOnlyFixedTextAndNumbers() {
        String body = GooglePlacesProvider.buildBody(new SearchCriteria(Niche.DENTIST, 41.15, -8.61, 5000));
        assertTrue(body.contains("\"textQuery\":\"dentist\""));
        assertTrue(body.contains("\"radius\":5000.0"));
    }

    @Test
    void apiKeyIsWriteOnly() throws Exception {
        mvc.perform(authed(get("/api/settings"))).andExpect(jsonPath("$.googleConfigured").value(false));

        mvc.perform(authed(put("/api/settings/google-api-key")).content("{\"apiKey\":\"" + KEY + "\"}"))
                .andExpect(status().isNoContent());

        String body = mvc.perform(authed(get("/api/settings")))
                .andExpect(jsonPath("$.googleConfigured").value(true))
                .andReturn().getResponse().getContentAsString();
        assertFalse(body.contains(KEY)); // the key is never sent back
    }

    @Test
    void badKeysAreRejected() throws Exception {
        mvc.perform(authed(put("/api/settings/google-api-key")).content("{\"apiKey\":\"short\"}"))
                .andExpect(status().isBadRequest());
        mvc.perform(authed(put("/api/settings/google-api-key")).content("{\"apiKey\":\"has spaces and \\n newline 123456\"}"))
                .andExpect(status().isBadRequest());
    }

    @Test
    void googleSearchWithoutKeyIsABadRequest() throws Exception {
        mvc.perform(authed(post("/api/search")).content(
                "{\"niche\":\"CLINIC\",\"latitude\":41,\"longitude\":-8,\"radiusKm\":5,\"provider\":\"google\"}"))
                .andExpect(status().isBadRequest());
    }
}
