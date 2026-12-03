package com.leadsfinder.config;

import java.nio.file.Path;
import java.security.SecureRandom;
import java.util.Base64;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.boot.web.servlet.FilterRegistrationBean;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.Ordered;
import org.springframework.http.CacheControl;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.ViewControllerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

/** Registers the token filter and the CORS rules. */
@Configuration
@EnableConfigurationProperties(AppProperties.class)
public class WebConfig implements WebMvcConfigurer {

    private static final Logger log = LoggerFactory.getLogger(WebConfig.class);

    private final AppProperties props;
    private final String token;

    public WebConfig(AppProperties props) {
        this.props = props;
        this.token = resolveToken(props.apiToken());
    }

    /** Uses the configured token, or creates a random one so the API is never left open. */
    private static String resolveToken(String configured) {
        if (configured != null && !configured.isBlank()) {
            return configured;
        }
        byte[] bytes = new byte[32];
        new SecureRandom().nextBytes(bytes);
        String generated = Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
        log.warn("LEADS_API_TOKEN not set. Generated a temporary token for this run: {}", generated);
        return generated;
    }

    @Bean
    public ApiToken apiTokenValue() {
        return new ApiToken(token);
    }

    /** Host check for every request (see HostFilter). */
    @Bean
    public FilterRegistrationBean<HostFilter> hostFilter() {
        var registration = new FilterRegistrationBean<>(new HostFilter());
        registration.addUrlPatterns("/*");
        registration.setOrder(Ordered.HIGHEST_PRECEDENCE);
        return registration;
    }

    /** Browser mode: serve the built React UI from a folder. */
    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        if (props.staticDir() == null || props.staticDir().isBlank()) return;
        String location = Path.of(props.staticDir()).toAbsolutePath().toUri().toString(); // file:///.../ (ends with /)
        // "no-cache" = the browser may keep a copy but must ask if it changed before using it. Without it, a browser
        // can keep showing the previous version after the app is updated.
        registry.addResourceHandler("/**").addResourceLocations(location).setCacheControl(CacheControl.noCache());
    }

    @Override
    public void addViewControllers(ViewControllerRegistry registry) {
        if (props.staticDir() != null && !props.staticDir().isBlank()) {
            registry.addViewController("/").setViewName("forward:/index.html");
        }
    }

    /** The token filter protects every /api/* route. */
    @Bean
    public FilterRegistrationBean<ApiTokenFilter> apiTokenFilter() {
        var registration = new FilterRegistrationBean<>(new ApiTokenFilter(token));
        registration.addUrlPatterns("/api/*");
        registration.setOrder(Ordered.HIGHEST_PRECEDENCE + 10);
        return registration;
    }

    /** Only the configured origins (e.g. the Vite dev server) may call the API from a browser. */
    @Override
    public void addCorsMappings(CorsRegistry registry) {
        registry.addMapping("/api/**")
                .allowedOrigins(props.allowedOrigins().toArray(String[]::new))
                .allowedMethods("GET", "POST", "PUT", "PATCH", "DELETE")
                .allowedHeaders("Content-Type", ApiTokenFilter.HEADER);
    }
}
