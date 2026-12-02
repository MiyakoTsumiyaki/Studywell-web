package com.timhore.studywell.tips;

import com.timhore.studywell.ai.AiClient;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.time.Instant;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Service
@RequiredArgsConstructor
public class TipService {

    private final AiClient aiClient;

    private final Map<String, CachedTip> cache = new ConcurrentHashMap<>();

    private record CachedTip(String tip, Instant at) {}

    private static final String SYSTEM = """
            You are a supportive study-wellbeing coach for students.
            Reply with 2 or 3 short, practical sentences.
            Do not give medical advice or diagnoses.
            If the student seems very distressed, gently suggest talking to someone they trust.
            """;

    public String generateTip(TipRequest request) {

    String mood = request.getMood() == null
            ? "UNKNOWN"
            : request.getMood().replaceAll("[^A-Za-z]", "");
    if (mood.length() > 20) {
        mood = mood.substring(0, 20);
    }

    String user = SecurityContextHolder.getContext().getAuthentication().getName();
    String key = user + ":" + mood;   // CHANGED: uses mood instead of request.getMood()

    CachedTip cached = cache.get(key);
    if (cached != null
            && cached.at().isAfter(Instant.now().minus(Duration.ofMinutes(10)))) {
        return cached.tip();
    }

    String prompt = "Mood: %s. Pending tasks: %d. Completed tasks today: %d. Focus minutes today: %d."
            .formatted(
                    mood,   // CHANGED: uses mood instead of request.getMood()
                    request.getPendingTasks(),
                    request.getCompletedTasks(),
                    request.getFocusMinutes());

    String tip = aiClient.complete(SYSTEM, prompt)
            .orElseGet(() -> fallbackTip(request));

    cache.put(key, new CachedTip(tip, Instant.now()));
    return tip;
}

    private String fallbackTip(TipRequest request) {

        if ("STRESSED".equalsIgnoreCase(request.getMood())) {
            return "You seem stressed. Try taking a 10 minute break and focus only on your highest priority task.";
        }

        if ("SAD".equalsIgnoreCase(request.getMood())) {
            return "Consider reducing workload today and splitting large assignments into smaller tasks.";
        }

        if (request.getPendingTasks() > 5) {
            return "You have many pending tasks. Prioritize by deadline and complete the most urgent tasks first.";
        }

        if (request.getFocusMinutes() < 30) {
            return "Your focus time is low today. Try completing at least one Pomodoro session.";
        }

        if ("HAPPY".equalsIgnoreCase(request.getMood())
                && request.getCompletedTasks() > 3) {
            return "Excellent progress today. Keep maintaining your study routine.";
        }

        return "Maintain a healthy study routine and remember to take breaks regularly.";
    }
}