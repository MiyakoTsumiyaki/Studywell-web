package com.timhore.studywell.analytics;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class SessionAnalyticsResponse {

    private Long sessionId;

    private Double averageHappy;

    private Double averageSad;

    private Double averageAngry;

    private Double averageFearful;

    private Double averageNeutral;

    private Double focusScore;

    private Double stressScore;
}