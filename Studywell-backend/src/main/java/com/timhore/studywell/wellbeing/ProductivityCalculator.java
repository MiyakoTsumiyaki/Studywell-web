package com.timhore.studywell.wellbeing;

import org.springframework.stereotype.Component;

@Component
public class ProductivityCalculator {

    public double calculate(

            int completedTasks,

            int pendingTasks,

            int pomodoroSessions

    ) {

        double taskScore = 0;

        int totalTasks =
                completedTasks +
                        pendingTasks;

        if(totalTasks > 0) {

            taskScore =
                    (
                            (double) completedTasks
                                    /
                                    totalTasks
                    ) * 70;
        }

        double pomodoroScore =
                Math.min(
                        pomodoroSessions * 6,
                        30
                );

        return taskScore +
                pomodoroScore;
    }
}