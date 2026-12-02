package com.timhore.studywell.wellbeing;

import org.springframework.stereotype.Component;

@Component
public class WellbeingScoreCalculator {

    public double calculateEmotionScore(
            double happy,
            double sad,
            double angry,
            double fearful,
            double neutral
    ) {

        double total = happy + sad + angry + fearful + neutral;

        if (total <= 0) {
            return 0;
        }

        double score =
                (happy * 100
                        + neutral * 65
                        + sad * 25
                        + fearful * 20
                        + angry * 15) / total;

        return Math.max(0, Math.min(100, score));
    }
}