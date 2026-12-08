package com.timhore.studywell.analytics;

import org.springframework.stereotype.Component;

@Component
public class FocusIndexCalculator {

    public double calculate(
            double happy,
            double neutral,
            double sad
    ) {

        double score =
                neutral * 90
                        + happy * 70
                        + sad * 30;

        return Math.max(0, Math.min(100, score));
    }
}