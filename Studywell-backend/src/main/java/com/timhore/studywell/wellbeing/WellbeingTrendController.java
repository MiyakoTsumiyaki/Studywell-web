package com.timhore.studywell.wellbeing;

import lombok.RequiredArgsConstructor;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/trends")
@RequiredArgsConstructor
public class WellbeingTrendController {

    private final WellbeingTrendService service;

    @GetMapping
    public WellbeingTrendResponse getTrend() {

        return service.getTrend();
    }
}