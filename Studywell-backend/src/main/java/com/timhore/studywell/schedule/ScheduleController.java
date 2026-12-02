package com.timhore.studywell.schedule;

import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/schedules")
@RequiredArgsConstructor
public class ScheduleController {

    private final ScheduleService service;

    @GetMapping
    public List<Schedule> getAll() {
        return service.findAll();
    }

    @GetMapping("/{id}")
    public Schedule getById(
            @PathVariable Long id
    ) {
        return service.findById(id);
    }

    @PostMapping
    public Schedule create(
            @RequestBody Schedule schedule
    ) {
        return service.save(schedule);
    }

    @PutMapping("/{id}")
    public Schedule update(
            @PathVariable Long id,
            @RequestBody Schedule schedule
    ) {
        return service.update(id, schedule);
    }

    @DeleteMapping("/{id}")
    public void delete(
            @PathVariable Long id
    ) {
        service.delete(id);
    }
}