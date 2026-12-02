package com.leadsfinder.launcher;

import java.util.Map;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.context.ConfigurableApplicationContext;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Browser mode only: lets the UI's "Quit" button stop the server (there is no window to close).
 * Protected by the API token like every other route.
 */
@RestController
@ConditionalOnProperty(name = "leads.open-browser", havingValue = "true")
public class ShutdownController {

    private final ConfigurableApplicationContext context;

    public ShutdownController(ConfigurableApplicationContext context) {
        this.context = context;
    }

    @PostMapping("/api/shutdown")
    public Map<String, String> shutdown() {
        // Stop from another thread so this HTTP response can still be sent first.
        new Thread(() -> {
            try {
                Thread.sleep(300);
            } catch (InterruptedException ignored) {
                // stopping anyway
            }
            System.exit(SpringApplication.exit(context));
        }).start();
        return Map.of("status", "STOPPING");
    }
}
