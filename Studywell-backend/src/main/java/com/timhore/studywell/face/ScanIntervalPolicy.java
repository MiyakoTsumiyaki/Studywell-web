package com.timhore.studywell.face;

public final class ScanIntervalPolicy {

    private ScanIntervalPolicy() {}

    public static int minutes(int timerMinutes, int sessionCount) {
        if (timerMinutes > 45 && sessionCount > 1) return 10;
        if (timerMinutes <= 45 && sessionCount <= 1) return 5;
        return 20; // mixed cases
    }
}