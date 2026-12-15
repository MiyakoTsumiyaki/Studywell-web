import { Component, OnInit } from '@angular/core';
import { Tips } from '../../services/tips';
import { localDate } from '../../utils/dates';

// One headline per day of the week; it changes automatically each day.
const DAILY_REMINDERS = [
  'You deserve a break, too!',
  'Small steps still count.',
  'Rest is part of studying.',
  'Be as kind to yourself as you are to your friends.',
  'Progress, not perfection.',
  'Drink some water and stretch.',
  'You are doing better than you think.'
];

@Component({
  selector: 'app-wellbeing',
  imports: [],
  templateUrl: './wellbeing.html',
  styleUrl: './wellbeing.css',
})
export class Wellbeing implements OnInit {

  activities: any[] = [];

  dailyReminder = DAILY_REMINDERS[0];
  todayMood = '';

  selfCareTip = 'Studying is important, but taking care of yourself matters just as much. Give yourself time to rest and recharge.';

  todayDate = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  private readonly moodEmojis: Record<string, string> = {
    Happy: '😊',
    Calm: '😌',
    Okay: '😐',
    Sad: '😢',
    Stressed: '😣'
  };

  constructor(private tips: Tips) {
    this.dailyReminder = DAILY_REMINDERS[this.dayOfYear() % DAILY_REMINDERS.length];
    this.loadActivities();
  }

  ngOnInit(): void {
    this.tips.getSelfCare().then(result => {
      this.selfCareTip = result.tip;
      this.todayMood = result.mood;
    });
  }

  get moodEmoji(): string {
    return this.moodEmojis[this.todayMood] ?? '';
  }

  // ---- the daily checklist ----

  // each account has its own list, and it starts fresh every day
  private get storageKey(): string {
    const email = localStorage.getItem('studywell-user-email') ?? 'guest';

    return `studywell-wellbeing:${email}`;
  }

  private defaultActivities(): any[] {
    return [
      { id: 1, title: 'Drink Water', description: 'Stay hydrated throughout the day', emoji: '💧', completed: false },
      { id: 2, title: 'Take a Break', description: 'Give yourself time to rest', emoji: '🌿', completed: false },
      { id: 3, title: 'Get Enough Sleep', description: 'Maintain a healthy sleep schedule', emoji: '😴', completed: false },
      { id: 4, title: 'Exercise', description: 'Move your body and stay active', emoji: '🏃', completed: false },
      { id: 5, title: 'Read a Book', description: 'Spend time reading something you enjoy', emoji: '📖', completed: false },
      { id: 6, title: 'Meditate', description: 'Take a moment to relax your mind', emoji: '🧘', completed: false }
    ];
  }

  private loadActivities(): void {
    try {
      const saved = localStorage.getItem(this.storageKey);

      if (saved) {
        const data = JSON.parse(saved);

        // only reuse the list if it was saved today
        if (data && data.date === localDate() && Array.isArray(data.activities)) {
          this.activities = data.activities;
          return;
        }
      }
    } catch { }

    this.activities = this.defaultActivities();
    this.saveActivities();
  }

  saveActivities(): void {
    localStorage.setItem(
      this.storageKey,
      JSON.stringify({ date: localDate(), activities: this.activities })
    );
  }

  toggleActivity(id: number): void {
    const activity = this.activities.find(item => item.id === id);

    if (activity) {
      activity.completed = !activity.completed;
      this.saveActivities();
    }
  }

  get completedActivities(): number {
    return this.activities.filter(item => item.completed).length;
  }

  get progressPercentage(): number {
    if (this.activities.length === 0) {
      return 0;
    }

    return Math.round((this.completedActivities / this.activities.length) * 100);
  }

  resetActivities(): void {
    if (confirm('Reset all wellbeing activities?')) {
      this.activities.forEach(activity => {
        activity.completed = false;
      });

      this.saveActivities();
    }
  }

  private dayOfYear(): number {
    const now = new Date();
    const start = new Date(now.getFullYear(), 0, 0);

    return Math.floor((now.getTime() - start.getTime()) / 86400000);
  }
}