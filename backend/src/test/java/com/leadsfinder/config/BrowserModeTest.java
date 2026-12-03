package com.leadsfinder.config;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.forwardedUrl;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.nio.file.Files;
import java.nio.file.Path;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.test.web.servlet.MockMvc;

/** Static UI serving and the Host check (browser mode). */
@SpringBootTest(properties = {"LEADS_API_TOKEN=test-token", "LEADS_DB_PATH=target/test-browser.db",
        "LEADS_STATIC_DIR=target/test-static"})
@AutoConfigureMockMvc
class BrowserModeTest {

    @Autowired MockMvc mvc;

    @BeforeAll
    static void createFakeUi() throws Exception {
        Files.createDirectories(Path.of("target/test-static"));
        Files.writeString(Path.of("target/test-static/index.html"), "<html>LeadsFinder UI</html>");
    }

    @Test
    void servesTheUiWithoutATokenButTheApiStillNeedsOne() throws Exception {
        mvc.perform(get("/")).andExpect(forwardedUrl("/index.html")); // "/" shows the UI's index page
        mvc.perform(get("/index.html")).andExpect(status().isOk()).andExpect(content().string("<html>LeadsFinder UI</html>"));
        mvc.perform(get("/api/health")).andExpect(status().isUnauthorized());
    }

    @Test
    void sendsHardeningHeaders() throws Exception {
        mvc.perform(get("/index.html")).andExpect(header().string("X-Frame-Options", "DENY"))
                .andExpect(header().string("X-Content-Type-Options", "nosniff"));
    }

    @Test
    void theBrowserMustRevalidateTheUiSoUpdatesShowUp() throws Exception {
        mvc.perform(get("/index.html")).andExpect(header().string("Cache-Control", "no-cache"));
    }

    @Test
    void refusesRequestsForOtherHostNames() throws Exception {
        // DNS-rebinding protection: a page on evil.example must not reach the local server
        mvc.perform(get("/").header("Host", "evil.example")).andExpect(status().isForbidden());
        mvc.perform(get("/api/health").header("Host", "evil.example").header("X-Api-Token", "test-token"))
                .andExpect(status().isForbidden());
        mvc.perform(get("/").header("Host", "127.0.0.1:47821")).andExpect(status().isOk());
    }

    @Test
    void cannotReadFilesOutsideTheUiFolder() throws Exception {
        mvc.perform(get("/../application.yml")).andExpect(status().is4xxClientError());
        mvc.perform(get("/%2e%2e/pom.xml")).andExpect(status().is4xxClientError());
    }

    @Test
    void shutdownRouteDoesNotExistOutsideBrowserMode() throws Exception {
        // open-browser is off in tests, so this must NOT stop the JVM
        mvc.perform(post("/api/shutdown").header("X-Api-Token", "test-token")).andExpect(status().is4xxClientError());
    }
}
