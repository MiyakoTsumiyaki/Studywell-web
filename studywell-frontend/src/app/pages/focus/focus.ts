
import { Component, OnDestroy } from '@angular/core';

@Component({
  selector: 'app-focus',
  imports: [],
  templateUrl: './focus.html',
  styleUrl: './focus.css',
})
export class Focus implements OnDestroy {

  selectedMode = 'Focus';

  focusMinutes = 25;
  focusSeconds = 0;

  shortBreakMinutes = 5;
  shortBreakSeconds = 0;

  longBreakMinutes = 15;
  longBreakSeconds = 0;

  remainingSeconds = 25 * 60;
  isRunning = false;

  sessionCount = 0;
  totalFocusSeconds = 0;
  focusStreak = 0;

  private timer: ReturnType<typeof setInterval> | null = null;
  private lastFocusDate = '';
  private currentSessionSeconds = 0;

  constructor() {
    const saved = localStorage.getItem('studywell-focus');

    if (saved) {
      const data = JSON.parse(saved);

      this.sessionCount = data.sessionCount || 0;
      this.totalFocusSeconds = data.totalFocusSeconds || 0;
      this.focusStreak = data.focusStreak || 0;
      this.lastFocusDate = data.lastFocusDate || '';
    }

    const savedDurations = localStorage.getItem('studywell-focus-durations');

    if (savedDurations) {
      const durations = JSON.parse(savedDurations);

      this.focusMinutes = durations.focusMinutes ?? 25;
      this.focusSeconds = durations.focusSeconds ?? 0;

      this.shortBreakMinutes = durations.shortBreakMinutes ?? 5;
      this.shortBreakSeconds = durations.shortBreakSeconds ?? 0;

      this.longBreakMinutes = durations.longBreakMinutes ?? 15;
      this.longBreakSeconds = durations.longBreakSeconds ?? 0;
    }

    this.remainingSeconds = this.getSelectedDuration();
  }

  get formattedTime(): string {
    const minutes = Math.floor(this.remainingSeconds / 60);
    const seconds = this.remainingSeconds % 60;

    return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  }

  get formattedTotalFocus(): string {
    const minutes = Math.floor(this.totalFocusSeconds / 60);
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;

    return `${hours}h ${remainingMinutes}m`;
  }

  getSelectedDuration(): number {
    if (this.selectedMode === 'Short Break') {
      return this.shortBreakMinutes * 60 + this.shortBreakSeconds;
    }

    if (this.selectedMode === 'Long Break') {
      return this.longBreakMinutes * 60 + this.longBreakSeconds;
    }

    return this.focusMinutes * 60 + this.focusSeconds;
  }

  saveDurations(): void {
    localStorage.setItem('studywell-focus-durations', JSON.stringify({
      focusMinutes: this.focusMinutes,
      focusSeconds: this.focusSeconds,
      shortBreakMinutes: this.shortBreakMinutes,
      shortBreakSeconds: this.shortBreakSeconds,
      longBreakMinutes: this.longBreakMinutes,
      longBreakSeconds: this.longBreakSeconds
    }));
  }

  updateDuration(mode: string, type: string, value: string): void {
    const number = Math.max(0, Math.min(180, Number(value) || 0));

    if (mode === 'Focus') {
      if (type === 'minutes') {
        this.focusMinutes = number;
      } else {
        this.focusSeconds = Math.min(59, number);
      }
    } else if (mode === 'Short Break') {
      if (type === 'minutes') {
        this.shortBreakMinutes = number;
      } else {
        this.shortBreakSeconds = Math.min(59, number);
      }
    } else {
      if (type === 'minutes') {
        this.longBreakMinutes = number;
      } else {
        this.longBreakSeconds = Math.min(59, number);
      }
    }

    this.saveDurations();

    if (this.selectedMode === mode) {
      this.pauseTimer();
      this.remainingSeconds = this.getSelectedDuration();
    }
  }

  setMode(mode: string): void {
    this.pauseTimer();
    this.selectedMode = mode;
    this.remainingSeconds = this.getSelectedDuration();
  }

  startPause(): void {
    if (this.isRunning) {
      this.pauseTimer();
      return;
    }

    if (this.remainingSeconds <= 0) {
      return;
    }

    this.isRunning = true;

    this.timer = setInterval(() => {
      this.remainingSeconds--;

      if (this.selectedMode === 'Focus') {
        this.currentSessionSeconds++;
        this.totalFocusSeconds++;
        this.saveFocusData();
      }

      if (this.remainingSeconds <= 0) {
        this.remainingSeconds = 0;
        this.pauseTimer();

        if (this.selectedMode === 'Focus') {
          this.completeFocusSession();
        }

        alert('Great job! Your session is complete 🎉');
      }
    }, 1000);
  }

  pauseTimer(): void {
    this.isRunning = false;

    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }

  resetTimer(): void {
    this.pauseTimer();
    this.currentSessionSeconds = 0;
    this.remainingSeconds = this.getSelectedDuration();
  }

  completeFocusSession(): void {
    this.sessionCount++;

    const today = new Date().toLocaleDateString('en-CA');

    if (this.lastFocusDate !== today) {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);

      const yesterdayDate = yesterday.toLocaleDateString('en-CA');

      if (this.lastFocusDate === yesterdayDate) {
        this.focusStreak++;
      } else {
        this.focusStreak = 1;
      }

      this.lastFocusDate = today;
    }

    this.currentSessionSeconds = 0;
    this.saveFocusData();
  }

  saveFocusData(): void {
    localStorage.setItem('studywell-focus', JSON.stringify({
      sessionCount: this.sessionCount,
      totalFocusSeconds: this.totalFocusSeconds,
      focusStreak: this.focusStreak,
      lastFocusDate: this.lastFocusDate
    }));
  }

  get timerProgress(): number {
    const totalSeconds = this.getSelectedDuration();

    if (totalSeconds <= 0) {
      return 0;
    }

    return (this.remainingSeconds / totalSeconds) * 100;
  }

  ngOnDestroy(): void {
    this.pauseTimer();
  }
}