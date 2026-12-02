package com.timhore.studywell.wellbeing;

import com.timhore.studywell.face.FaceMood;
import com.timhore.studywell.face.FaceMoodRepository;
import com.timhore.studywell.security.CurrentUser;
import com.timhore.studywell.user.User;

import lombok.RequiredArgsConstructor;

import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.function.Function;

@Service
@RequiredArgsConstructor
public class DailyWellbeingService {

    private final FaceMoodRepository faceMoodRepository;
    private final DailyWellbeingRepository dailyRepository;
    private final WellbeingScoreCalculator scoreCalculator;
    private final CurrentUser currentUser;

    public DailyWellbeing generateDailySummary() {

        User user = currentUser.get();

        LocalDate today = LocalDate.now();
        LocalDateTime start = today.atStartOfDay();
        LocalDateTime end = today.plusDays(1).atStartOfDay();

        List<FaceMood> moods =
                faceMoodRepository.findByUserIdAndDetectedAtBetween(
                        user.getId(), start, end);

        double avgHappy = average(moods, FaceMood::getHappyScore);
        double avgSad = average(moods, FaceMood::getSadScore);
        double avgAngry = average(moods, FaceMood::getAngryScore);
        double avgFearful = average(moods, FaceMood::getFearfulScore);
        double avgNeutral = average(moods, FaceMood::getNeutralScore);

        double wellbeingScore =
                scoreCalculator.calculateEmotionScore(
                        avgHappy,
                        avgSad,
                        avgAngry,
                        avgFearful,
                        avgNeutral
                );

        DailyWellbeing summary =
                dailyRepository.findByUserAndDate(user, today)
                        .orElseGet(DailyWellbeing::new);

        summary.setDate(today);
        summary.setAverageHappy(avgHappy);
        summary.setAverageSad(avgSad);
        summary.setAverageAngry(avgAngry);
        summary.setAverageFearful(avgFearful);
        summary.setAverageNeutral(avgNeutral);
        summary.setWellbeingScore(wellbeingScore);
        summary.setUser(user);

        if (moods.isEmpty()) {
            return summary;   // nothing scanned today, don't store an empty day
        }

        return dailyRepository.save(summary);
    }

    private double average(List<FaceMood> moods,
                           Function<FaceMood, Double> field) {
        return moods.stream()
                .mapToDouble(m -> field.apply(m) == null ? 0.0 : field.apply(m))
                .average()
                .orElse(0.0);
    }
}