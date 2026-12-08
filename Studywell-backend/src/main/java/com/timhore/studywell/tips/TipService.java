package com.timhore.studywell.tips;

import com.timhore.studywell.ai.AiClient;
import com.timhore.studywell.face.FaceMood;
import com.timhore.studywell.face.FaceMoodRepository;
import com.timhore.studywell.pomodoro.PomodoroRepository;
import com.timhore.studywell.security.CurrentUser;
import com.timhore.studywell.task.Task;
import com.timhore.studywell.task.TaskRepository;
import com.timhore.studywell.task.TaskStatus;
import com.timhore.studywell.user.User;
import com.timhore.studywell.wellbeing.DailyWellbeing;
import com.timhore.studywell.wellbeing.DailyWellbeingService;
import com.timhore.studywell.wellbeing.WellbeingTrendResponse;
import com.timhore.studywell.wellbeing.WellbeingTrendService;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

import org.springframework.stereotype.Service;

import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.concurrent.ConcurrentHashMap;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class TipService {

    private final AiClient aiClient;
    private final CurrentUser currentUser;
    private final FaceMoodRepository faceMoodRepository;
    private final TaskRepository taskRepository;
    private final PomodoroRepository pomodoroRepository;
    private final DailyWellbeingService dailyWellbeingService;
    private final WellbeingTrendService trendService;

    private final Map<String, CachedTip> cache = new ConcurrentHashMap<>();

    private record CachedTip(String tip, Instant at) {}

    private static final String SYSTEM = """
            You are a warm, practical study-wellbeing coach for a student.
            You receive a short summary of the student's mood scans, wellbeing score, tasks and focus time.
            Base your advice on that data: refer to the mood pattern and, when relevant, the nearest deadline.
            Reply with 2 or 3 short, concrete sentences. Do not just repeat the numbers.
            Do not give medical advice or diagnoses.
            If the student is calm or okay, help them use that state well: suggest starting the nearest deadline, one focused session, or a small first step.
            If the student is stressed or sad, be gentle: suggest a short break, one small step, and talking to someone they trust if things feel heavy.
            If the student seems very distressed, gently suggest talking to someone they trust.
            """;

    public String generateTip(TipRequest request) {

        User user = currentUser.get();
        boolean indonesian = "id".equalsIgnoreCase(request.getLanguage());

        LocalDate today = LocalDate.now();
        LocalDateTime now = LocalDateTime.now();
        LocalDateTime startOfToday = today.atStartOfDay();

        // ---- mood scans: today and the last 7 days ----
        List<FaceMood> week = faceMoodRepository.findByUserIdAndDetectedAtBetween(
                user.getId(), now.minusDays(7), now.plusMinutes(1));

        List<FaceMood> todayScans = week.stream()
                .filter(m -> m.getDetectedAt() != null
                        && !m.getDetectedAt().isBefore(startOfToday))
                .toList();

        Map<String, Long> weekCounts = countLabels(week);
        Map<String, Long> todayCounts = countLabels(todayScans);

        String latest = week.stream()
                .filter(m -> m.getDetectedAt() != null)
                .max(Comparator.comparing(FaceMood::getDetectedAt))
                .map(MoodLabel::of)
                .orElse("NONE");

        String dominant = !todayCounts.isEmpty()
                ? todayCounts.keySet().iterator().next()
                : (!weekCounts.isEmpty() ? weekCounts.keySet().iterator().next() : "NONE");

        // ---- wellbeing score and trend ----
        Double scoreToday = null;

        if (!todayScans.isEmpty()) {
            DailyWellbeing daily = dailyWellbeingService.generateDailySummary();
            scoreToday = daily.getWellbeingScore();
        }

        WellbeingTrendResponse trendData = trendService.getTrend();

        // ---- tasks ----
        List<Task> pending = taskRepository.findByUserId(user.getId()).stream()
                .filter(task -> task.getStatus() != TaskStatus.COMPLETED)
                .toList();

        long overdue = pending.stream()
                .filter(task -> task.getDeadline() != null
                        && task.getDeadline().isBefore(today))
                .count();

        List<Task> upcoming = pending.stream()
                .filter(task -> task.getDeadline() != null
                        && !task.getDeadline().isBefore(today))
                .sorted(Comparator.comparing(Task::getDeadline))
                .limit(3)
                .toList();

        Task next = upcoming.isEmpty() ? null : upcoming.get(0);

        // ---- focus time today ----
        int focusToday = pomodoroRepository.findByUser(user).stream()
                .filter(s -> s.getStartedAt() != null
                        && s.getStartedAt().toLocalDate().equals(today))
                .mapToInt(s -> s.getDurationMinutes() == null ? 0 : s.getDurationMinutes())
                .sum();

        // ---- the summary the AI reads ----
        StringBuilder summary = new StringBuilder();

        summary.append("Mood scans today: ")
                .append(describe(todayCounts, todayScans.size())).append(". ");
        summary.append("Mood scans in the last 7 days: ")
                .append(describe(weekCounts, week.size())).append(". ");
        summary.append("Latest mood: ").append(latest).append(". ");

        if (scoreToday != null) {
            summary.append("Wellbeing score today: ")
                    .append(Math.round(scoreToday)).append("/100 (trend: ")
                    .append(trendData.getTrend()).append("). ");
        }

        summary.append("Pending tasks: ").append(pending.size());

        if (overdue > 0) {
            summary.append(" (").append(overdue).append(" overdue)");
        }

        summary.append(". ");

        if (!upcoming.isEmpty()) {
            summary.append("Next deadlines: ")
                    .append(upcoming.stream()
                            .map(task -> "\"" + clean(task.getTitle()) + "\" due " + task.getDeadline())
                            .collect(Collectors.joining("; ")))
                    .append(". ");
        }

        summary.append("Focus time today: ").append(focusToday).append(" minutes. ");
        summary.append("Reply in ").append(indonesian ? "Indonesian" : "English").append(".");

        // ---- the same summary means the same tip, for 10 minutes ----
        String key = user.getId() + ":" + summary.toString().hashCode();

        CachedTip cached = cache.get(key);

        if (cached != null
                && cached.at().isAfter(Instant.now().minus(Duration.ofMinutes(10)))) {
            return cached.tip();
        }

        Optional<String> aiTip = aiClient.complete(SYSTEM, summary.toString());

       String tip = aiTip.orElseGet(() ->
                fallbackTip(indonesian, dominant, pending.size(), overdue, focusToday, next));

        log.info("Tip source: {} (dominant mood: {})",
                aiTip.isPresent() ? "AI" : "fallback", dominant);

        cache.put(key, new CachedTip(tip, Instant.now()));

        return tip;
    }

    // mood name -> number of scans, most frequent first
    private Map<String, Long> countLabels(List<FaceMood> moods) {
        return moods.stream()
                .collect(Collectors.groupingBy(MoodLabel::of, Collectors.counting()))
                .entrySet().stream()
                .sorted(Map.Entry.<String, Long>comparingByValue().reversed())
                .collect(Collectors.toMap(
                        Map.Entry::getKey,
                        Map.Entry::getValue,
                        (a, b) -> a,
                        LinkedHashMap::new));
    }

    private String describe(Map<String, Long> counts, int total) {
        if (total == 0) {
            return "none";
        }

        String parts = counts.entrySet().stream()
                .map(e -> e.getKey().toLowerCase() + " " + e.getValue())
                .collect(Collectors.joining(", "));

        return total + " (" + parts + ")";
    }

    // task titles are typed by the user, so keep them short and on one line
    private String clean(String text) {
        if (text == null) {
            return "";
        }

        String oneLine = text.replaceAll("[\\r\\n]+", " ").trim();

        return oneLine.length() > 60 ? oneLine.substring(0, 60) : oneLine;
    }

    // used when the AI is off or fails: rules based on the same statistics
        private String fallbackTip(boolean id, String dominant, int pendingCount,
                               long overdue, int focusToday, Task next) {

        String title = next == null ? null : clean(next.getTitle());
        String due = next == null ? null : String.valueOf(next.getDeadline());

        if ("NONE".equals(dominant)) {
            return id
                    ? "Lakukan pemindaian mood di halaman Mood Tracker agar saran bisa disesuaikan denganmu."
                    : "Do a mood scan on the Mood Tracker page so your tips can be tailored to you.";
        }

        if ("STRESSED".equals(dominant)) {
            return pendingCount > 5
                    ? (id ? "Kamu tampak stres dan tugasmu cukup banyak. Istirahat 10 menit, lalu kerjakan hanya satu tugas yang paling mendesak."
                          : "You seem stressed and have a lot to do. Take a 10 minute break, then work on just your most urgent task.")
                    : (id ? "Kamu tampak stres. Coba istirahat 10 menit dan fokus pada satu tugas yang paling penting."
                          : "You seem stressed. Try a 10 minute break and focus only on your highest priority task.");
        }

        if ("SAD".equals(dominant)) {
            return id
                    ? "Suasana hatimu sedang kurang baik. Kurangi beban hari ini, pecah tugas besar menjadi langkah kecil, dan bicaralah dengan seseorang yang kamu percaya."
                    : "Your mood seems low. Lighten today's workload, split big tasks into small steps, and consider talking to someone you trust.";
        }

        if (overdue > 0) {
            return id
                    ? "Ada tugas yang sudah lewat tenggat. Mulailah dari yang paling lama tertunda, 25 menit saja dulu."
                    : "Some tasks are overdue. Start with the oldest one, just 25 minutes for now.";
        }

        if ("CALM".equals(dominant)) {
            return title != null
                    ? (id ? "Kamu tenang, saat yang pas untuk mengerjakan \"" + title + "\" (tenggat " + due + "). Mulai satu sesi fokus 25 menit sekarang."
                          : "You're calm, a good moment to work on \"" + title + "\" (due " + due + "). Start one 25 minute focus session now.")
                    : (id ? "Kamu tenang dan siap. Pilih satu tugas penting dan mulai satu sesi fokus 25 menit."
                          : "You're calm and ready. Pick one important task and start a 25 minute focus session.");
        }

        if ("OKAY".equals(dominant)) {
            return title != null
                    ? (id ? "Suasana hatimu biasa saja. Mulai dari langkah kecil: kerjakan \"" + title + "\" selama 10 menit saja, dan semangatmu biasanya ikut naik."
                          : "You're feeling okay. Start small: spend just 10 minutes on \"" + title + "\", and your energy usually follows.")
                    : (id ? "Suasana hatimu biasa saja. Pilih tugas paling ringan dan kerjakan 10 menit untuk memulai."
                          : "You're feeling okay. Pick the lightest task and spend 10 minutes on it to get going.");
        }

        if ("HAPPY".equals(dominant)) {
            return title != null
                    ? (id ? "Suasana hatimu sedang baik, waktu yang pas untuk mengerjakan hal yang menantang seperti \"" + title + "\"."
                          : "You're in a good mood, a great time to tackle something challenging like \"" + title + "\".")
                    : (id ? "Suasana hatimu sedang baik, waktu yang pas untuk mengerjakan sesuatu yang menantang."
                          : "You're in a good mood, a great time to tackle something challenging.");
        }

        if (pendingCount > 5) {
            return id
                    ? "Tugasmu menumpuk. Urutkan berdasarkan tenggat dan selesaikan yang paling mendesak lebih dulu."
                    : "You have many pending tasks. Prioritize by deadline and complete the most urgent ones first.";
        }

        return id
                ? "Pertahankan ritme belajar dan ambil jeda singkat secara teratur."
                : "Keep a regular study rhythm and take short breaks.";
    }
}