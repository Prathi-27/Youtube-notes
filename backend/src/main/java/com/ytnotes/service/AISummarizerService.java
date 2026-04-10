package com.ytnotes.service;

import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;

@Service
public class AISummarizerService {

    private final RestTemplate restTemplate = new RestTemplate();

    public String summarize(String transcript) {
        if (transcript == null || transcript.startsWith("Error:") || transcript.isEmpty()) {
            return "Summary unavailable because the transcript could not be loaded.";
        }
        
        try {
            // Trim to max tokens for BART model (approx 3500 chars)
            String safeText = transcript.length() > 3500 ? transcript.substring(0, 3500) : transcript;
            safeText = safeText.replace("\"", "\\\"").replace("\n", " ");

            String url = "https://api-inference.huggingface.co/models/facebook/bart-large-cnn";
            String requestJson = "{\"inputs\":\"" + safeText + "\"}";

            org.springframework.http.HttpHeaders headers = new org.springframework.http.HttpHeaders();
            headers.setContentType(org.springframework.http.MediaType.APPLICATION_JSON);
            headers.set("User-Agent", "YT-Notes-App/1.0");

            org.springframework.http.HttpEntity<String> entity = new org.springframework.http.HttpEntity<>(requestJson, headers);
            org.springframework.http.ResponseEntity<String> response = restTemplate.postForEntity(url, entity, String.class);
            
            String body = response.getBody();
            if (body != null && body.contains("\"summary_text\"")) {
                int start = body.indexOf("\"summary_text\"");
                int end = body.indexOf("\"", start + 17);
                if (start != -1 && end != -1) {
                    return body.substring(start + 16, end).replace("\\\"", "\"").trim();
                }
            }
            return extractKeyPoints(transcript).replace("\n", " ");
        } catch (Exception e) {
            System.err.println("AI API Error: " + e.getMessage());
            return "This video covers the following main topics: " + extractKeyPoints(transcript).replace("\n", " ");
        }
    }

    public String extractKeyPoints(String transcript) {
        if (transcript == null || transcript.startsWith("Error:") || transcript.isEmpty()) return "1. N/A";
        
        // Remove known fallback markers for cleaner summary
        String cleanTranscript = transcript.replace("[METADATA_FALLBACK]", "").trim();
        
        // Split by major punctuation or markers like "Chapters:"
        String[] sentences = cleanTranscript.split("[.!?|\\r?\\n]");
        StringBuilder points = new StringBuilder();
        int count = 1;
        
        for (String sentence : sentences) {
            String s = sentence.trim();
            if (s.length() > 15 && !s.toLowerCase().contains("http") && !s.toLowerCase().contains("www")) {
                points.append(count).append(". ").append(s).append("\n");
                count++;
                if (count > 5) break;
            }
        }
        
        if (points.length() == 0) {
            return "1. Topic: " + (cleanTranscript.length() > 50 ? cleanTranscript.substring(0, 50) + "..." : cleanTranscript);
        }
        return points.toString().trim();
    }

    public String extractTitle(String url) {
        return "Video Note - " + System.currentTimeMillis();
    }
}
