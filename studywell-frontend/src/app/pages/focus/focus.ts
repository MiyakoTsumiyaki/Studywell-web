import { Component, OnInit } from '@angular/core';
import { FocusTimer } from '../../services/focus-timer';

@Component({
  selector: 'app-focus',
  imports: [],
  templateUrl: './focus.html',
  styleUrl: './focus.css',
})
export class Focus implements OnInit {

  todayLabel = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  constructor(public timer: FocusTimer) {}

  ngOnInit(): void {
    this.timer.loadStats();
  }

  get isRunning(): boolean { return this.timer.isRunning; }
  get isBreak(): boolean { return this.timer.phase === 'break'; }
  get formattedTime(): string { return this.timer.formattedTime; }
  get timerProgress(): number { return this.timer.progressPercent; }
  get phaseLabel(): string { return this.isBreak ? 'BREAK TIME' : 'FOCUS TIME'; }
  get sessionLabel(): string { return this.timer.sessionLabel; }
  get notice(): string { return this.timer.notice; }
  get planSummary(): string { return this.timer.planSummary; }

  get sessionCount(): number { return this.timer.sessionsToday; }
  get formattedTotalFocus(): string { return this.timer.formattedMinutesToday; }
  get focusStreak(): number { return this.timer.streak; }

  get faceScanEnabled(): boolean { return this.timer.faceScanEnabled; }
  get scanStatus(): string { return this.timer.scanStatus; }

  get sessionMinutes(): number { return this.timer.sessionMinutes; }
  get breakMinutes(): number { return this.timer.breakMinutes; }
  get totalSessions(): number { return this.timer.totalSessions; }

  startPause(): void {
    this.timer.toggle();
  }

  resetTimer(): void {
    this.timer.reset();
  }

  updatePlan(part: string, value: string): void {
    this.timer.setPlan(
      part as 'sessionMinutes' | 'breakMinutes' | 'totalSessions',
      value
    );
  }

  toggleScan(enabled: boolean): void {
    this.timer.setScan(enabled);
  }
}