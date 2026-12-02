package com.timhore.studywell.statistics;

import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class StatisticsResponse {

    private long totalTasks;

    private long completedTasks;

    private long pendingTasks;

    private double completionRate;

    private long totalPomodoroSessions;
}
