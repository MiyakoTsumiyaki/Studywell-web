package com.timhore.studywell.tips;

import com.timhore.studywell.face.FaceMood;

final class MoodLabel {

    // Keep these numbers the same as in services/face-scan.ts
    private static final double NEUTRAL_WEIGHT = 0.6;
    private static final double SAD_BOOST = 1.8;
    private static final double STRESS_BOOST = 2.5;

    private MoodLabel() {}

    static String of(FaceMood m) {
        double happy = n(m.getHappyScore());
        double neutral = n(m.getNeutralScore());
        double surprised = n(m.getSurprisedScore());
        double sad = n(m.getSadScore());
        double angry = n(m.getAngryScore());
        double fearful = n(m.getFearfulScore());

        double confusion = Math.min(surprised, angry + sad + fearful);

        String[] names = {"HAPPY", "CALM", "OKAY", "SAD", "STRESSED"};
        double[] values = {
                happy,
                neutral * NEUTRAL_WEIGHT,
                surprised - confusion,
                sad * SAD_BOOST,
                (angry + fearful + confusion) * STRESS_BOOST
        };

        int best = 0;

        for (int i = 1; i < values.length; i++) {
            if (values[i] > values[best]) {
                best = i;
            }
        }

        return names[best];
    }

    private static double n(Double value) {
        return value == null ? 0.0 : value;
    }
}