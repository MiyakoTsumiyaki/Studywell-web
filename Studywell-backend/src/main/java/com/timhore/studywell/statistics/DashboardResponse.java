package com.timhore.studywell.statistics;

import lombok.Builder;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@Builder
public class DashboardResponse {

    private long totalTasks;

    private long completedTasks;

    private long moodRecords;

    private long pomodoroSessions;

    private double wellbeingScore;

    private String trend;
}