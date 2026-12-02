package com.timhore.studywell.mood;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class MoodService {

    private final MoodRepository repository;

    public List<MoodEntry> findAll() {
        return repository.findAll();
    }

    public MoodEntry findById(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new RuntimeException("Mood entry not found"));
    }

    public MoodEntry save(MoodEntry mood) {
        return repository.save(mood);
    }

    public MoodEntry update(Long id, MoodEntry request) {

        MoodEntry mood = findById(id);

        mood.setMood(request.getMood());
        mood.setNote(request.getNote());

        return repository.save(mood);
    }

    public void delete(Long id) {
        repository.deleteById(id);
    }
}