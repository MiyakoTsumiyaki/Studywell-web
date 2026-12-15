import { Component, OnInit } from '@angular/core';
import { Api } from '../../services/api';
import { FocusTimer } from '../../services/focus-timer';

@Component({
  selector: 'app-progress',
  imports: [],
  templateUrl: './progress.html',
  styleUrl: './progress.css',
})
export class Progress implements OnInit {

  tasks: { completed: boolean }[] = [];

  totalSessions = 0;
  totalFocusMinutes = 0;

  todayDate = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  constructor(
    private api: Api,
    private timer: FocusTimer
  ) {}

  ngOnInit(): void {
    // the streak is worked out by the shared timer service
    this.timer.loadStats();

    this.api.get<any[]>('tasks').subscribe({
      next: list => {
        this.tasks = list.map(task => ({
          completed: task.status === 'COMPLETED'
        }));
      },
      error: () => { }
    });

    this.api.get<any[]>('pomodoro').subscribe({
      next: list => {
        this.totalSessions = list.filter(s => s.completed).length;

        this.totalFocusMinutes = list
          .filter(s => s.endedAt)
          .reduce((sum, s) => sum + (s.durationMinutes ?? 0), 0);
      },
      error: () => { }
    });
  }

  get focusStreak(): number {
    return this.timer.streak;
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

    return Math.round((this.completedTasks / this.totalTasks) * 100);
  }

  get totalFocusHours(): string {
    const hours = Math.floor(this.totalFocusMinutes / 60);
    const minutes = this.totalFocusMinutes % 60;

    return hours === 0 ? `${minutes}m` : `${hours}h ${minutes}m`;
  }
}