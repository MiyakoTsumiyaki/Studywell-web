package com.timhore.studywell.face;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/scan-interval")
public class ScanIntervalController {

    @GetMapping
    public Map<String, Integer> interval(@RequestParam int timerMinutes,
                                         @RequestParam int sessions) {
        return Map.of("scanIntervalMinutes",
                ScanIntervalPolicy.minutes(timerMinutes, sessions));
    }
}