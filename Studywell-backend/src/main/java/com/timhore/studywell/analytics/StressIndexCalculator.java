package com.timhore.studywell.analytics;

import org.springframework.stereotype.Component;

@Component
public class StressIndexCalculator {

    public double calculate(
            double sad,
            double angry,
            double fearful,
            double happy
    ) {

        double rest = Math.max(0, 1 - happy - sad - angry - fearful);

        double score =
                sad * 60
                        + angry * 80
                        + fearful * 100
                        + rest * 15;

        return Math.max(0, Math.min(100, score));
    }
}