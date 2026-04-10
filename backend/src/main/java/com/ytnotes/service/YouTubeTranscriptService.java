package com.ytnotes.service;

import org.springframework.stereotype.Service;
import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.io.File;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Service
public class YouTubeTranscriptService {

    public String fetchTranscript(String url) {
        try {
            String videoId = extractVideoId(url);
            if (videoId == null) return "Error: Invalid YouTube URL";

            ProcessBuilder pb = new ProcessBuilder("python", "scraper.py", videoId);
            pb.directory(new File("C:\\Users\\Admin\\Desktop\\yt-notes-app\\backend"));
            pb.redirectErrorStream(true);
            Process process = pb.start();
            
            BufferedReader reader = new BufferedReader(new InputStreamReader(process.getInputStream(), "UTF-8"));
            StringBuilder output = new StringBuilder();
            String line;
            while ((line = reader.readLine()) != null) {
                output.append(line).append(" ");
            }
            process.waitFor();
            
            String jsonResult = output.toString().trim();
            if (jsonResult.isEmpty()) return "Error: No output from scraper.";
            
            // Robust Regex parsing for {"content": "...", "type": "...", "source": "..."}
            // This handles escaped quotes inside the content value
            Pattern contentPattern = Pattern.compile("\"content\"\\s*:\\s*\"(.*?)(?<!\\\\)\"");
            Matcher contentMatcher = contentPattern.matcher(jsonResult);
            
            if (contentMatcher.find()) {
                String content = contentMatcher.group(1);
                // Unescape backslashes and quotes
                return content.replace("\\\"", "\"").replace("\\\\", "\\");
            } else {
                Pattern errorPattern = Pattern.compile("\"error\"\\s*:\\s*\"(.*?)(?<!\\\\)\"");
                Matcher errorMatcher = errorPattern.matcher(jsonResult);
                if (errorMatcher.find()) {
                    return "Error: " + errorMatcher.group(1).replace("\\\"", "\"");
                }
            }
            
            return "Error: Unexpected scraper output format: " + jsonResult;
        } catch (Exception e) {
            return "Error executing python scraper: " + e.getMessage();
        }
    }

    private String extractVideoId(String url) {
        if (url == null) return null;
        Pattern pattern = Pattern.compile("(?:youtube\\.com\\/(?:[^/]+/.+/|(?:v|e(?:mbed)?|live)/|.*[?&]v=)|youtu\\.be/|youtube\\.com/shorts/)([^\"&?/\\s]{11})");
        Matcher matcher = pattern.matcher(url);
        if (matcher.find()) {
            return matcher.group(1);
        }
        
        // Fallback for clean 11-char IDs or other weird formats
        Pattern fallbackPattern = Pattern.compile("(?<=v=|v\\/|vi=|vi\\/|youtu.be\\/|embed\\/|shorts\\/|live\\/)[a-zA-Z0-9_-]{11}");
        Matcher fallbackMatcher = fallbackPattern.matcher(url);
        if (fallbackMatcher.find()) {
            return fallbackMatcher.group();
        }
        return null;
    }
}
