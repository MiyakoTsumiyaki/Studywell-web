package com.timhore.studywell.face;

import lombok.RequiredArgsConstructor;

import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/face-moods")
@RequiredArgsConstructor
public class FaceMoodController {

    private final FaceMoodService service;

    @GetMapping
    public List<FaceMood> getAll() {

        return service.findAll();
    }

    @GetMapping("/{id}")
    public FaceMood getById(
            @PathVariable Long id
    ) {

        return service.findById(id);
    }

    @PostMapping
    public FaceMoodResponse create(
            @RequestBody FaceMoodRequest request)
      {

        FaceMood mood =
                service.save(request);

        return new FaceMoodResponse(                mood.getId(),
                "Face mood saved successfully"
        );
    }

    @DeleteMapping("/{id}")
    public void delete(
            @PathVariable Long id
    ) {

        service.delete(id);
    }
}