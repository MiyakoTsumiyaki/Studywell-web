package com.timhore.studywell.schedule;

import com.timhore.studywell.security.CurrentUser;

import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ScheduleService {

    private final ScheduleRepository repository;
    private final CurrentUser currentUser;

    public List<Schedule> findAll() {
        return repository.findByUserId(currentUser.get().getId());
    }

    public Schedule findById(Long id) {
        return repository.findByIdAndUserId(id, currentUser.get().getId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Schedule not found"));
    }

    public Schedule save(Schedule schedule) {
        schedule.setId(null);
        schedule.setUser(currentUser.get());
        return repository.save(schedule);
    }

    public Schedule update(Long id, Schedule request) {

        Schedule schedule = findById(id);

        schedule.setTitle(request.getTitle());
        schedule.setDescription(request.getDescription());
        schedule.setDate(request.getDate());
        schedule.setStartTime(request.getStartTime());
        schedule.setEndTime(request.getEndTime());

        return repository.save(schedule);
    }

    public void delete(Long id) {
        repository.delete(findById(id));
    }
}