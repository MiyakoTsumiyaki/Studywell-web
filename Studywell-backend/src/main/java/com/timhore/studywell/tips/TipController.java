package com.timhore.studywell.tips;

import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/tips")
@RequiredArgsConstructor
public class TipController {

    private final TipService tipService;

    @PostMapping
    public TipResponse generateTip(
            @RequestBody TipRequest request
    ) {

        return TipResponse.builder()
                .recommendation(
                        tipService.generateTip(request)
                )
                .build();
    }
}