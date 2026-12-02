package com.timhore.studywell.wellbeing;

import com.timhore.studywell.mood.MoodType;

import org.springframework.stereotype.Component;

@Component
public class MoodScoreCalculator {

    public int calculate(
            MoodType mood
    ) {

        return switch (mood) {

            case EXCELLENT -> 100;

            case HAPPY -> 80;

            case NEUTRAL -> 60;

            case STRESSED -> 40;

            case SAD -> 20;
        };
    }
}