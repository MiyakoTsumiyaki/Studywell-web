package com.timhore.studywell.face;

import com.timhore.studywell.pomodoro.PomodoroSession;

import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface FaceMoodRepository
        extends JpaRepository<FaceMood, Long> {

    List<FaceMood> findByPomodoroSession(
            PomodoroSession session
    );

    List<FaceMood> findByDetectedAtBetween(
            LocalDateTime start,
            LocalDateTime end
    );

    List<FaceMood> findByUserId(Long userId);

    Optional<FaceMood> findByIdAndUserId(Long id, Long userId);

    long countByUserId(Long userId);

    List<FaceMood> findByUserIdAndDetectedAtBetween(
        Long userId,
        LocalDateTime start,
        LocalDateTime end
        );
long countByUserIdAndDetectedAtBetween(
        Long userId, LocalDateTime start, LocalDateTime end);

Optional<FaceMood> findFirstByUserIdOrderByDetectedAtDesc(Long userId);
}