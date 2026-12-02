package com.timhore.studywell.task;

import com.timhore.studywell.security.CurrentUser;

import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
@RequiredArgsConstructor
public class TaskService {

    private final TaskRepository taskRepository;
    private final CurrentUser currentUser;

    public List<Task> findAll() {
        return taskRepository.findByUserId(currentUser.get().getId());
    }

    public Task findById(Long id) {
        return taskRepository.findByIdAndUserId(id, currentUser.get().getId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Task not found"));
    }

    public Task save(Task task) {
        task.setId(null);                    // never overwrite an existing task
        task.setUser(currentUser.get());     // owner always comes from the login
        return taskRepository.save(task);
    }

    public Task update(Long id, Task request) {

        Task task = findById(id);

        task.setTitle(request.getTitle());
        task.setDescription(request.getDescription());
        task.setPriority(request.getPriority());
        task.setStatus(request.getStatus());
        task.setDeadline(request.getDeadline());

        return taskRepository.save(task);
    }

    public void delete(Long id) {
        taskRepository.delete(findById(id));
    }
}