package com.timhore.studywell.pomodoro;

import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/pomodoro")
@RequiredArgsConstructor
public class PomodoroController {

    private final PomodoroService service;

    @GetMapping
    public List<PomodoroSession> getAll() {
        return service.findAll();
    }

    @GetMapping("/{id}")
    public PomodoroSession getById(
            @PathVariable Long id
    ) {
        return service.findById(id);
    }

    @PostMapping
    public PomodoroSession create(
            @RequestBody PomodoroSession session
    ) {
        return service.save(session);
    }

    @PutMapping("/{id}")
    public PomodoroSession update(
            @PathVariable Long id,
            @RequestBody PomodoroSession session
    ) {
        return service.update(id, session);
    }

    @DeleteMapping("/{id}")
    public void delete(
            @PathVariable Long id
    ) {
        service.delete(id);
    }
}