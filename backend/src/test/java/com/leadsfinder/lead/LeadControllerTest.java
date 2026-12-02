package com.leadsfinder.lead;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;

@SpringBootTest(properties = {"LEADS_API_TOKEN=test-token", "LEADS_DB_PATH=target/test-leads.db"})
@AutoConfigureMockMvc
class LeadControllerTest {

    @Autowired MockMvc mvc;
    @Autowired LeadRepository repository;

    @BeforeEach
    void clean() {
        repository.deleteAll(); // every test starts with an empty table
    }

    /** Adds the token header and JSON body to a request. */
    private MockHttpServletRequestBuilder withJson(MockHttpServletRequestBuilder b, String json) {
        return b.header("X-Api-Token", "test-token").contentType(MediaType.APPLICATION_JSON).content(json);
    }

    private MockHttpServletRequestBuilder authed(MockHttpServletRequestBuilder b) {
        return b.header("X-Api-Token", "test-token");
    }

    private long createLead(String json) throws Exception {
        String body = mvc.perform(withJson(post("/api/leads"), json))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
        return Long.parseLong(body.replaceAll(".*\"id\":(\\d+).*", "$1"));
    }

    @Test
    void createReadUpdateDelete() throws Exception {
        long id = createLead("{\"name\":\"  Clinica Sol \",\"city\":\"Porto\",\"website\":\"https://sol.pt\"}");

        mvc.perform(authed(get("/api/leads/" + id)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Clinica Sol")) // trimmed
                .andExpect(jsonPath("$.websiteStatus").value("HAS_SITE"))
                .andExpect(jsonPath("$.status").value("NEW"));

        mvc.perform(withJson(put("/api/leads/" + id), "{\"name\":\"Clinica Lua\",\"status\":\"CONTACTED\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Clinica Lua"))
                .andExpect(jsonPath("$.status").value("CONTACTED"));

        mvc.perform(authed(delete("/api/leads/" + id))).andExpect(status().isNoContent());
        mvc.perform(authed(get("/api/leads/" + id))).andExpect(status().isNotFound());
    }

    @Test
    void invalidInputIsRejectedWith400() throws Exception {
        mvc.perform(withJson(post("/api/leads"), "{\"name\":\"\"}")).andExpect(status().isBadRequest());
        // javascript: URLs must be refused
        mvc.perform(withJson(post("/api/leads"), "{\"name\":\"X\",\"website\":\"javascript:alert(1)\"}"))
                .andExpect(status().isBadRequest());
        mvc.perform(withJson(post("/api/leads"), "{\"name\":\"X\",\"latitude\":500}"))
                .andExpect(status().isBadRequest());
    }

    @Test
    void listFiltersByTextAndStatus() throws Exception {
        createLead("{\"name\":\"Clinica Dentaria Sol\",\"city\":\"Porto\"}");
        createLead("{\"name\":\"Fisio Mar\",\"city\":\"Lisboa\",\"status\":\"WON\"}");

        mvc.perform(authed(get("/api/leads?q=porto")))
                .andExpect(jsonPath("$.total").value(1))
                .andExpect(jsonPath("$.items[0].name").value("Clinica Dentaria Sol"));
        mvc.perform(authed(get("/api/leads?status=WON")))
                .andExpect(jsonPath("$.total").value(1))
                .andExpect(jsonPath("$.items[0].name").value("Fisio Mar"));
        // "%" is treated literally, not as a wildcard
        mvc.perform(authed(get("/api/leads?q=%25"))).andExpect(jsonPath("$.total").value(0));
    }

    @Test
    void unknownSortFieldFallsBackToDefault() throws Exception {
        createLead("{\"name\":\"A\"}");
        mvc.perform(authed(get("/api/leads?sort=password"))).andExpect(status().isOk());
    }

    @Test
    void statusChangesAreRecordedInHistory() throws Exception {
        long id = createLead("{\"name\":\"A\"}");

        mvc.perform(withJson(patch("/api/leads/" + id + "/status"), "{\"status\":\"MEETING\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("MEETING"));
        // same status again must NOT add a history row
        mvc.perform(withJson(patch("/api/leads/" + id + "/status"), "{\"status\":\"MEETING\"}"));

        // newest first: NEW -> MEETING, then the initial NEW
        mvc.perform(authed(get("/api/leads/" + id + "/history")))
                .andExpect(jsonPath("$.length()").value(2))
                .andExpect(jsonPath("$[0].to").value("MEETING"))
                .andExpect(jsonPath("$[1].from").doesNotExist());
    }

    @Test
    void notesCanBeAddedListedAndDeleted() throws Exception {
        long id = createLead("{\"name\":\"A\",\"nextFollowUp\":\"2026-12-20\"}");
        mvc.perform(authed(get("/api/leads/" + id))).andExpect(jsonPath("$.nextFollowUp").value("2026-12-20"));

        mvc.perform(withJson(post("/api/leads/" + id + "/notes"), "{\"content\":\"Called, call back Monday\"}"))
                .andExpect(status().isCreated());
        mvc.perform(withJson(post("/api/leads/" + id + "/notes"), "{\"content\":\"  \"}"))
                .andExpect(status().isBadRequest());
        mvc.perform(authed(get("/api/leads/" + id + "/notes")))
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].content").value("Called, call back Monday"));

        // deleting the lead removes its notes too (no orphan rows)
        mvc.perform(authed(delete("/api/leads/" + id))).andExpect(status().isNoContent());
        mvc.perform(authed(get("/api/leads/" + id + "/notes"))).andExpect(status().isNotFound());
    }

    @Test
    void analyzeRefusesPrivateAddressesAndNeedsAWebsite() throws Exception {
        // a website pointing at the local machine must NOT be fetched (SSRF); it is reported as unreachable
        long evil = createLead("{\"name\":\"Evil\",\"website\":\"http://127.0.0.1:8765/api/leads\"}");
        mvc.perform(authed(post("/api/leads/" + evil + "/analyze")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.siteQuality").value("UNREACHABLE"))
                .andExpect(jsonPath("$.siteScore").value(0));

        long noSite = createLead("{\"name\":\"No site\"}");
        mvc.perform(authed(post("/api/leads/" + noSite + "/analyze"))).andExpect(status().isBadRequest());
    }

    @Test
    void scoreIsStoredFilteredAndShownOnTheDashboard() throws Exception {
        createLead("{\"name\":\"No site\",\"email\":\"a@b.pt\",\"websiteStatus\":\"NOT_FOUND\",\"nextFollowUp\":\"2020-01-01\"}");
        createLead("{\"name\":\"Closed\",\"websiteStatus\":\"NOT_FOUND\",\"status\":\"WON\"}");

        mvc.perform(authed(get("/api/leads?minScore=50&sort=opportunityScore")))
                .andExpect(jsonPath("$.total").value(1))
                .andExpect(jsonPath("$.items[0].opportunityScore").value(85)); // 70 (no site) + 15 (email)

        mvc.perform(authed(get("/api/dashboard")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.total").value(2))
                .andExpect(jsonPath("$.byStatus.WON").value(1))
                .andExpect(jsonPath("$.topOpportunities.length()").value(1))   // closed lead excluded
                .andExpect(jsonPath("$.followUpsDue[0].name").value("No site")); // overdue follow-up
    }

    @Test
    void mapListsOnlyLeadsWithCoordinates() throws Exception {
        createLead("{\"name\":\"Pinned\",\"latitude\":41.15,\"longitude\":-8.61}");
        createLead("{\"name\":\"No coordinates\"}");
        mvc.perform(authed(get("/api/leads/map")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].name").value("Pinned"))
                .andExpect(jsonPath("$[0].latitude").value(41.15));
    }

    @Test
    void requiresToken() throws Exception {
        mvc.perform(get("/api/leads")).andExpect(status().isUnauthorized());
    }
}
