import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Api } from '../../services/api';

@Component({
  selector: 'app-settings',
  imports: [FormsModule],
  templateUrl: './settings.html',
  styleUrl: './settings.css',
})
export class Settings implements OnInit {

  userName = '';
  email = '';
  dailyGoal = '120';
  message = '';

  constructor(private api: Api) {}

  ngOnInit(): void {
    this.dailyGoal = localStorage.getItem('studywell-goal-minutes') ?? '120';
    this.loadProfile();
  }

  loadProfile(): void {
    this.api.get<any>('users/me').subscribe({
      next: me => {
        this.userName = me.fullName;
        this.email = me.email;
      },
      error: () => {
        this.message = 'Could not load your profile.';
      }
    });
  }

  saveSettings(): void {
    if (!this.userName.trim()) {
      this.message = 'Please enter your name.';
      return;
    }

    localStorage.setItem('studywell-goal-minutes', this.dailyGoal);

    this.api.put<any>('users/me', { fullName: this.userName.trim() }).subscribe({
      next: me => {
        this.userName = me.fullName;
        this.message = 'Settings saved successfully!';
      },
      error: () => {
        this.message = 'Could not save your profile.';
      }
    });
  }

  cancelChanges(): void {
    this.message = '';
    this.dailyGoal = localStorage.getItem('studywell-goal-minutes') ?? '120';
    this.loadProfile();
  }
}