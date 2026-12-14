
import { Injectable } from '@angular/core';
import { Api } from './api';
import { FaceScan } from './face-scan';
import { localDate, localDateTime } from '../utils/dates';

export type TimerMode = 'Focus' | 'Short Break';

@Injectable({
  providedIn: 'root',
})
export class FocusTimer {

  mode: TimerMode = 'Focus';
  remainingSeconds = 25 * 60;
  isRunning = false;
  faceScanEnabled = false;

  // Jumlah sesi yang dipilih
  selectedSessions = 1;
  completedFocusSessions = 0;

  // Statistik
  sessionsToday = 0;
  minutesToday = 0;
  streak = 0;

  private durations: Record<TimerMode, number> = {
    'Focus': 25 * 60,
    'Short Break': 5 * 60
  };

  private endsAt = 0;
  private ticker: ReturnType<typeof setInterval> | null = null;

  private sessionActive = false;
  private sessionId: number | null = null;
  private sessionStartedAt = '';
  private sessionPlannedSeconds = 0;
  private sessionToken = 0;
  private sessionsStarted = 0;

  private sequenceActive = false;
  private transitionToken = 0;

  constructor(
    private api: Api,
    private faceScan: FaceScan
  ) {
    try {
      const saved = localStorage.getItem('studywell-durations');

      if (saved) {
        const parsed = JSON.parse(saved);

        this.durations = {
          'Focus': parsed['Focus'] ?? 25 * 60,
          'Short Break': parsed['Short Break'] ?? 5 * 60
        };
      }
    } catch { }

    this.faceScanEnabled =
      localStorage.getItem('studywell-scan-enabled') === 'true';

    this.remainingSeconds = this.durations[this.mode];
  }

  // ---- DISPLAY ----

  get formattedTime(): string {
    const minutes = Math.floor(this.remainingSeconds / 60);
    const seconds = this.remainingSeconds % 60;

    return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  }

  get scanStatus(): string {
    return this.faceScan.lastStatus;
  }

  get formattedMinutesToday(): string {
    const hours = Math.floor(this.minutesToday / 60);

    return `${hours}h ${this.minutesToday % 60}m`;
  }

  get progressPercent(): number {
    const total = this.durations[this.mode];

    return total <= 0
      ? 0
      : (this.remainingSeconds / total) * 100;
  }

  minutesOf(mode: TimerMode): number {
    return Math.floor(this.durations[mode] / 60);
  }

  secondsOf(mode: TimerMode): number {
    return this.durations[mode] % 60;
  }

  // ---- SESSION SETTINGS ----

  updateSessions(value: string | number): void {
    const sessions = Math.max(1, Math.min(10, Number(value) || 1));

    this.stopTicker();
    this.finishBackendSession(false);

    this.transitionToken++;
    this.sequenceActive = false;
    this.completedFocusSessions = 0;
    this.selectedSessions = sessions;

    this.mode = 'Focus';
    this.remainingSeconds = this.durations['Focus'];
  }

  setDuration(
    mode: TimerMode,
    part: 'minutes' | 'seconds',
    value: string
  ): void {
    const number = Math.max(0, Number(value) || 0);

    let minutes = this.minutesOf(mode);
    let seconds = this.secondsOf(mode);

    if (part === 'minutes') {
      minutes = Math.min(180, number);
    } else {
      seconds = Math.min(59, number);
    }

    this.durations[mode] = minutes * 60 + seconds;

    localStorage.setItem(
      'studywell-durations',
      JSON.stringify(this.durations)
    );

    if (this.mode === mode) {
      this.stopTicker();
      this.finishBackendSession(false);

      this.transitionToken++;
      this.sequenceActive = false;
      this.completedFocusSessions = 0;
      this.remainingSeconds = this.durations[mode];
    }
  }

  selectMode(mode: TimerMode): void {
    this.stopTicker();
    this.finishBackendSession(false);

    this.transitionToken++;
    this.sequenceActive = false;
    this.completedFocusSessions = 0;

    this.mode = mode;
    this.remainingSeconds = this.durations[mode];
  }

  // ---- TIMER CONTROLS ----

  toggle(): void {
    if (this.isRunning) {
      this.pause();
      return;
    }

    if (this.remainingSeconds <= 0) {
      return;
    }

    // Memulai rangkaian sesi baru
    if (this.mode === 'Focus' && !this.sequenceActive) {
      this.sequenceActive = true;
      this.completedFocusSessions = 0;
    }

    this.startTimer();
  }

  private startTimer(): void {
    if (this.remainingSeconds <= 0) return;

    this.isRunning = true;
    this.endsAt = Date.now() + this.remainingSeconds * 1000;

    this.ticker = setInterval(() => this.tick(), 500);

    if (this.mode === 'Focus') {
      if (!this.sessionActive) {
        this.startBackendSession();
      } else if (this.faceScanEnabled && this.sessionId !== null) {
        this.beginScanning(this.sessionId);
      }
    }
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
    this.stopTicker();
    this.finishBackendSession(false);

    this.transitionToken++;
    this.sequenceActive = false;
    this.completedFocusSessions = 0;

    this.mode = 'Focus';
    this.remainingSeconds = this.durations['Focus'];
  }

  setScan(enabled: boolean): void {
    this.faceScanEnabled = enabled;

    localStorage.setItem(
      'studywell-scan-enabled',
      String(enabled)
    );

    if (!enabled) {
      this.faceScan.stopScanning();
    } else if (this.isRunning && this.sessionId !== null) {
      this.beginScanning(this.sessionId);
    }
  }

  stopAll(): void {
    this.stopTicker();
    this.finishBackendSession(false);

    this.transitionToken++;
    this.sequenceActive = false;
    this.completedFocusSessions = 0;

    this.mode = 'Focus';
    this.remainingSeconds = this.durations['Focus'];

    this.sessionsStarted = 0;
    this.sessionsToday = 0;
    this.minutesToday = 0;
    this.streak = 0;
  }

  // ---- STATISTICS ----

  loadStats(): void {
    this.api.get<any[]>('pomodoro').subscribe({
      next: list => {
        const today = localDate();

        const completed = list.filter(
          s => s.completed && s.startedAt
        );

        const startedToday = list.filter(
          s => s.endedAt && String(s.startedAt).startsWith(today)
        );

        this.sessionsToday = completed.filter(
          s => String(s.startedAt).startsWith(today)
        ).length;

        this.minutesToday = startedToday.reduce(
          (sum, s) => sum + (s.durationMinutes ?? 0),
          0
        );

        this.streak = this.countStreak(completed);
      },
      error: () => { }
    });
  }

  private countStreak(completed: any[]): number {
    const days = new Set(
      completed.map(s => String(s.startedAt).slice(0, 10))
    );

    const day = new Date();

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

  // ---- TIMER PROCESS ----

  private tick(): void {
    this.remainingSeconds = Math.max(
      0,
      Math.ceil((this.endsAt - Date.now()) / 1000)
    );

    if (this.remainingSeconds <= 0) {
      this.complete();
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

  private complete(): void {
    const finishedMode = this.mode;

    this.stopTicker();
    this.remainingSeconds = 0;

    if (finishedMode === 'Focus') {
      if (this.faceScanEnabled && this.sessionId !== null) {
        void this.faceScan.scanAndSend(this.sessionId);
      }

      this.finishBackendSession(true);
      this.completedFocusSessions++;

      // Masih ada sesi fokus berikutnya
      if (this.completedFocusSessions < this.selectedSessions) {
        this.moveToNextMode('Short Break');
        return;
      }

      // Semua sesi fokus selesai
      this.sequenceActive = false;

      alert('Great job! All focus sessions are complete 🎉');
      return;
    }

    // Break selesai, lanjut ke sesi fokus berikutnya
    if (this.sequenceActive) {
      this.moveToNextMode('Focus');
    } else {
      this.remainingSeconds = this.durations['Short Break'];
      alert('Break is over. Ready to focus?');
    }
  }

  private moveToNextMode(mode: TimerMode): void {
    this.mode = mode;
    this.remainingSeconds = this.durations[mode];

    const token = ++this.transitionToken;

    // Timer berikutnya berjalan otomatis
    setTimeout(() => {
      if (
        token === this.transitionToken &&
        this.sequenceActive
      ) {
        this.startTimer();
      }
    }, 0);
  }

  // ---- BACKEND SESSION AND MOOD SCAN ----

  private startBackendSession(): void {
    const token = ++this.sessionToken;

    this.sessionActive = true;
    this.sessionsStarted++;
    this.sessionPlannedSeconds = this.remainingSeconds;
    this.sessionStartedAt = localDateTime();

    this.api.post<any>('pomodoro', {
      durationMinutes: Math.max(
        1,
        Math.round(this.sessionPlannedSeconds / 60)
      ),
      completed: false,
      startedAt: this.sessionStartedAt
    }).subscribe({
      next: session => {
        if (token !== this.sessionToken) return;

        this.sessionId = session.id;

        if (this.faceScanEnabled && this.isRunning) {
          this.beginScanning(session.id);
        }
      },
      error: () => console.warn('Could not save the focus session')
    });
  }

  private beginScanning(sessionId: number): void {
    const minutes = Math.max(
      1,
      Math.round(this.sessionPlannedSeconds / 60)
    );

    const sessions = Math.max(1, this.sessionsStarted);

    this.api
      .get<{ scanIntervalMinutes: number }>(
        `scan-interval?timerMinutes=${minutes}&sessions=${sessions}`
      )
      .subscribe({
        next: res => {
          this.faceScan.startScanning(
            sessionId,
            res.scanIntervalMinutes
          );
        },
        error: () => this.faceScan.startScanning(sessionId, 15)
      });
  }

  private finishBackendSession(completed: boolean): void {
    this.sessionToken++;

    const id = this.sessionId;
    const wasActive = this.sessionActive;

    this.sessionId = null;
    this.sessionActive = false;

    if (!wasActive || id === null) return;

    const elapsed = Math.max(
      0,
      this.sessionPlannedSeconds - this.remainingSeconds
    );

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
