
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-settings',
  imports: [FormsModule],
  templateUrl: './settings.html',
  styleUrl: './settings.css',
})
export class Settings {

  userName = 'Student';
  email = '';

  theme = 'Light Mode';

  taskReminders = true;
  studyReminders = true;
  dailyMotivation = false;

  dailyStudyGoal = '2 Hours';
  focusDuration = '25 Minutes';
  breakDuration = '5 Minutes';

  constructor() {
    this.loadSettings();
  }

  loadSettings(): void {
    const saved = localStorage.getItem('studywell-settings');

    if (saved) {
      const data = JSON.parse(saved);

      this.userName = data.userName || 'Student';
      this.email = data.email || '';
      this.theme = data.theme || 'Light Mode';
      this.taskReminders = data.taskReminders ?? true;
      this.studyReminders = data.studyReminders ?? true;
      this.dailyMotivation = data.dailyMotivation ?? false;
      this.dailyStudyGoal = data.dailyStudyGoal || '2 Hours';
      this.focusDuration = data.focusDuration || '25 Minutes';
      this.breakDuration = data.breakDuration || '5 Minutes';
    } else {
      this.userName = localStorage.getItem('studywell-username') || 'Student';
    }
  }

  saveSettings(): void {
    if (!this.userName.trim()) {
      alert('Please enter your name!');
      return;
    }

    const settings = {
      userName: this.userName.trim(),
      email: this.email,
      theme: this.theme,
      taskReminders: this.taskReminders,
      studyReminders: this.studyReminders,
      dailyMotivation: this.dailyMotivation,
      dailyStudyGoal: this.dailyStudyGoal,
      focusDuration: this.focusDuration,
      breakDuration: this.breakDuration
    };

    localStorage.setItem(
      'studywell-settings',
      JSON.stringify(settings)
    );

    localStorage.setItem(
      'studywell-username',
      this.userName.trim()
    );

    alert('Settings saved successfully!');
  }

  cancelChanges(): void {
    this.loadSettings();
  }
}
