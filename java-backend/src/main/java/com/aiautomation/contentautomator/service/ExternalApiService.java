package com.aiautomation.contentautomator.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import java.util.HashMap;
import java.util.Map;

@Service
public class ExternalApiService {

    private static final Logger logger = LoggerFactory.getLogger(ExternalApiService.class);

    @Value("${external.api.url}")
    private String externalApiUrl;

    public Map<String, Object> sendBlogToExternalApi(String title, String content) {
        if (externalApiUrl == null || externalApiUrl.trim().isEmpty()) {
            logger.warn("EXTERNAL_API_URL is not configured. Using mock sandbox simulation.");
            Map<String, Object> result = new HashMap<>();
            result.put("status", "success");
            result.put("message", "External API sent (Sandbox/Mock Mode)");
            result.put("details", "Simulated webhook push of Blog 3. Configure EXTERNAL_API_URL in properties for production.");
            return result;
        }

        logger.info("Triggering external API push for blog '{}' to {}", title, externalApiUrl);

        Map<String, Object> metadata = new HashMap<>();
        metadata.put("origin", "AI Content Automation Pipeline");
        metadata.put("version", "1.0.0");

        Map<String, Object> payload = new HashMap<>();
        payload.put("title", title);
        payload.put("content", content);
        payload.put("system_metadata", metadata);

        if (externalApiUrl.contains("webhook.site") && externalApiUrl.contains("test-api")) {
            logger.warn("URL is pointing to a default placeholder webhook: {}. Please configure in properties for production.", externalApiUrl);
        }

        try {
            RestClient restClient = RestClient.create();
            ResponseEntity<String> response = restClient.post()
                    .uri(externalApiUrl)
                    .header("User-Agent", "AI-Content-Automation-System/1.0")
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(payload)
                    .retrieve()
                    .toEntity(String.class);

            if (response.getStatusCode().is2xxSuccessful()) {
                logger.info("External API webhook call returned success");
                Map<String, Object> result = new HashMap<>();
                result.put("status", "success");
                result.put("message", "External API workflow executed successfully");
                result.put("details", "Destination: " + externalApiUrl + ". Response payload captured successfully.");
                return result;
            } else {
                throw new IllegalStateException("HTTP Status: " + response.getStatusCode());
            }

        } catch (Exception e) {
            logger.error("HTTP request error pushing content: {}", e.getMessage());
            Map<String, Object> result = new HashMap<>();
            result.put("status", "failed");
            result.put("message", "External API request failed");
            result.put("details", "Connection/HTTP Error: " + e.getMessage() + ". Target: " + externalApiUrl);
            return result;
        }
    }
}
