
import { Component } from '@angular/core';

@Component({
  selector: 'app-progress',
  imports: [],
  templateUrl: './progress.html',
  styleUrl: './progress.css',
})
export class Progress {

  tasks: any[] = [];

  totalSessions = 0;
  totalFocusSeconds = 0;
  focusStreak = 0;

  todayDate = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  constructor() {
    this.loadProgress();
  }

  loadProgress(): void {
    const savedTasks = localStorage.getItem('studywell-tasks');

    this.tasks = savedTasks ? JSON.parse(savedTasks) : [];

    const savedFocus = localStorage.getItem('studywell-focus');

    if (savedFocus) {
      const focusData = JSON.parse(savedFocus);

      this.totalSessions = focusData.sessionCount || 0;
      this.totalFocusSeconds = focusData.totalFocusSeconds || 0;
      this.focusStreak = focusData.focusStreak || 0;
    } else {
      this.totalSessions = 0;
      this.totalFocusSeconds = 0;
      this.focusStreak = 0;
    }
  }

  get totalTasks(): number {
    return this.tasks.length;
  }

  get completedTasks(): number {
    return this.tasks.filter(task => task.completed).length;
  }

  get pendingTasks(): number {
    return this.tasks.filter(task => !task.completed).length;
  }

  get completionPercentage(): number {
    if (this.totalTasks === 0) {
      return 0;
    }

    return Math.round(
      (this.completedTasks / this.totalTasks) * 100
    );
  }

  get totalFocusHours(): string {
    const hours = Math.floor(this.totalFocusSeconds / 3600);
    const minutes = Math.floor((this.totalFocusSeconds % 3600) / 60);

    const seconds = this.totalFocusSeconds % 60;

    if (hours === 0 && minutes === 0) {
      return `${seconds}s`;
    }

    return `${hours}h ${minutes}m`;
  }
}
