package com.timhore.studywell.ai;

import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.MediaType;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

import java.util.List;
import java.util.Map;
import java.util.Optional;

@Component
@Slf4j
public class AiClient {

    private final RestClient restClient;
    private final String model;
    private final boolean enabled;

    public AiClient(@Value("${ai.base-url:}") String baseUrl,
                    @Value("${ai.api-key:}") String apiKey,
                    @Value("${ai.model:}") String model) {

        this.enabled = !baseUrl.isBlank() && !apiKey.isBlank() && !model.isBlank();
        this.model = model;

        SimpleClientHttpRequestFactory factory = new SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(3000);
        factory.setReadTimeout(8000);

        this.restClient = RestClient.builder()
                .baseUrl(baseUrl)
                .requestFactory(factory)
                .defaultHeader("Authorization", "Bearer " + apiKey)
                .build();
    }

    @SuppressWarnings("unchecked")
    public Optional<String> complete(String system, String user) {
        if (!enabled) {
            return Optional.empty();
        }
        try {
            Map<String, Object> body = Map.of(
                    "model", model,
                    "max_tokens", 200,
                    "messages", List.of(
                            Map.of("role", "system", "content", system),
                            Map.of("role", "user", "content", user)));

            Map<String, Object> res = restClient.post()
                    .uri("/chat/completions")
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(body)
                    .retrieve()
                    .body(new ParameterizedTypeReference<Map<String, Object>>() {});

            if (res == null) {
                return Optional.empty();
            }

            List<Map<String, Object>> choices = (List<Map<String, Object>>) res.get("choices");
            if (choices == null || choices.isEmpty()) {
                return Optional.empty();
            }

            Map<String, Object> message = (Map<String, Object>) choices.get(0).get("message");
            if (message == null || message.get("content") == null) {
                return Optional.empty();
            }

            String text = message.get("content").toString().trim();
            return text.isEmpty() ? Optional.empty() : Optional.of(text);

        } catch (Exception e) {
            log.warn("AI call failed: {}", e.getMessage());
            return Optional.empty();
        }
    }
}