package com.timhore.studywell.statistics;

import com.timhore.studywell.face.FaceMoodRepository;
import com.timhore.studywell.pomodoro.PomodoroRepository;
import com.timhore.studywell.task.TaskRepository;
import com.timhore.studywell.task.TaskStatus;
import com.timhore.studywell.wellbeing.WellbeingTrendResponse;
import com.timhore.studywell.wellbeing.WellbeingTrendService;


import lombok.RequiredArgsConstructor;

import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class DashboardService {

    private final TaskRepository taskRepository;

    private final FaceMoodRepository faceMoodRepository;

    private final PomodoroRepository pomodoroRepository;

    private final WellbeingTrendService trendService;

    public DashboardResponse getDashboard() {

        WellbeingTrendResponse trend =
                trendService.getTrend();

        return DashboardResponse.builder()
                .totalTasks(
                        taskRepository.count()
                )
                .completedTasks(
                        taskRepository.countByStatus(TaskStatus.COMPLETED)
                )

                .moodRecords(
                        faceMoodRepository.count()
                )
                .pomodoroSessions(
                        pomodoroRepository.count()
                )
                .wellbeingScore(
                        trend.getTodayScore()
                )
                .trend(
                        trend.getTrend()
                )
                .build();
    }
}