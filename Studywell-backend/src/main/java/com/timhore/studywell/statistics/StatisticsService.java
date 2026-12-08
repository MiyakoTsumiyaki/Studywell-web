package com.timhore.studywell.statistics;

import com.timhore.studywell.pomodoro.PomodoroRepository;
import com.timhore.studywell.task.TaskRepository;
import com.timhore.studywell.task.TaskStatus;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class StatisticsService {

    private final TaskRepository taskRepository;
    private final PomodoroRepository pomodoroRepository;

    public StatisticsResponse getStatistics() {

        long totalTasks = taskRepository.count();

        long completedTasks = taskRepository.countByStatus(TaskStatus.COMPLETED);

        long pendingTasks =
                totalTasks - completedTasks;

        double completionRate =
                totalTasks == 0
                        ? 0
                        : ((double) completedTasks / totalTasks) * 100;

        long totalPomodoroSessions =
                pomodoroRepository.count();

        return StatisticsResponse.builder()
                .totalTasks(totalTasks)
                .completedTasks(completedTasks)
                .pendingTasks(pendingTasks)
                .completionRate(completionRate)
                .totalPomodoroSessions(totalPomodoroSessions)
                .build();
    }
}