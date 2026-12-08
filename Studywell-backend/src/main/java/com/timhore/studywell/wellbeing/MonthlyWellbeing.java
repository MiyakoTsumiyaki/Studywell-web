package com.timhore.studywell.wellbeing;

import com.timhore.studywell.user.User;

import jakarta.persistence.*;

import lombok.*;

@Entity
@Table(name = "monthly_wellbeing")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class MonthlyWellbeing {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Integer month;

    private Integer year;

    private Double averageWellbeingScore;

    private Double averageProductivityScore;

    private String wellbeingGrade;

    @ManyToOne
    @JoinColumn(name = "user_id")
    private User user;
}