package com.timhore.studywell.face;

public final class ScanIntervalPolicy {

    private ScanIntervalPolicy() {}

    public static int minutes(int timerMinutes, int sessionCount) {
        if (timerMinutes > 45 && sessionCount > 1) return 30;
        if (timerMinutes <= 45 && sessionCount <= 1) return 12;
        return 20; // mixed cases
    }
}