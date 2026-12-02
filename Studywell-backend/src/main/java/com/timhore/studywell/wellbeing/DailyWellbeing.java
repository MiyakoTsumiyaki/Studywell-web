package com.timhore.studywell.wellbeing;

import com.timhore.studywell.user.User;

import jakarta.persistence.*;

import lombok.*;
import com.fasterxml.jackson.annotation.JsonIgnore;
import java.time.LocalDate;

@Entity
@Table(name = "daily_wellbeing")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DailyWellbeing {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private LocalDate date;

    private Double averageHappy;

    private Double averageSad;

    private Double averageAngry;

    private Double averageFearful;

    private Double averageNeutral;

    private Integer completedTasks;

    private Integer pendingTasks;

    private Integer pomodoroSessions;

    private Double wellbeingScore;

    @JsonIgnore
    @ManyToOne
    @JoinColumn(name = "user_id")
    private User user;
}