package com.timhore.studywell.wellbeing;

import com.timhore.studywell.security.CurrentUser;

import lombok.RequiredArgsConstructor;

import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class WellbeingTrendService {

    private final DailyWellbeingRepository repository;
    private final CurrentUser currentUser;

    public WellbeingTrendResponse getTrend() {

        List<DailyWellbeing> entries =
                repository.findByUserIdOrderByDateAsc(
                        currentUser.get().getId()
                );

        if (entries.isEmpty()) {

            return new WellbeingTrendResponse(
                    0.0,
                    0.0,
                    0.0,
                    "NO DATA"
            );
        }

        double today =
                entries.get(entries.size() - 1)
                        .getWellbeingScore();

        double average =
                entries.stream()
                        .mapToDouble(
                                DailyWellbeing::getWellbeingScore
                        )
                        .average()
                        .orElse(0);

        String trend =
                today >= average
                        ? "IMPROVING"
                        : "DECLINING";

        return new WellbeingTrendResponse(
                today,
                average,
                average,
                trend
        );
    }
}