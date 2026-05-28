package com.aiautomation.contentautomator.controller;

import com.aiautomation.contentautomator.dto.HealthResponseDto;
import com.aiautomation.contentautomator.service.LinkedInService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@CrossOrigin(origins = "*", allowedHeaders = "*")
public class HealthController {

    @Autowired
    private LinkedInService linkedinService;

    @Value("${gemini.api.key}")
    private String geminiApiKey;

    @Value("${zoho.email}")
    private String zohoEmail;

    @GetMapping("/health")
    public HealthResponseDto healthCheck() {
        boolean isGeminiSet = geminiApiKey != null && !geminiApiKey.trim().isEmpty() && !geminiApiKey.contains("your_gemini");
        boolean isZohoSet = zohoEmail != null && !zohoEmail.trim().isEmpty() && !zohoEmail.contains("your_zoho");

        return new HealthResponseDto(
                "healthy",
                isGeminiSet,
                isZohoSet,
                linkedinService.isAuthenticated()
        );
    }
}
