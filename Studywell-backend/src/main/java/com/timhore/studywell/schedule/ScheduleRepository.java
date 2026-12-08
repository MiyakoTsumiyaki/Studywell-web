package com.timhore.studywell.schedule;

import com.timhore.studywell.user.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface ScheduleRepository extends JpaRepository<Schedule, Long> {

    List<Schedule> findByUser(User user);

    List<Schedule> findByDate(LocalDate date);

    List<Schedule> findByUserId(Long userId);

    Optional<Schedule> findByIdAndUserId(Long id, Long userId);
}