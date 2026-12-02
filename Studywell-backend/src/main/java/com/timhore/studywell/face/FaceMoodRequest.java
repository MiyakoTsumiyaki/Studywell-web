package com.timhore.studywell.face;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class FaceMoodRequest {

    private Double happyScore;

    private Double sadScore;

    private Double angryScore;

    private Double fearfulScore;

    private Double surprisedScore;

    private Double neutralScore;

    private Double confidence;

    private Long userId;

    private Long pomodoroSessionId;
}