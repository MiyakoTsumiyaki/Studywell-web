package com.timhore.studywell.wellbeing;

import org.springframework.stereotype.Component;

@Component
public class WellbeingGradeCalculator {

    public String calculate(
            double score
    ) {

        if(score >= 90) {
            return "A";
        }

        if(score >= 80) {
            return "B";
        }

        if(score >= 70) {
            return "C";
        }

        if(score >= 60) {
            return "D";
        }

        return "E";
    }
}