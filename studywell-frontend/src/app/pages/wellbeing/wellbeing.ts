
import { Component } from '@angular/core';

@Component({
  selector: 'app-wellbeing',
  imports: [],
  templateUrl: './wellbeing.html',
  styleUrl: './wellbeing.css',
})
export class Wellbeing {

  activities: any[] = [];

  constructor() {
    const savedActivities = localStorage.getItem('studywell-wellbeing');

    if (savedActivities) {
      this.activities = JSON.parse(savedActivities);
    } else {
      this.activities = [
        { id: 1, title: 'Drink Water', description: 'Stay hydrated throughout the day', emoji: '💧', completed: false },
        { id: 2, title: 'Take a Break', description: 'Give yourself time to rest', emoji: '🌿', completed: false },
        { id: 3, title: 'Get Enough Sleep', description: 'Maintain a healthy sleep schedule', emoji: '😴', completed: false },
        { id: 4, title: 'Exercise', description: 'Move your body and stay active', emoji: '🏃', completed: false },
        { id: 5, title: 'Read a Book', description: 'Spend time reading something you enjoy', emoji: '📖', completed: false },
        { id: 6, title: 'Meditate', description: 'Take a moment to relax your mind', emoji: '🧘', completed: false }
      ];

      this.saveActivities();
    }
  }

  saveActivities(): void {
    localStorage.setItem(
      'studywell-wellbeing',
      JSON.stringify(this.activities)
    );
  }

  toggleActivity(id: number): void {
    const activity = this.activities.find(
      item => item.id === id
    );

    if (activity) {
      activity.completed = !activity.completed;
      this.saveActivities();
    }
  }

  get completedActivities(): number {
    return this.activities.filter(
      item => item.completed
    ).length;
  }

  get progressPercentage(): number {
    if (this.activities.length === 0) {
      return 0;
    }

    return Math.round(
      (this.completedActivities / this.activities.length) * 100
    );
  }

  resetActivities(): void {
    if (confirm('Reset all wellbeing activities?')) {
      this.activities.forEach(activity => {
        activity.completed = false;
      });

      this.saveActivities();
    }
  }

  todayDate = new Date().toLocaleDateString('en-US', {
  weekday: 'long',
  year: 'numeric',
  month: 'long',
  day: 'numeric'
});
}
