package com.timhore.studywell.face;

import com.timhore.studywell.pomodoro.PomodoroRepository;
import com.timhore.studywell.pomodoro.PomodoroSession;
import com.timhore.studywell.security.CurrentUser;
import com.timhore.studywell.user.User;

import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
@RequiredArgsConstructor
public class FaceMoodService {

    private final FaceMoodRepository repository;
    private final PomodoroRepository pomodoroRepository;
    private final CurrentUser currentUser;

    public List<FaceMood> findAll() {
        return repository.findByUserId(currentUser.get().getId());
    }

    public FaceMood findById(Long id) {
        return repository.findByIdAndUserId(id, currentUser.get().getId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Face mood not found"));
    }

    public FaceMood save(FaceMoodRequest request) {

        User user = currentUser.get();

        PomodoroSession session =
                pomodoroRepository.findByIdAndUserId(
                                request.getPomodoroSessionId(),
                                user.getId())
                        .orElseThrow(() -> new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Pomodoro session not found"));

        FaceMood mood = FaceMood.builder()
                .happyScore(request.getHappyScore())
                .sadScore(request.getSadScore())
                .angryScore(request.getAngryScore())
                .fearfulScore(request.getFearfulScore())
                .surprisedScore(request.getSurprisedScore())
                .neutralScore(request.getNeutralScore())
                .confidence(request.getConfidence())
                .user(user)
                .pomodoroSession(session)
                .build();

        return repository.save(mood);
    }

    public void delete(Long id) {
        repository.delete(findById(id));
    }
}