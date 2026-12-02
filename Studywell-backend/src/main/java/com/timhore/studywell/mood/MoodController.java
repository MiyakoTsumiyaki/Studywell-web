package com.timhore.studywell.mood;

import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/moods")
@RequiredArgsConstructor
public class MoodController {

    private final MoodService service;

    @GetMapping
    public List<MoodEntry> getAll() {
        return service.findAll();
    }

    @GetMapping("/{id}")
    public MoodEntry getById(
            @PathVariable Long id
    ) {
        return service.findById(id);
    }

    @PostMapping
    public MoodEntry create(
            @RequestBody MoodEntry mood
    ) {
        return service.save(mood);
    }

    @PutMapping("/{id}")
    public MoodEntry update(
            @PathVariable Long id,
            @RequestBody MoodEntry mood
    ) {
        return service.update(id, mood);
    }

    @DeleteMapping("/{id}")
    public void delete(
            @PathVariable Long id
    ) {
        service.delete(id);
    }
}