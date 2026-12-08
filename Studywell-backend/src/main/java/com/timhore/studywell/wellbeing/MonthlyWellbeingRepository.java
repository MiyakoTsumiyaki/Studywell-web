package com.timhore.studywell.wellbeing;

import com.timhore.studywell.user.User;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface MonthlyWellbeingRepository
        extends JpaRepository<MonthlyWellbeing, Long> {

    Optional<MonthlyWellbeing>
    findByUserAndMonthAndYear(
            User user,
            Integer month,
            Integer year
    );
}