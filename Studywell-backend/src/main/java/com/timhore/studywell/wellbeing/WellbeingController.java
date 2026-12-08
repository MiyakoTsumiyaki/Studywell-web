package com.timhore.studywell.wellbeing;

import lombok.RequiredArgsConstructor;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/wellbeing")
@RequiredArgsConstructor
public class WellbeingController {

    private final DailyWellbeingService service;

    @GetMapping("/daily")
    public DailyWellbeing getTodaySummary() {

        return service.generateDailySummary();
    }
}