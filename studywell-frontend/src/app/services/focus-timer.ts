import { Injectable } from '@angular/core';
import { Api } from './api';
import { FaceScan } from './face-scan';
import { localDate, localDateTime } from '../utils/dates';

export type Phase = 'focus' | 'break';

@Injectable({
  providedIn: 'root',
})
export class FocusTimer {

  // the plan
  sessionMinutes = 25;
  breakMinutes = 5;
  totalSessions = 1;

  // where we are in the plan
  phase: Phase = 'focus';
  currentSession = 1;
  remainingSeconds = 25 * 60;
  isRunning = false;
  notice = '';

  faceScanEnabled = false;

  // today's numbers, loaded from the backend
  sessionsToday = 0;
  minutesToday = 0;
  streak = 0;

  private endsAt = 0;
  private ticker: ReturnType<typeof setInterval> | null = null;

  private sessionActive = false;
  private sessionId: number | null = null;
  private sessionStartedAt = '';
  private sessionPlannedSeconds = 0;
  private sessionToken = 0;

  constructor(
    private api: Api,
    private faceScan: FaceScan
  ) {
    try {
      const saved = localStorage.getItem('studywell-plan');

      if (saved) {
        const plan = JSON.parse(saved);

        this.sessionMinutes = this.clamp(plan.sessionMinutes, 1, 180, 25);
        this.breakMinutes = this.clamp(plan.breakMinutes, 1, 60, 5);
        this.totalSessions = this.clamp(plan.totalSessions, 1, 8, 1);
      }
    } catch { }

    this.faceScanEnabled = localStorage.getItem('studywell-scan-enabled') === 'true';
    this.remainingSeconds = this.sessionMinutes * 60;
  }

  // ---- what the screens show ----

  // 'Focus' or 'Break' (the dashboard uses this)
  get mode(): string {
    return this.phase === 'focus' ? 'Focus' : 'Break';
  }

  get formattedTime(): string {
    const minutes = Math.floor(this.remainingSeconds / 60);
    const seconds = this.remainingSeconds % 60;

    return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  }

  get progressPercent(): number {
    const total = (this.phase === 'focus' ? this.sessionMinutes : this.breakMinutes) * 60;

    return total <= 0 ? 0 : (this.remainingSeconds / total) * 100;
  }

  get sessionLabel(): string {
    return `Session ${this.currentSession} of ${this.totalSessions}`;
  }

  get planSummary(): string {
    return this.totalSessions === 1
      ? `1 focus session of ${this.sessionMinutes} minutes.`
      : `${this.totalSessions} sessions of ${this.sessionMinutes} minutes, with ${this.breakMinutes} minute breaks between them.`;
  }

  get formattedMinutesToday(): string {
    const hours = Math.floor(this.minutesToday / 60);

    return `${hours}h ${this.minutesToday % 60}m`;
  }

  get scanStatus(): string {
    return this.faceScan.lastStatus;
  }

  // ---- what the buttons do ----

  setPlan(part: 'sessionMinutes' | 'breakMinutes' | 'totalSessions', value: string): void {
    if (this.isRunning) {
      return;
    }

    if (part === 'sessionMinutes') {
      this.sessionMinutes = this.clamp(value, 1, 180, this.sessionMinutes);
    } else if (part === 'breakMinutes') {
      this.breakMinutes = this.clamp(value, 1, 60, this.breakMinutes);
    } else {
      this.totalSessions = this.clamp(value, 1, 8, this.totalSessions);
    }

    localStorage.setItem('studywell-plan', JSON.stringify({
      sessionMinutes: this.sessionMinutes,
      breakMinutes: this.breakMinutes,
      totalSessions: this.totalSessions
    }));

    this.resetPlan();
  }

  toggle(): void {
    if (this.isRunning) {
      this.pause();
      return;
    }

    if (this.remainingSeconds <= 0) {
      return;
    }

    this.notice = '';
    this.startRunning();
  }

  pause(): void {
    if (this.isRunning) {
      this.remainingSeconds = Math.max(
        0,
        Math.ceil((this.endsAt - Date.now()) / 1000)
      );
    }

    this.stopTicker();
  }

  reset(): void {
    this.resetPlan();
  }

  setScan(enabled: boolean): void {
    this.faceScanEnabled = enabled;
    localStorage.setItem('studywell-scan-enabled', String(enabled));

    if (!enabled) {
      this.faceScan.stopScanning();
    } else if (this.isRunning && this.phase === 'focus' && this.sessionId !== null) {
      this.beginScanning(this.sessionId);
    }
  }

  // Call this when the user logs out.
  stopAll(): void {
    this.resetPlan();

    this.sessionsToday = 0;
    this.minutesToday = 0;
    this.streak = 0;
  }

  // ---- today's numbers from the backend ----

  loadStats(): void {
    this.api.get<any[]>('pomodoro').subscribe({
      next: list => {
        const today = localDate();

        const completed = list.filter(s => s.completed && s.startedAt);

        const finishedToday = list.filter(
          s => s.endedAt && String(s.startedAt).startsWith(today)
        );

        this.sessionsToday = completed.filter(
          s => String(s.startedAt).startsWith(today)
        ).length;

        this.minutesToday = finishedToday.reduce(
          (sum, s) => sum + (s.durationMinutes ?? 0),
          0
        );

        this.streak = this.countStreak(completed);
      },
      error: () => { }
    });
  }

  private countStreak(completed: any[]): number {
    const days = new Set(completed.map(s => String(s.startedAt).slice(0, 10)));

    const day = new Date();

    // no session yet today: the streak can still continue from yesterday
    if (!days.has(localDate(day))) {
      day.setDate(day.getDate() - 1);
    }

    let count = 0;

    while (days.has(localDate(day))) {
      count++;
      day.setDate(day.getDate() - 1);
    }

    return count;
  }

  // ---- inside the timer ----

  private clamp(value: any, min: number, max: number, fallback: number): number {
    const number = Number(value);

    if (!Number.isFinite(number)) {
      return fallback;
    }

    return Math.max(min, Math.min(max, Math.round(number)));
  }

  private startRunning(): void {
    this.isRunning = true;
    this.endsAt = Date.now() + this.remainingSeconds * 1000;
    this.ticker = setInterval(() => this.tick(), 500);

    if (this.phase === 'focus') {
      if (!this.sessionActive) {
        this.startBackendSession();
      } else if (this.faceScanEnabled && this.sessionId !== null) {
        this.beginScanning(this.sessionId);
      }
    }
  }

  private tick(): void {
    this.remainingSeconds = Math.max(
      0,
      Math.ceil((this.endsAt - Date.now()) / 1000)
    );

    if (this.remainingSeconds <= 0) {
      this.phaseEnded();
    }
  }

  private stopTicker(): void {
    this.isRunning = false;
    this.faceScan.stopScanning();

    if (this.ticker) {
      clearInterval(this.ticker);
      this.ticker = null;
    }
  }

  private phaseEnded(): void {
    this.stopTicker();
    this.remainingSeconds = 0;

    if (this.phase === 'focus') {
      // one last scan right at the end of the focus period
      if (this.faceScanEnabled && this.sessionId !== null) {
        void this.faceScan.scanAndSend(this.sessionId);
      }

      this.finishBackendSession(true);

      if (this.currentSession >= this.totalSessions) {
        this.finishPlan();
        return;
      }

      this.phase = 'break';
      this.remainingSeconds = this.breakMinutes * 60;
      this.notice = `Session ${this.currentSession} complete! Time for a ${this.breakMinutes} minute break ☕`;
      this.startRunning();

    } else {
      this.currentSession++;
      this.phase = 'focus';
      this.remainingSeconds = this.sessionMinutes * 60;
      this.notice = `Break is over. Starting session ${this.currentSession} of ${this.totalSessions} 📚`;
      this.startRunning();
    }
  }

  private finishPlan(): void {
    this.phase = 'focus';
    this.currentSession = 1;
    this.remainingSeconds = this.sessionMinutes * 60;
    this.notice = '';

    setTimeout(() => alert('Great job! You completed all your sessions 🎉'), 0);
  }

  private resetPlan(): void {
    this.stopTicker();
    this.finishBackendSession(false);

    this.phase = 'focus';
    this.currentSession = 1;
    this.remainingSeconds = this.sessionMinutes * 60;
    this.notice = '';
  }

  // ---- saving each focus period and running the scans ----

  private startBackendSession(): void {
    const token = ++this.sessionToken;

    this.sessionActive = true;
    this.sessionPlannedSeconds = this.remainingSeconds;
    this.sessionStartedAt = localDateTime();

    this.api.post<any>('pomodoro', {
      durationMinutes: Math.max(1, Math.round(this.sessionPlannedSeconds / 60)),
      completed: false,
      startedAt: this.sessionStartedAt
    }).subscribe({
      next: session => {
        if (token !== this.sessionToken) {
          return; // the timer was reset before the server answered
        }

        this.sessionId = session.id;

        if (this.faceScanEnabled && this.isRunning && this.phase === 'focus') {
          this.beginScanning(session.id);
        }
      },
      error: () => console.warn('Could not save the focus session')
    });
  }

  private beginScanning(sessionId: number): void {
    const minutes = Math.max(1, Math.round(this.sessionPlannedSeconds / 60));

    this.api
      .get<{ scanIntervalMinutes: number }>(
        `scan-interval?timerMinutes=${minutes}&sessions=${this.totalSessions}`
      )
      .subscribe({
        next: res => this.faceScan.startScanning(sessionId, res.scanIntervalMinutes),
        error: () => this.faceScan.startScanning(sessionId, 15)
      });
  }

  private finishBackendSession(completed: boolean): void {
    this.sessionToken++;

    const id = this.sessionId;
    const wasActive = this.sessionActive;

    this.sessionId = null;
    this.sessionActive = false;

    if (!wasActive || id === null) {
      return;
    }

    const elapsed = Math.max(0, this.sessionPlannedSeconds - this.remainingSeconds);

    this.api.put(`pomodoro/${id}`, {
      durationMinutes: Math.max(1, Math.round(elapsed / 60)),
      completed,
      startedAt: this.sessionStartedAt,
      endedAt: localDateTime()
    }).subscribe({
      next: () => this.loadStats(),
      error: () => console.warn('Could not update the focus session')
    });
  }
}