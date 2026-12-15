import { Component, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { Api } from '../services/api';
import { FocusTimer } from '../services/focus-timer';
import { Tips } from '../services/tips';
import { moodLabelFromEntity } from '../services/face-scan';
import { localDate } from '../utils/dates';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})
export class Dashboard implements OnInit {

  firstName = 'Student';

  tasksDone = 0;
  tasksTotal = 0;

  todaySchedule: { id: number; time: string; title: string }[] = [];

  moodToday = '';
  wellbeingScore: number | null = null;

  tip = 'Remember to take breaks. Your brain needs rest to stay focused and productive.';
  tipLoading = false;

  todayLabel = new Date().toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric'
  });

  moodOptions = [
    { name: 'Happy', emoji: '😊' },
    { name: 'Calm', emoji: '😌' },
    { name: 'Okay', emoji: '😐' },
    { name: 'Sad', emoji: '😢' },
    { name: 'Stressed', emoji: '😣' }
  ];

  constructor(
    private api: Api,
    private tips: Tips,
    public timer: FocusTimer
  ) {}

  ngOnInit(): void {
    this.timer.loadStats();
    this.loadData();
    this.loadTip();
  }

  private load<T>(endpoint: string): Promise<T | null> {
    return firstValueFrom(this.api.get<T>(endpoint)).catch(() => null);
  }

  async loadData(): Promise<void> {
    const [me, tasks, schedules, moods] = await Promise.all([
      this.load<any>('users/me'),
      this.load<any[]>('tasks'),
      this.load<any[]>('schedules'),
      this.load<any[]>('face-moods')
    ]);

    const today = localDate();

    if (me?.fullName) {
      this.firstName = String(me.fullName).trim().split(' ')[0];
    }

    if (tasks) {
      const dueToday = tasks.filter(t => t.deadline === today);

      this.tasksTotal = dueToday.length;
      this.tasksDone = dueToday.filter(t => t.status === 'COMPLETED').length;
    }

    if (schedules) {
      this.todaySchedule = schedules
        .filter(s => s.date === today)
        .sort((a, b) => String(a.startTime).localeCompare(String(b.startTime)))
        .map(s => ({
          id: s.id,
          time: String(s.startTime ?? '').slice(0, 5),
          title: s.title
        }));
    }

    if (moods) {
      const todays = moods
        .filter(m => String(m.detectedAt).startsWith(today))
        .sort((a, b) => String(b.detectedAt).localeCompare(String(a.detectedAt)));

      if (todays.length > 0) {
        this.moodToday = moodLabelFromEntity(todays[0]);

        // this also saves today's summary, so the trend pages have data
        const daily = await this.load<any>('wellbeing/daily');

        if (daily && daily.wellbeingScore != null) {
          this.wellbeingScore = Math.round(daily.wellbeingScore);
        }
      }
    }
  }

  async loadTip(): Promise<void> {
    this.tipLoading = true;

    try {
      this.tip = await this.tips.getTip();
   } catch (error: any) {
      console.warn('Could not load tip', error);
      this.tip = `Could not load a tip right now (error ${error?.status ?? 'no connection'}).`;
    } finally {
      this.tipLoading = false;
    }
  }

  private get goalMinutes(): number {
    return Number(localStorage.getItem('studywell-goal-minutes')) || 120;
  }

  get tasksPct(): number {
    return this.tasksTotal === 0
      ? 0
      : Math.round((this.tasksDone / this.tasksTotal) * 100);
  }

  get focusPct(): number {
    return Math.min(100, Math.round((this.timer.minutesToday / this.goalMinutes) * 100));
  }

  get sessionsPct(): number {
    return Math.min(100, Math.round((this.timer.sessionsToday / 4) * 100));
  }

  get wellnessPct(): number {
    return this.wellbeingScore ?? 0;
  }

  get moodText(): string {
    if (!this.moodToday) {
      return 'No scan yet';
    }

    const found = this.moodOptions.find(m => m.name === this.moodToday);

    return `${this.moodToday} ${found ? found.emoji : ''}`;
  }

  get scoreText(): string {
    return this.wellbeingScore === null
      ? 'No data yet'
      : `${this.wellbeingScore} / 100`;
  }

  ringStyle(percent: number, color: string): string {
    return `conic-gradient(${color} ${percent}%, #f2dce4 0)`;
  }
}