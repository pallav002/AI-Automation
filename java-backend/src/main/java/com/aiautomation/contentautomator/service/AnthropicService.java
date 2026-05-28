package com.aiautomation.contentautomator.service;

// ══════════════════════════════════════════════════════════════════════════════
// IMPORTS BELOW — uncomment when activating the live Anthropic API call block
// ══════════════════════════════════════════════════════════════════════════════
// import com.aiautomation.contentautomator.entity.AiModelConfig;
// import com.aiautomation.contentautomator.repository.AiModelConfigRepository;
// import com.fasterxml.jackson.databind.ObjectMapper;
// import org.springframework.beans.factory.annotation.Autowired;
// import org.springframework.http.MediaType;
// import org.springframework.web.client.RestClient;
// import java.util.regex.Matcher;
// import java.util.regex.Pattern;
// ══════════════════════════════════════════════════════════════════════════════

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import java.util.*;

@Service
public class AnthropicService {

    private static final Logger logger = LoggerFactory.getLogger(AnthropicService.class);

    // ══════════════════════════════════════════════════════════════════════════
    // FIELDS — uncomment when activating live block
    // ══════════════════════════════════════════════════════════════════════════
    // private final ObjectMapper objectMapper = new ObjectMapper();
    //
    // @Autowired
    // private AiModelConfigRepository aiModelConfigRepository;
    // ══════════════════════════════════════════════════════════════════════════

    public Map<String, Object> generateBlogsAndEmail(String topic, String contextText) {

        // ══════════════════════════════════════════════════════════════════════
        // ANTHROPIC LIVE API CALL — UNCOMMENT THIS ENTIRE BLOCK WHEN KEY IS ADDED
        // Step 1: uncomment all imports at top of file
        // Step 2: uncomment the fields above
        // Step 3: uncomment this block
        // Step 4: delete the logger.warn + return generateMockContent() at the bottom
        // (just say "uncomment Anthropic" — I'll do all of it for you)
        // ══════════════════════════════════════════════════════════════════════
        // String apiKey = null;
        // String modelId = "claude-sonnet-4-6";
        // Optional<AiModelConfig> config = aiModelConfigRepository.findByModelKey("ANTHROPIC");
        // if (config.isPresent() && config.get().isConnected()) {
        //     apiKey = config.get().getApiKey();
        //     if (config.get().getModelId() != null) modelId = config.get().getModelId();
        // }
        //
        // if (apiKey != null && !apiKey.isBlank()) {
        //     try {
        //         logger.info("Routing content generation to Anthropic model: {}", modelId);
        //
        //         String contextPrompt = "";
        //         if (contextText != null && !contextText.trim().isEmpty()) {
        //             contextPrompt = "\n\nAdditional source context:\n---\n" + contextText + "\n---";
        //         }
        //
        //         String prompt = "You are an expert enterprise content strategist and copywriter.\n" +
        //                 "Based on the topic: \"" + topic + "\"" + contextPrompt + "\n\n" +
        //                 "Generate exactly:\n" +
        //                 "1. Three (3) separate, highly engaging professional blog posts. Each must have a 'title' and 'content' in Markdown format.\n" +
        //                 "2. One (1) outreach email with a 'subject' line and 'body'.\n\n" +
        //                 "Respond ONLY with raw valid JSON — no markdown fences, no explanation:\n" +
        //                 "{\n" +
        //                 "  \"blogs\": [\n" +
        //                 "    {\"title\": \"Blog 1 Title\", \"content\": \"Blog 1 Markdown\"},\n" +
        //                 "    {\"title\": \"Blog 2 Title\", \"content\": \"Blog 2 Markdown\"},\n" +
        //                 "    {\"title\": \"Blog 3 Title\", \"content\": \"Blog 3 Markdown\"}\n" +
        //                 "  ],\n" +
        //                 "  \"email\": {\"subject\": \"Subject\", \"body\": \"Body\"}\n" +
        //                 "}";
        //
        //         // Build Anthropic Messages API request body
        //         Map<String, Object> message = new HashMap<>();
        //         message.put("role", "user");
        //         message.put("content", prompt);
        //
        //         Map<String, Object> requestBody = new HashMap<>();
        //         requestBody.put("model", modelId);
        //         requestBody.put("max_tokens", 4096);
        //         requestBody.put("messages", Collections.singletonList(message));
        //
        //         // Call Anthropic Messages REST API (uses Spring RestClient — no extra dependency)
        //         RestClient restClient = RestClient.create();
        //         String responseStr = restClient.post()
        //                 .uri("https://api.anthropic.com/v1/messages")
        //                 .header("x-api-key", apiKey)
        //                 .header("anthropic-version", "2023-06-01")
        //                 .contentType(MediaType.APPLICATION_JSON)
        //                 .body(requestBody)
        //                 .retrieve()
        //                 .body(String.class);
        //
        //         // Parse Anthropic response: content[0].text
        //         Map<String, Object> responseMap = objectMapper.readValue(responseStr, Map.class);
        //         List<Map<String, Object>> content = (List<Map<String, Object>>) responseMap.get("content");
        //         if (content == null || content.isEmpty()) {
        //             throw new IllegalStateException("Anthropic returned empty content array.");
        //         }
        //         String generatedText = ((String) content.get(0).get("text")).strip();
        //
        //         // Strip markdown fences if model wraps in ```json ... ```
        //         if (generatedText.startsWith("```")) {
        //             Pattern pattern = Pattern.compile("```(?:json)?\\s*(.*?)\\s*```", Pattern.DOTALL);
        //             Matcher matcher = pattern.matcher(generatedText);
        //             if (matcher.find()) generatedText = matcher.group(1).strip();
        //         }
        //
        //         Map<String, Object> result = objectMapper.readValue(generatedText, Map.class);
        //         List<Map<String, Object>> blogs = (List<Map<String, Object>>) result.get("blogs");
        //         Map<String, Object> email = (Map<String, Object>) result.get("email");
        //
        //         if (blogs != null && blogs.size() >= 3 && email != null) {
        //             logger.info("Anthropic content generated successfully for topic: '{}'", topic);
        //             return result;
        //         } else {
        //             throw new IllegalArgumentException("Anthropic response JSON is incomplete.");
        //         }
        //
        //     } catch (Exception e) {
        //         logger.error("Anthropic generation failed: {}. Falling back to mock.", e.getMessage());
        //     }
        // }
        // ══════════════════════════════════════════════════════════════════════

        logger.warn("Anthropic live block is commented. Using mock content until key is activated.");
        return generateMockContent(topic);
    }

    private Map<String, Object> generateMockContent(String topic) {
        Map<String, Object> result = new HashMap<>();
        List<Map<String, String>> blogs = new ArrayList<>();

        Map<String, String> blog1 = new HashMap<>();
        blog1.put("title", "Strategic Advantages of " + capitalize(topic));
        blog1.put("content", "## Overview\n**[Anthropic Mock]** — Go to SuperAdmin → AI Models → Anthropic → Connect your API key to generate real content for **" + topic + "**.");
        blogs.add(blog1);

        Map<String, String> blog2 = new HashMap<>();
        blog2.put("title", "Execution Playbook: " + capitalize(topic));
        blog2.put("content", "## Guide\n**[Anthropic Mock]** — Add your Anthropic API key in SuperAdmin to activate Claude generation.");
        blogs.add(blog2);

        Map<String, String> blog3 = new HashMap<>();
        blog3.put("title", "Future of " + capitalize(topic) + ": Trends & Predictions");
        blog3.put("content", "## Trends\n**[Anthropic Mock]** — Real Claude insights will appear here once Anthropic is activated.");
        blogs.add(blog3);

        result.put("blogs", blogs);

        Map<String, String> email = new HashMap<>();
        email.put("subject", "Insights on " + capitalize(topic));
        email.put("body", "Hi,\n\nThis is mock content. Activate Anthropic in SuperAdmin → AI Models → Connect API Key to go live.\n\nRegards,\nAI Content Automation");
        result.put("email", email);

        return result;
    }

    private String capitalize(String str) {
        if (str == null || str.isEmpty()) return str;
        return str.substring(0, 1).toUpperCase() + str.substring(1);
    }
}
