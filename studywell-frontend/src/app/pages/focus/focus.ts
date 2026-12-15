
import { Component, OnInit } from '@angular/core';
import { FocusTimer, TimerMode } from '../../services/focus-timer';
import { Tips } from '../../services/tips';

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

  focusTip = 'Put your phone away, remove distractions, and focus on one task at a time.';

  constructor(public timer: FocusTimer, private tips: Tips) {}

  ngOnInit(): void {
    this.timer.loadStats();
    this.tips.getFocusTip().then(tip => this.focusTip = tip);
  }

  get selectedMode(): string {
    return this.timer.mode;
  }

  get isRunning(): boolean {
    return this.timer.isRunning;
  }

  get formattedTime(): string {
    return this.timer.formattedTime;
  }

  get timerProgress(): number {
    return this.timer.progressPercent;
  }

  get sessionCount(): number {
    return this.timer.sessionsToday;
  }

  get formattedTotalFocus(): string {
    return this.timer.formattedMinutesToday;
  }

  get focusStreak(): number {
    return this.timer.streak;
  }

  get faceScanEnabled(): boolean {
    return this.timer.faceScanEnabled;
  }

  get selectedSessions(): number {
    return this.timer.selectedSessions;
  }

  get focusMinutes(): number {
    return this.timer.minutesOf('Focus');
  }

  get focusSeconds(): number {
    return this.timer.secondsOf('Focus');
  }

  get shortBreakMinutes(): number {
    return this.timer.minutesOf('Short Break');
  }

  get shortBreakSeconds(): number {
    return this.timer.secondsOf('Short Break');
  }

  get scanStatus(): string {
    return this.timer.scanStatus;
  }

  setMode(mode: string): void {
    this.timer.selectMode(mode as TimerMode);
  }

  updateSessions(value: string): void {
    this.timer.updateSessions(value);
  }

  startPause(): void {
    this.timer.toggle();
  }

  resetTimer(): void {
    this.timer.reset();
  }

  updateDuration(
    mode: string,
    type: string,
    value: string
  ): void {
    this.timer.setDuration(
      mode as TimerMode,
      type as 'minutes' | 'seconds',
      value
    );
  }

  toggleScan(enabled: boolean): void {
    this.timer.setScan(enabled);
  }
}
