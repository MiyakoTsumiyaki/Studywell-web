package com.timhore.studywell.wellbeing;

import com.timhore.studywell.user.User;

import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface DailyWellbeingRepository
        extends JpaRepository<DailyWellbeing, Long> {

    Optional<DailyWellbeing> findByUserAndDate(
            User user,
            LocalDate date
    );

    List<DailyWellbeing> findByDateBetween(
            LocalDate start,
            LocalDate end
    );

    List<DailyWellbeing> findByUserIdOrderByDateAsc(Long userId);

    List<DailyWellbeing> findByUserIdAndDateBetween(
        Long userId,
        LocalDate start,
        LocalDate end
);
}