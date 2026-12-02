package com.leadsfinder;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.test.web.servlet.MockMvc;

// Boots the whole app (including Flyway on a throwaway SQLite file) and calls it through MockMvc.
@SpringBootTest(properties = {"LEADS_API_TOKEN=test-token", "LEADS_DB_PATH=target/test.db"})
@AutoConfigureMockMvc
class BackendApplicationTests {

    @Autowired
    MockMvc mvc;

    @Test
    void healthWithoutTokenIsRejected() throws Exception {
        mvc.perform(get("/api/health")).andExpect(status().isUnauthorized());
    }

    @Test
    void healthWithWrongTokenIsRejected() throws Exception {
        mvc.perform(get("/api/health").header("X-Api-Token", "nope")).andExpect(status().isUnauthorized());
    }

    @Test
    void healthWithTokenReturnsUp() throws Exception {
        mvc.perform(get("/api/health").header("X-Api-Token", "test-token"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("UP"));
    }
}
