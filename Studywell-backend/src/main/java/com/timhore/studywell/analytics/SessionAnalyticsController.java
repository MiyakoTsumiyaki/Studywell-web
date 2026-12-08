package com.timhore.studywell.analytics;

import com.timhore.studywell.pomodoro.PomodoroService;
import com.timhore.studywell.pomodoro.PomodoroSession;

import lombok.RequiredArgsConstructor;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/session-analytics")
@RequiredArgsConstructor
public class SessionAnalyticsController {

    private final SessionAnalyticsService service;

    private final PomodoroService pomodoroService;

    @GetMapping("/{id}")
    public SessionAnalyticsResponse analyze(
            @PathVariable Long id
    ) {

        PomodoroSession session = pomodoroService.findById(id);

        return service.analyze(session);
    }
}