package com.timhore.studywell.wellbeing;

import lombok.RequiredArgsConstructor;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/monthly-wellbeing")
@RequiredArgsConstructor
public class MonthlyWellbeingController {

    private final MonthlyWellbeingService service;

    @GetMapping
    public Map<String, Object> getMonthlySummary() {

        double score =
                service.calculateMonthlyAverage();

        String grade =
                service.calculateGrade(
                        score
                );

        Map<String, Object> result =
                new HashMap<>();

        result.put(
                "monthlyScore",
                score
        );

        result.put(
                "grade",
                grade
        );

        return result;
    }
}