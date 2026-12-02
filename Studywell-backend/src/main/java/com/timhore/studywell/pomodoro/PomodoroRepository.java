package com.timhore.studywell.pomodoro;

import com.timhore.studywell.user.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface PomodoroRepository extends JpaRepository<PomodoroSession, Long> {

    List<PomodoroSession> findByUser(User user);

    Optional<PomodoroSession> findByIdAndUserId(Long id, Long userId);

    long countByUserId(Long userId);
}