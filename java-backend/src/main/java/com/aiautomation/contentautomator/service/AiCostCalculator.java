package com.aiautomation.contentautomator.service;

import org.springframework.stereotype.Service;

@Service
public class AiCostCalculator {

    // Pricing per 1,000,000 tokens (USD)
    private static final double GEMINI_INPUT_PER_M  = 0.075;
    private static final double GEMINI_OUTPUT_PER_M = 0.30;

    private static final double OPENAI_INPUT_PER_M  = 5.00;
    private static final double OPENAI_OUTPUT_PER_M = 15.00;

    private static final double ANTHROPIC_INPUT_PER_M  = 3.00;
    private static final double ANTHROPIC_OUTPUT_PER_M = 15.00;

    public double calculateCost(String modelKey, int inputTokens, int outputTokens) {
        double inputRate;
        double outputRate;

        String key = (modelKey != null) ? modelKey.toUpperCase() : "GEMINI";
        switch (key) {
            case "OPENAI":
                inputRate = OPENAI_INPUT_PER_M;
                outputRate = OPENAI_OUTPUT_PER_M;
                break;
            case "ANTHROPIC":
                inputRate = ANTHROPIC_INPUT_PER_M;
                outputRate = ANTHROPIC_OUTPUT_PER_M;
                break;
            default:
                inputRate = GEMINI_INPUT_PER_M;
                outputRate = GEMINI_OUTPUT_PER_M;
                break;
        }

        double cost = (inputTokens / 1_000_000.0 * inputRate) + (outputTokens / 1_000_000.0 * outputRate);
        return Math.round(cost * 1_000_000.0) / 1_000_000.0;
    }

    public String getDisplayName(String modelKey) {
        if (modelKey == null) return "Gemini Flash";
        switch (modelKey.toUpperCase()) {
            case "OPENAI":     return "GPT-4o";
            case "ANTHROPIC":  return "Claude Sonnet";
            default:           return "Gemini Flash";
        }
    }

    public String getModelId(String modelKey) {
        if (modelKey == null) return "gemini-1.5-flash";
        switch (modelKey.toUpperCase()) {
            case "OPENAI":     return "gpt-4o";
            case "ANTHROPIC":  return "claude-sonnet-4-6";
            default:           return "gemini-1.5-flash";
        }
    }
}
