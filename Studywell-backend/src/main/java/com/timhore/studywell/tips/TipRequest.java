package com.timhore.studywell.tips;

import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class TipRequest {

    private String mood;

    private int pendingTasks;

    private int completedTasks;

    private int focusMinutes;

    private String language;
}