package com.timhore.studywell.wellbeing;

import org.springframework.stereotype.Component;

@Component
public class WellbeingIndexCalculator {

    public double calculate(

            double emotionScore,

            double productivityScore,

            double moodScore

    ) {

        return

                (
                        emotionScore * 0.4
                )

                        +

                (
                        productivityScore * 0.4
                )

                        +

                (
                        moodScore * 0.2
                );
    }
}