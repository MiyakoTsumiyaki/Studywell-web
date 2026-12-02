package com.timhore.studywell.face;

import com.timhore.studywell.pomodoro.PomodoroSession;
import com.timhore.studywell.user.User;

import jakarta.persistence.*;
import com.fasterxml.jackson.annotation.JsonIgnore;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

@Entity
@Table(name = "face_moods")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class FaceMood {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Double happyScore;

    private Double sadScore;

    private Double angryScore;

    private Double fearfulScore;

    private Double surprisedScore;

    private Double neutralScore;

    private Double confidence;

    private LocalDateTime detectedAt;

    @JsonIgnore
    @ManyToOne
    @JoinColumn(name = "user_id")
    private User user;

    @ManyToOne
    @JoinColumn(name = "pomodoro_session_id")
    private PomodoroSession pomodoroSession;

    @PrePersist
    public void initialize() {
        detectedAt = LocalDateTime.now();
    }
}