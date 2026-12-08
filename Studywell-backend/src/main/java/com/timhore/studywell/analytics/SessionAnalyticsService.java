package com.timhore.studywell.analytics;

import com.timhore.studywell.face.FaceMood;
import com.timhore.studywell.face.FaceMoodRepository;

import com.timhore.studywell.pomodoro.PomodoroSession;

import lombok.RequiredArgsConstructor;

import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class SessionAnalyticsService {

    private final FaceMoodRepository repository;

    private final StressIndexCalculator stressCalculator;

    private final FocusIndexCalculator focusCalculator;

    public SessionAnalyticsResponse analyze(
            PomodoroSession session
    ) {

        List<FaceMood> moods =
                repository.findByPomodoroSession(
                        session
                );

        double avgHappy =
                moods.stream()
                        .mapToDouble(
                                m -> m.getHappyScore() == null
                                        ? 0
                                        : m.getHappyScore()
                        )
                        .average()
                        .orElse(0);

        double avgSad =
                moods.stream()
                        .mapToDouble(
                                m -> m.getSadScore() == null
                                        ? 0
                                        : m.getSadScore()
                        )
                        .average()
                        .orElse(0);

        double avgAngry =
                moods.stream()
                        .mapToDouble(
                                m -> m.getAngryScore() == null
                                        ? 0
                                        : m.getAngryScore()
                        )
                        .average()
                        .orElse(0);

        double avgFearful =
                moods.stream()
                        .mapToDouble(
                                m -> m.getFearfulScore() == null
                                        ? 0
                                        : m.getFearfulScore()
                        )
                        .average()
                        .orElse(0);

        double avgNeutral =
                moods.stream()
                        .mapToDouble(
                                m -> m.getNeutralScore() == null
                                        ? 0
                                        : m.getNeutralScore()
                        )
                        .average()
                        .orElse(0);

        return new SessionAnalyticsResponse(

                session.getId(),

                avgHappy,
                avgSad,
                avgAngry,
                avgFearful,
                avgNeutral,

                focusCalculator.calculate(
                        avgHappy,
                        avgNeutral,
                        avgSad
                ),

                stressCalculator.calculate(
                        avgSad,
                        avgAngry,
                        avgFearful,
                        avgHappy
                )
        );
    }
}