package com.timhore.studywell.wellbeing;

import com.timhore.studywell.security.CurrentUser;

import lombok.RequiredArgsConstructor;

import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.YearMonth;
import java.util.List;

@Service
@RequiredArgsConstructor
public class MonthlyWellbeingService {

    private final DailyWellbeingRepository dailyRepository;
    private final CurrentUser currentUser;

    public double calculateMonthlyAverage() {

        YearMonth month = YearMonth.now();
        LocalDate start = month.atDay(1);
        LocalDate end = month.atEndOfMonth();

        List<DailyWellbeing> entries =
                dailyRepository.findByUserIdAndDateBetween(
                        currentUser.get().getId(), start, end);

        return entries.stream()
                .mapToDouble(DailyWellbeing::getWellbeingScore)
                .average()
                .orElse(0);
    }

    public String calculateGrade(double score) {

        if (score >= 80) {
            return "A";
        }

        if (score >= 70) {
            return "B";
        }

        if (score >= 60) {
            return "C";
        }

        if (score >= 50) {
            return "D";
        }

        return "E";
    }
}