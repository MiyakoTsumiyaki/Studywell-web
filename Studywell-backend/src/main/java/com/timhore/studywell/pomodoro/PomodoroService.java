package com.timhore.studywell.pomodoro;

import com.timhore.studywell.security.CurrentUser;

import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
@RequiredArgsConstructor
public class PomodoroService {

    private final PomodoroRepository repository;
    private final CurrentUser currentUser;

    public List<PomodoroSession> findAll() {
        return repository.findByUser(currentUser.get());
    }

    public PomodoroSession findById(Long id) {
        return repository.findByIdAndUserId(id, currentUser.get().getId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Pomodoro session not found"));
    }

    public PomodoroSession save(PomodoroSession session) {
        session.setId(null);
        session.setUser(currentUser.get());
        return repository.save(session);
    }

    public PomodoroSession update(Long id, PomodoroSession request) {

        PomodoroSession session = findById(id);

        session.setDurationMinutes(request.getDurationMinutes());
        session.setCompleted(request.getCompleted());
        session.setStartedAt(request.getStartedAt());
        session.setEndedAt(request.getEndedAt());

        return repository.save(session);
    }

    public void delete(Long id) {
        repository.delete(findById(id));
    }
}