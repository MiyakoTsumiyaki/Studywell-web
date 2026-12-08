package com.timhore.studywell.wellbeing;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class WellbeingTrendResponse {

    private Double todayScore;

    private Double weeklyAverage;

    private Double monthlyAverage;

    private String trend;
}